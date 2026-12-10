"""추세 외삽 모델.

가설: 변환된 지표 g(y)가 시간에 선형이다 (g(y) = a + b*t).
이 가설 하에서 임계값 도달 시점 T* = (g(y*) - a) / b 의 분포를 부트스트랩으로 구한다.
가설 자체의 타당성은 backtest_coverage로 점검한다.
"""
from __future__ import annotations

import math
from datetime import date

import numpy as np


class InsufficientData(ValueError):
    pass


def to_year(d: date) -> float:
    start = date(d.year, 1, 1).toordinal()
    return d.year + (d.toordinal() - start) / 365.25


def year_to_iso(y: float) -> str:
    year = int(math.floor(y))
    days = min(int(round((y - year) * 365.25)), 364)
    return date.fromordinal(date(year, 1, 1).toordinal() + days).isoformat()


def transform(values, kind: str) -> np.ndarray:
    v = np.asarray(values, dtype=float)
    if kind == "log":
        if np.any(v <= 0):
            raise ValueError("log 변환에는 양수만 허용")
        return np.log(v)
    if kind == "logit":
        p = np.clip(v, 0.01, 0.99)
        return np.log(p / (1.0 - p))
    raise ValueError(f"알 수 없는 변환: {kind}")


def frontier(years: np.ndarray, values: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """시간순으로 최고 기록을 갱신한 점만 남긴다 (SOTA envelope)."""
    order = np.argsort(years, kind="stable")
    keep = []
    best = -np.inf
    for i in order:
        if values[i] > best:
            keep.append(i)
            best = values[i]
    return years[keep], values[keep]


def _prepare(dates, values) -> tuple[np.ndarray, np.ndarray]:
    x = np.array([to_year(d) for d in dates], dtype=float)
    v = np.asarray(values, dtype=float)
    if len(x) == 0:
        return x, v
    return frontier(x, v)


def bootstrap_fits(x: np.ndarray, y: np.ndarray, n_boot: int, rng) -> tuple[np.ndarray, np.ndarray]:
    n = len(x)
    idx = rng.integers(0, n, size=(n_boot, n))
    xs, ys = x[idx], y[idx]
    xm = xs.mean(axis=1, keepdims=True)
    ym = ys.mean(axis=1, keepdims=True)
    sxx = ((xs - xm) ** 2).sum(axis=1)
    sxy = ((xs - xm) * (ys - ym)).sum(axis=1)
    with np.errstate(divide="ignore", invalid="ignore"):
        slope = sxy / sxx
    intercept = ym[:, 0] - slope * xm[:, 0]
    ok = np.isfinite(slope)
    return slope[ok], intercept[ok]


def crossing_samples(dates, values, threshold: float, kind: str = "log", n_boot: int = 4000,
                     seed: int = 0, horizon_year: float = 2100.0, min_points: int = 4) -> np.ndarray:
    """임계값 도달 연도 표본. 기한 너머 또는 기울기<=0이면 np.inf (잘라 넣지 않는다)."""
    x, v = _prepare(dates, values)
    if len(x) < min_points:
        raise InsufficientData(f"프런티어 관측점 {len(x)}개 < 최소 {min_points}개")
    reached = v >= threshold
    if reached.any():
        return np.full(n_boot, x[reached][0])
    y = transform(v, kind)
    target = transform([threshold], kind)[0]
    rng = np.random.default_rng(seed)
    a, b = bootstrap_fits(x, y, n_boot, rng)
    if len(a) < n_boot // 2:
        raise InsufficientData("유효한 부트스트랩 적합이 너무 적음 (관측 시점이 겹침)")
    with np.errstate(divide="ignore", invalid="ignore"):
        t = np.where(a > 0, (target - b) / a, np.inf)
    t = np.where(t < x[-1], x[-1], t)
    t = np.where(t > horizon_year, np.inf, t)
    return t


def doubling_months(dates, values) -> float | None:
    x, v = _prepare(dates, values)
    if len(x) < 2 or np.any(v <= 0):
        return None
    slope = np.polyfit(x, np.log(v), 1)[0]
    return round(float(12.0 * math.log(2.0) / slope), 2) if slope > 0 else None


def backtest_coverage(dates, values, kind: str = "log", train_frac: float = 0.7,
                      n_boot: int = 2000, seed: int = 0) -> float | None:
    """앞쪽 train_frac로 적합 → 뒤쪽 관측값이 80% 예측구간에 들어간 비율. 데이터 부족 시 None."""
    x, v = _prepare(dates, values)
    n_train = int(len(x) * train_frac)
    if n_train < 4 or len(x) - n_train < 2:
        return None
    y = transform(v, kind)
    xt, yt, xv, yv = x[:n_train], y[:n_train], x[n_train:], y[n_train:]
    rng = np.random.default_rng(seed)
    a, b = bootstrap_fits(xt, yt, n_boot, rng)
    slope, intercept = np.polyfit(xt, yt, 1)
    sigma = float(np.std(yt - (slope * xt + intercept), ddof=2))
    pred = a[:, None] * xv[None, :] + b[:, None] + rng.normal(0.0, sigma, size=(len(a), len(xv)))
    lo, hi = np.quantile(pred, [0.1, 0.9], axis=0)
    return round(float(np.mean((yv >= lo) & (yv <= hi))), 3)
