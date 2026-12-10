"""관측값 스키마: 출처 없는 데이터는 시스템에 들어올 수 없다."""
from __future__ import annotations

import csv
import math
from dataclasses import asdict, dataclass
from datetime import date, datetime
from pathlib import Path

ALLOWED_METRICS = {"time_horizon_minutes", "time_horizon_minutes_th2", "training_compute_flop", "benchmark_score", "eci"}
CSV_FIELDS = ["metric", "model", "released", "value", "unit", "benchmark",
              "source_url", "retrieved_at", "raw_sha256"]


@dataclass(frozen=True)
class Observation:
    metric: str
    model: str
    released: date
    value: float
    unit: str
    benchmark: str
    source_url: str
    retrieved_at: datetime
    raw_sha256: str

    def __post_init__(self) -> None:
        if self.metric not in ALLOWED_METRICS:
            raise ValueError(f"허용되지 않은 지표: {self.metric}")
        if not self.model.strip():
            raise ValueError("모델명이 비어 있음")
        if not self.source_url.startswith("https://"):
            raise ValueError("https 출처 URL이 없는 관측값은 거부한다")
        if len(self.raw_sha256) != 64:
            raise ValueError("원본 스냅샷 SHA-256이 없는 관측값은 거부한다")
        if not math.isfinite(self.value) or self.value < 0:
            raise ValueError(f"유효하지 않은 값: {self.value}")
        if self.metric == "benchmark_score":
            if not self.benchmark:
                raise ValueError("benchmark_score에는 벤치마크 이름이 필요하다")
            if not 0.0 <= self.value <= 1.0:
                raise ValueError("benchmark_score는 0~1로 정규화해야 한다")
        if self.released > self.retrieved_at.date():
            raise ValueError("공개일이 수집일보다 미래일 수 없다")

    def key(self) -> tuple:
        return (self.metric, self.model, self.benchmark, self.released.isoformat())


def to_row(obs: Observation) -> dict:
    row = asdict(obs)
    row["released"] = obs.released.isoformat()
    row["retrieved_at"] = obs.retrieved_at.isoformat()
    return row


def from_row(row: dict) -> Observation:
    return Observation(
        metric=row["metric"],
        model=row["model"],
        released=date.fromisoformat(row["released"]),
        value=float(row["value"]),
        unit=row["unit"],
        benchmark=row.get("benchmark", ""),
        source_url=row["source_url"],
        retrieved_at=datetime.fromisoformat(row["retrieved_at"]),
        raw_sha256=row["raw_sha256"],
    )


def load(path: Path) -> list[Observation]:
    if not path.exists():
        return []
    with path.open(newline="", encoding="utf-8") as f:
        return [from_row(r) for r in csv.DictReader(f)]


def save(path: Path, observations: list[Observation]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=CSV_FIELDS)
        writer.writeheader()
        for obs in observations:
            writer.writerow(to_row(obs))


def merge(existing: list[Observation], new: list[Observation]):
    """기존 기록은 덮어쓰지 않는다. 같은 key인데 값이 다르면 충돌로 보고한다.

    반환: (병합 결과, 추가된 개수, 충돌 목록)
    """
    by_key = {o.key(): o for o in existing}
    added = 0
    conflicts = []
    for obs in new:
        old = by_key.get(obs.key())
        if old is None:
            by_key[obs.key()] = obs
            added += 1
        elif not math.isclose(old.value, obs.value, rel_tol=1e-9):
            conflicts.append({"key": list(obs.key()), "existing": to_row(old), "new": to_row(obs)})
    merged = sorted(by_key.values(), key=lambda o: (o.metric, o.released, o.model))
    return merged, added, conflicts
