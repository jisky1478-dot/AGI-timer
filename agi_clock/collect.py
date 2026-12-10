"""수집기: 원본을 그대로 스냅샷(해시)한 뒤, 검증된 컬럼 매핑으로만 관측값을 만든다."""
from __future__ import annotations

import csv
import hashlib
import io
import json
import urllib.request
from datetime import date, datetime, timezone
from pathlib import Path

from agi_clock.schema import Observation

USER_AGENT = "agi-clock-research-bot/0.1"
MAX_BYTES = 50 * 1024 * 1024  # 원본이 비정상적으로 크면 받지 않는다(디스크·메모리 보호)


def snapshot(url: str, raw_dir: Path) -> dict:
    # 원격은 https만 받는다. file://은 테스트용 로컬 파일이며, 설정 원본은 is_verified에서 https로 제한된다.
    if not url.startswith(("https://", "file://")):
        raise ValueError(f"https가 아닌 주소는 받지 않음: {url}")
    raw_dir.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=60) as resp:
        if url.startswith("https://") and not resp.geturl().startswith("https://"):
            raise ValueError(f"https가 아닌 주소로 넘겨짐: {resp.geturl()}")
        data = resp.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise ValueError(f"원본이 {MAX_BYTES} 바이트를 넘음: {url}")
    sha = hashlib.sha256(data).hexdigest()
    now = datetime.now(timezone.utc)
    existing = sorted(raw_dir.glob(f"*_{sha[:12]}.raw"))
    path = existing[0] if existing else raw_dir / f"{now:%Y%m%d}_{sha[:12]}.raw"
    if not existing:
        path.write_bytes(data)
    meta = {"url": url, "retrieved_at": now.isoformat(), "sha256": sha,
            "bytes": len(data), "path": str(path)}
    path.with_suffix(".json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    return meta


def parse_date(text: str) -> date:
    return date.fromisoformat(text.strip()[:10])


def _dig(record, dotted: str):
    """'metrics.p50_horizon_length.estimate' 같은 점 경로로 값을 꺼낸다. 숫자 부분은 목록 순번. 없으면 None."""
    cur = record
    for part in dotted.split("."):
        if isinstance(cur, list) and part.isdigit() and int(part) < len(cur):
            cur = cur[int(part)]
        elif isinstance(cur, dict) and part in cur:
            cur = cur[part]
        else:
            return None
    return cur


def iter_rows(text: str, source: dict):
    """원본을 (model, released, value) 문자열 행으로 바꾼다. 형식: csv(기본), csv_in_zip, yaml_records, json_records.

    yaml_records: source["records_path"] 아래의 {키: 레코드} 사전. columns.model이 "<key>"이면
    사전 키를 모델명으로 쓰고, 나머지 컬럼은 레코드 안의 점 경로로 읽는다.
    """
    cols = source["columns"]
    fmt = source.get("format", "csv")
    if fmt == "csv_in_zip":
        # Epoch AI 벤치마크 묶음처럼 압축 파일 안의 CSV 하나를 읽는다. 원본 해시는 zip 전체 기준이다.
        import zipfile

        with zipfile.ZipFile(io.BytesIO(text.encode("latin-1"))) as z:
            text = z.read(source["zip_member"]).decode("utf-8-sig")
        fmt = "csv"
    if fmt == "csv":
        for row in csv.DictReader(io.StringIO(text)):
            yield tuple((row.get(cols[k]) or "").strip() for k in ("model", "released", "value"))
        return
    if fmt == "yaml_records":
        import yaml  # 지연 import: CSV만 쓰는 환경에서는 필요 없다

        records = _dig(yaml.safe_load(text), source["records_path"])
        if not isinstance(records, dict):
            raise ValueError(f"records_path '{source['records_path']}' 아래에 레코드 사전이 없음")
        for key, rec in records.items():
            model = str(key) if cols["model"] == "<key>" else _dig(rec, cols["model"])
            released, value = _dig(rec, cols["released"]), _dig(rec, cols["value"])
            yield tuple("" if v is None else str(v).strip() for v in (model, released, value))
        return
    if fmt == "json_records":
        # METR 보고서 그림 원자료처럼 {..., 목록: [레코드, ...]} 구조. where가 있으면 그 값이 같은 레코드만 쓴다.
        records = _dig(json.loads(text), source["records_path"])
        if not isinstance(records, list):
            raise ValueError(f"records_path '{source['records_path']}' 아래에 레코드 목록이 없음")
        where = source.get("where", {})
        for rec in records:
            if any(str(_dig(rec, k)) != str(v) for k, v in where.items()):
                continue
            yield tuple("" if _dig(rec, cols[k]) is None else str(_dig(rec, cols[k])).strip()
                        for k in ("model", "released", "value"))
        return
    raise ValueError(f"알 수 없는 원본 형식: {fmt}")


def to_observations(meta: dict, source: dict) -> tuple[list[Observation], int]:
    data = Path(meta["path"]).read_bytes()
    # zip은 바이트를 그대로 넘긴다(latin-1은 모든 바이트를 손실 없이 왕복한다)
    text = data.decode("latin-1") if source.get("format") == "csv_in_zip" else data.decode("utf-8-sig")
    retrieved = datetime.fromisoformat(meta["retrieved_at"])
    scale = float(source.get("scale", 1.0))
    observations: list[Observation] = []
    skipped = 0
    for model, released, value in iter_rows(text, source):
        if not (model and released and value):
            skipped += 1  # 결측은 채우지 않고 센다
            continue
        try:
            observations.append(Observation(
                metric=source["metric"],
                model=model,
                released=parse_date(released),
                value=float(value) * scale,
                unit=source["unit"],
                benchmark=source.get("benchmark", ""),
                source_url=source["record_url"],
                retrieved_at=retrieved,
                raw_sha256=meta["sha256"],
            ))
        except ValueError:
            skipped += 1
    return observations, skipped


def is_verified(source: dict) -> bool:
    cols = source.get("columns", {})
    return bool(
        source.get("enabled")
        and str(source.get("url", "")).startswith("https://")
        and str(source.get("record_url", "")).startswith("https://")
        and source.get("license_checked")
        and source.get("verified_by")
        and all(cols.get(k) for k in ("model", "released", "value"))
    )


def run_all(sources_path: Path, raw_dir: Path) -> tuple[list[Observation], list[dict]]:
    cfg = json.loads(sources_path.read_text(encoding="utf-8"))
    observations: list[Observation] = []
    report: list[dict] = []
    for source in cfg["sources"]:
        if not is_verified(source):
            report.append({"source": source["id"], "status": "skipped_unverified"})
            continue
        try:
            meta = snapshot(source["url"], raw_dir)
            got, skipped = to_observations(meta, source)
        except Exception as exc:  # 수집 실패 시 이전 데이터를 유지하고 값을 지어내지 않는다
            report.append({"source": source["id"], "status": "error",
                           "error": f"{type(exc).__name__}: {exc}"})
            continue
        if not got:
            # 검증된 원본에서 0행이면 형식이나 컬럼 이름이 바뀌었을 가능성이 크다. 조용히 넘기지 않는다.
            report.append({"source": source["id"], "status": "error",
                           "error": f"관측값 0행(건너뛴 행 {skipped}): 원본 컬럼 이름이 바뀌었을 수 있음",
                           "sha256": meta["sha256"]})
            continue
        observations.extend(got)
        report.append({"source": source["id"], "status": "ok", "rows": len(got),
                       "skipped_rows": skipped, "sha256": meta["sha256"]})
    return observations, report
