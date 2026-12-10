"""상위 모델 순위표: Epoch Capabilities Index(ECI) 상위 N개 모델과 주요 벤치마크 최고 점수.

시점 계산에는 쓰지 않는 참고표다. Epoch benchmark_data.zip 스냅샷이 이번 실행에서 받아져
data/raw/ 에 원본 바이트(.raw)가 있을 때만 만든다. 없으면 빈칸을 추정해 메우지 않고 이유를 남긴다.
"""
from __future__ import annotations

import csv
import io
import json
import zipfile
from pathlib import Path

ZIP_URL = "https://epoch.ai/data/benchmark_data.zip"

# (표에 쓸 키, zip 안 파일, 점수 열, 이름, 측정 주체)
BENCHMARKS = [
    ("arc_agi_2", "arc_agi_2_external.csv", "Score", "ARC-AGI-2", "외부 보고 (ARC Prize)"),
    ("simpleqa_verified", "simpleqa_verified.csv", "Best score (across scorers)", "SimpleQA Verified", "Epoch 직접 실행"),
    ("rli", "rli_external.csv", "Score", "Remote Labor Index", "외부 보고 (CAIS·Scale AI)"),
    ("frontiermath", "frontiermath_tiers_1_3_v2.csv", "Best score (across scorers)", "FrontierMath 1–3단계", "Epoch 직접 실행"),
    ("hle", "hle_external.csv", "Accuracy", "Humanity's Last Exam", "외부 보고"),
]


def latest_snapshot(raw_dir: Path, url: str = ZIP_URL) -> dict | None:
    best = None
    for meta_path in raw_dir.glob("*.json"):
        try:
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        if meta.get("url") != url or not meta_path.with_suffix(".raw").exists():
            continue
        if best is None or meta["retrieved_at"] > best["retrieved_at"]:
            best = dict(meta, raw_path=str(meta_path.with_suffix(".raw")))
    return best


def _rows(z: zipfile.ZipFile, member: str) -> list[dict]:
    with z.open(member) as fh:
        return list(csv.DictReader(io.TextIOWrapper(fh, encoding="utf-8-sig")))


def _num(s: str) -> float | None:
    try:
        return float(s)
    except (TypeError, ValueError):
        return None


def build(raw_dir: Path, top_n: int = 10, th2_observations=()) -> dict:
    snap = latest_snapshot(raw_dir)
    if snap is None:
        return {"status": "insufficient_data",
                "reason": "이번 실행에서 받은 Epoch benchmark_data.zip 원본이 없음 (--offline 실행이거나 수집 실패)"}
    with zipfile.ZipFile(snap["raw_path"]) as z:
        eci = _rows(z, "epoch_capabilities_index/eci_scores.csv")
        meta = _rows(z, "model_metadata.csv")
        version_to_group = {m["model_version"]: m["model_group"] for m in meta if m.get("model_group")}
        best: dict[str, dict[str, dict]] = {}
        for key, member, col, _name, _who in BENCHMARKS:
            for r in _rows(z, member):
                group = version_to_group.get(r.get("Model version", ""))
                v = _num(r.get(col))
                if group is None or v is None:
                    continue
                cur = best.setdefault(group, {}).get(key)
                if cur is None or v > cur["value"]:
                    best[group][key] = {"value": v, "model_version": r["Model version"]}

    ranked = sorted((r for r in eci if _num(r.get("eci")) is not None), key=lambda r: -float(r["eci"]))[:top_n]
    # METR 시간 지평은 METR 표기 이름(예: 'GPT-6 Astra')과 ECI 이름이 같을 때만 붙인다
    th2 = {}
    for o in th2_observations:
        th2[o.model.casefold()] = max(th2.get(o.model.casefold(), 0.0), o.value)
    models = []
    for i, r in enumerate(ranked, 1):
        name = r["Model"]
        models.append({
            "rank": i,
            "model": name,
            "organization": r.get("Organization", ""),
            "released": r.get("date", ""),
            "eci": float(r["eci"]),
            "eci_ci": [_num(r.get("eci_ci_low")), _num(r.get("eci_ci_high"))],
            "scores": best.get(name, {}),
            "metr_horizon_minutes": th2.get(name.casefold()),
        })
    return {
        "status": "ok",
        "ranked_by": "Epoch Capabilities Index (ECI)",
        "benchmarks": [{"key": k, "name": n, "measured_by": w} for k, _m, _c, n, w in BENCHMARKS],
        "models": models,
        "note": ("ECI는 여러 벤치마크를 하나로 묶은 지수이며 사람 기준선에 맞춘 척도가 아니다. "
                 "벤치마크 칸은 같은 모델 계열의 여러 설정(추론 강도 등) 가운데 최고 점수이고, 빈칸은 Epoch 자료에 값이 없다는 뜻이다."),
        "source": {"url": ZIP_URL, "record_url": "https://epoch.ai/benchmarks", "sha256": snap["sha256"],
                   "retrieved_at": snap["retrieved_at"]},
    }
