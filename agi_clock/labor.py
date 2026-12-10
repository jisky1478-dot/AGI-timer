"""비용 교차 지표: AI를 쓰는 쪽이 전문가 혼자보다 싸지는 시점.

GDPval 논문(arXiv 2510.04374) 부록 A.2.1의 'Try 1 time, then fix it' 비용 모델을 쓴다.
    전문가 혼자:          H_C
    AI 한 번 + 검토 + 보완: M_C + R_C + (1 - w) * H_C
두 비용이 같아지는 손익분기 승률 w* = (M_C + R_C) / H_C.
"""
from __future__ import annotations

from datetime import date

from agi_clock import ensemble, trend


def breakeven_win_rate(H_C: float, R_C: float, M_C: float) -> float:
    return (M_C + R_C) / H_C


def cost_ratio(w: float, H_C: float, R_C: float, M_C: float) -> float:
    """전문가 혼자 비용 / AI 보조 기대 비용. 1보다 크면 AI 보조가 더 싸다."""
    return H_C / (M_C + R_C + (1.0 - w) * H_C)


def _series(observations, benchmark: str):
    sel = [o for o in observations if o.metric == "benchmark_score" and o.benchmark == benchmark]
    return [o.released for o in sel], [o.value for o in sel]


def _frontier_points(dates, values):
    x, v = trend._prepare(dates, values)
    return [{"date": trend.year_to_iso(float(xi)), "value": round(float(vi), 4)} for xi, vi in zip(x, v)]


def _crossing(dates, values, threshold, horizon, seed):
    """임계 도달 시점 요약. 이미 도달했으면 처음 넘은 관측일, 데이터가 모자라면 이유."""
    try:
        s = trend.crossing_samples(dates, values, threshold, kind="logit", seed=seed, horizon_year=horizon)
    except trend.InsufficientData as exc:
        return {"status": "insufficient_data", "reason": str(exc)}
    already = any(v >= threshold for v in values)
    summary = ensemble.summarize(s)
    out = {"status": "reached" if already else "projected"}
    for k in ("p10", "p50", "p90"):
        out[k] = summary[k]
        out[f"{k}_date"] = trend.year_to_iso(summary[k]) if summary[k] is not None else None
    out["p_by_horizon"] = summary["p_by_horizon"]
    return out


def run(observations, cfg: dict, today: date, horizon: float = 2100.0, seed: int = 0) -> dict:
    c = cfg["constants"]
    H_C, R_C = float(c["H_C"]), float(c["R_C"])
    M_C = H_C / float(c["naive_cost_ratio"])
    w_star = breakeven_win_rate(H_C, R_C, M_C)
    w_thr = float(cfg.get("replacement_threshold", 0.5))

    dates, values = _series(observations, cfg["win_rate_benchmark"])
    tie_dates, tie_values = _series(observations, cfg["win_tie_benchmark"])
    result = {
        "definition_id": cfg["definition_id"],
        "statement": cfg["statement"],
        "caveats": cfg["caveats"],
        "constants": {"H_C": H_C, "R_C": R_C, "M_C": round(M_C, 2),
                      "H_T_minutes": c.get("H_T_minutes"), "R_T_minutes": c.get("R_T_minutes"),
                      "source_url": c["source_url"]},
        "breakeven_win_rate": round(w_star, 4),
        "replacement_threshold": w_thr,
        "n_obs": len(values),
    }
    if not values:
        result["status"] = "insufficient_data"
        return result

    frontier = _frontier_points(dates, values)
    latest = frontier[-1]
    last_obs = max(dates)
    result.update({
        "status": "ok",
        "frontier": frontier,
        "latest_frontier": latest,
        "latest_cost_ratio": round(cost_ratio(latest["value"], H_C, R_C, M_C), 3),
        "last_observation_date": last_obs.isoformat(),
        "data_age_days": (today - last_obs).days,
        "assist_crossing": _crossing(dates, values, w_star, horizon, seed),
        "replacement_crossing": _crossing(dates, values, w_thr, horizon, seed),
    })
    rep = result["replacement_crossing"]
    # 실제 측정값은 임계 미달인데 추정 날짜가 마지막 관측일~오늘 사이면 "추세상 지났지만 측정으로 확인 안 됨"
    result["replacement_past_but_unobserved"] = bool(
        rep.get("status") == "projected" and rep.get("p50_date")
        and last_obs.isoformat() <= rep["p50_date"] <= today.isoformat())

    # 민감도: 가정 하나씩 바꿔 손익분기 승률과 교차 시점이 어떻게 움직이는지
    wage = cfg.get("wage_index")
    scenarios = [
        ("논문 기준값", H_C, R_C, M_C),
        ("AI 실행 비용 10배 (긴 에이전트 작업)", H_C, R_C, M_C * 10),
        ("검토 비용 절반", H_C, R_C * 0.5, M_C),
        ("검토 비용 두 배", H_C, R_C * 2, M_C),
    ]
    if wage:
        k = float(wage["latest_hourly_median"]) / float(wage["base_hourly_median"])
        scenarios.append((f"임금 {round((k - 1) * 100, 1)}% 상승 반영 ({wage['latest_label']})", H_C * k, R_C * k, M_C))
    sens = []
    for label, hc, rc, mc in scenarios:
        ws = breakeven_win_rate(hc, rc, mc)
        cr = _crossing(dates, values, ws, horizon, seed)
        sens.append({"label": label, "breakeven_win_rate": round(ws, 4),
                     "assist_date": cr.get("p50_date"), "assist_status": cr.get("status")})
    result["sensitivity"] = sens
    if tie_values:
        result["replacement_crossing_win_tie"] = _crossing(tie_dates, tie_values, w_thr, horizon, seed)
    return result
