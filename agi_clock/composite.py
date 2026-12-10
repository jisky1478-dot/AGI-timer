"""복합 AGI 지표 (agi-composite-v1).

여러 측정치가 '모두' 기준을 넘어야 하므로, 부트스트랩 표본마다 구성요소별 도달 연도의
최댓값을 취한다 (가장 약한 고리). 측정하지 못한 능력이 있으면 결과는 하한(lower bound)이다.
"""
from __future__ import annotations

import numpy as np

from agi_clock import ensemble, trend


def _dates(summary: dict) -> dict:
    out = dict(summary)
    for k in ("p10", "p50", "p90"):
        out[f"{k}_date"] = trend.year_to_iso(summary[k]) if summary[k] is not None else None
    return out


def _series(observations, comp: dict):
    sel = [o for o in observations if o.metric == comp["metric"] and o.benchmark == comp["benchmark"]]
    sel.sort(key=lambda o: o.released)
    return sel


def run_component(observations, comp: dict, horizon: float, seed: int, n_boot: int = 4000) -> tuple[dict, np.ndarray | None]:
    sel = _series(observations, comp)
    dates = [o.released for o in sel]
    values = [o.value for o in sel]
    base = {"id": comp["id"], "label": comp["label"], "threshold": comp["threshold"], "unit": comp["unit"],
            "transform": comp["transform"], "rationale": comp["rationale"], "caveat": comp.get("caveat", ""),
            "citations": comp.get("citations", []), "n_obs": len(sel)}
    if sel:
        best = max(sel, key=lambda o: (o.value, -o.released.toordinal()))
        latest = sel[-1]
        base["best"] = {"model": best.model, "released": best.released.isoformat(), "value": best.value}
        base["latest"] = {"model": latest.model, "released": latest.released.isoformat(), "value": latest.value}
        x, v = trend._prepare(dates, values)
        base["frontier"] = [{"released": trend.year_to_iso(a), "value": float(b)} for a, b in zip(x, v)]
    try:
        s = trend.crossing_samples(dates, values, comp["threshold"], kind=comp["transform"],
                                   n_boot=n_boot, seed=seed, horizon_year=horizon)
    except trend.InsufficientData as exc:
        base.update(status="insufficient_data", reason=str(exc))
        return base, None
    reached = any(v >= comp["threshold"] for v in values)
    base["status"] = "reached" if reached else "projected"
    if reached:
        first = min((o for o in sel if o.value >= comp["threshold"]), key=lambda o: o.released)
        base["first_reached"] = {"model": first.model, "released": first.released.isoformat(), "value": first.value}
    base["summary"] = _dates(ensemble.summarize(s))
    base["backtest_coverage_80"] = None if reached else trend.backtest_coverage(dates, values, kind=comp["transform"], seed=seed)
    sens = {}
    for thr in comp.get("sensitivity_thresholds", []):
        try:
            st = trend.crossing_samples(dates, values, thr, kind=comp["transform"], n_boot=n_boot,
                                        seed=seed, horizon_year=horizon)
            sens[str(thr)] = _dates(ensemble.summarize(st))["p50_date"]
        except trend.InsufficientData:
            sens[str(thr)] = None
    base["sensitivity_p50"] = sens
    if comp["transform"] == "log":
        base["doubling_months"] = trend.doubling_months(dates, values)
    return base, s


def combine_max(samples: dict[str, np.ndarray]) -> tuple[np.ndarray, dict[str, float]]:
    """표본별 최댓값과, 각 구성요소가 최댓값(=발목 잡는 요소)이 된 비율."""
    names = list(samples)
    stack = np.vstack([samples[k] for k in names])
    combined = stack.max(axis=0)
    # 동률(이미 도달한 요소끼리 같은 날짜 등)은 앞쪽 요소에 배정
    arg = np.argmax(stack, axis=0)
    share = {k: round(float(np.mean(arg == i)), 3) for i, k in enumerate(names)}
    return combined, share


def run(observations, cfg: dict, seed: int = 0, n_boot: int = 4000) -> dict:
    horizon = float(cfg.get("horizon_year", 2100))
    comps, samples = [], {}
    for i, comp in enumerate(cfg["components"]):
        res, s = run_component(observations, comp, horizon, seed + i, n_boot=n_boot)
        comps.append(res)
        if s is not None:
            samples[comp["id"]] = s
    out = {
        "definition_id": cfg["definition_id"],
        "status_note": cfg.get("status_note", ""),
        "statement": cfg["statement"],
        "aggregation": cfg["aggregation"],
        "caveats": cfg["caveats"],
        "unmeasured": cfg.get("unmeasured", []),
        "lower_bound": bool(cfg.get("unmeasured")),
        "components": comps,
    }
    missing = [c["id"] for c in comps if c["id"] not in samples]
    if missing:
        # 하나라도 계산할 수 없으면 '모두 넘는 시점'을 정할 수 없다 → 빈칸을 메우지 않는다
        out.update(status="insufficient_data", reason=f"계산할 수 없는 구성요소: {', '.join(missing)}")
        return out
    combined, share = combine_max(samples)
    out["status"] = "ok"
    out["summary"] = _dates(ensemble.summarize(combined))
    out["histogram"] = ensemble.histogram(combined)
    out["binding_share"] = share
    return out
