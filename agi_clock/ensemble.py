"""앙상블: 모델별 도달 시점 표본을 가중 혼합한다. inf(기한 내 미도달)는 그대로 보존한다."""
from __future__ import annotations

import numpy as np


def weight_from_coverage(coverage: float | None, nominal: float = 0.8) -> float:
    if coverage is None:
        return 1.0
    return round(max(0.05, 1.0 - abs(coverage - nominal) / nominal), 3)


def combine(samples: dict[str, np.ndarray], weights: dict[str, float],
            n: int = 20000, seed: int = 0) -> np.ndarray:
    names = [k for k in samples if weights.get(k, 0.0) > 0]
    if not names:
        raise ValueError("양의 가중치를 가진 모델이 없음")
    w = np.array([weights[k] for k in names], dtype=float)
    w = w / w.sum()
    rng = np.random.default_rng(seed)
    counts = rng.multinomial(n, w)
    parts = [rng.choice(samples[k], size=c, replace=True) for k, c in zip(names, counts) if c > 0]
    return np.concatenate(parts)


def histogram(samples: np.ndarray, bin_width: float = 0.25) -> dict | None:
    """화면용 분포. 기한 너머(inf) 표본은 막대에 넣지 않고 따로 센다."""
    s = np.asarray(samples, dtype=float)
    finite = s[np.isfinite(s)]
    if len(finite) == 0:
        return {"bin_start": None, "bin_width": bin_width, "counts": [],
                "n_beyond_horizon": int(len(s)), "n_samples": int(len(s))}
    start = float(np.floor(finite.min() / bin_width) * bin_width)
    n_bins = int(np.floor((finite.max() - start) / bin_width)) + 1
    counts = np.bincount(((finite - start) / bin_width).astype(int), minlength=n_bins)
    return {"bin_start": round(start, 4), "bin_width": bin_width, "counts": counts.tolist(),
            "n_beyond_horizon": int(len(s) - len(finite)), "n_samples": int(len(s))}


def summarize(samples: np.ndarray) -> dict:
    s = np.sort(np.asarray(samples, dtype=float))

    def q(p: float):
        v = np.quantile(s, p, method="inverted_cdf")
        return round(float(v), 3) if np.isfinite(v) else None

    return {
        "p10": q(0.1),
        "p50": q(0.5),
        "p90": q(0.9),
        "p_by_horizon": round(float(np.isfinite(s).mean()), 4),
        "n_samples": int(len(s)),
    }
