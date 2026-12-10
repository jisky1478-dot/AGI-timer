"""일일 파이프라인: 수집 → 병합 → 모델 적합 → 앙상블 → docs/forecast.json.

실행: python -m agi_clock.pipeline [--offline] [--root 경로]
"""
from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path

from agi_clock import collect, composite, ensemble, labor, leaderboard, schema, trend


def with_dates(summary: dict) -> dict:
    out = dict(summary)
    for k in ("p10", "p50", "p90"):
        out[f"{k}_date"] = trend.year_to_iso(summary[k]) if summary[k] is not None else None
    return out


def run_models(observations, definition: dict, seed: int = 0):
    horizon = float(definition.get("horizon_year", 2100))
    results, samples, weights = {}, {}, {}
    for m in definition["models"]:
        mid = m["id"]
        if not m.get("enabled"):
            results[mid] = {"status": "disabled", "reason": m.get("disabled_reason", "")}
            continue
        sel = [o for o in observations
               if o.metric == m["metric"] and (not m["benchmark"] or o.benchmark == m["benchmark"])]
        dates = [o.released for o in sel]
        values = [o.value for o in sel]
        try:
            s = trend.crossing_samples(dates, values, m["threshold"], kind=m["transform"],
                                       seed=seed, horizon_year=horizon)
        except trend.InsufficientData as exc:
            results[mid] = {"status": "insufficient_data", "reason": str(exc), "n_obs": len(sel)}
            continue
        sensitivity = {}
        for thr in m.get("sensitivity_thresholds", []):
            s_thr = trend.crossing_samples(dates, values, thr, kind=m["transform"],
                                           seed=seed, horizon_year=horizon)
            sensitivity[str(thr)] = with_dates(ensemble.summarize(s_thr))["p50_date"]
        coverage = trend.backtest_coverage(dates, values, kind=m["transform"], seed=seed)
        weights[mid] = ensemble.weight_from_coverage(coverage)
        samples[mid] = s
        results[mid] = {
            "status": "ok",
            "n_obs": len(sel),
            "threshold": m["threshold"],
            "threshold_rationale": m.get("threshold_rationale", ""),
            "summary": with_dates(ensemble.summarize(s)),
            "sensitivity_p50": sensitivity,
            "backtest_coverage_80": coverage,
            "doubling_months": trend.doubling_months(dates, values) if m["transform"] == "log" else None,
        }
    return results, samples, weights


def attributions(sources_path: Path) -> list[dict]:
    """검증을 마친 소스의 출처 표기 정보 (CC BY 표기 의무)."""
    if not sources_path.exists():
        return []
    cfg = json.loads(sources_path.read_text(encoding="utf-8"))
    out, seen = [], set()
    for s in cfg["sources"]:
        if not collect.is_verified(s):
            continue
        item = {"publisher": s["publisher"], "title": s.get("attribution", ""), "url": s["record_url"],
                "license": s.get("license_name", ""), "license_url": s.get("license_url", "")}
        key = (item["publisher"], item["title"])
        if key not in seen:  # 같은 데이터셋을 여러 컬럼으로 읽어도 표기는 한 번
            seen.add(key)
            out.append(item)
    return out


def build_forecast(observations, definition: dict, previous: dict | None, now: datetime) -> dict:
    results, samples, weights = run_models(observations, definition)
    ens = None
    if samples:
        combined = ensemble.combine(samples, weights)
        ens = with_dates(ensemble.summarize(combined))
        ens["histogram"] = ensemble.histogram(combined)
    change = None
    prev_ens = (previous or {}).get("ensemble")
    if prev_ens and ens and prev_ens.get("p50") is not None and ens["p50"] is not None:
        change = {"p50_shift_days": round((ens["p50"] - prev_ens["p50"]) * 365.25, 1),
                  "previous_generated_at": previous.get("generated_at")}
    sources = {}
    for o in observations:
        sources[(o.source_url, o.raw_sha256)] = o.retrieved_at.isoformat()
    return {
        "generated_at": now.isoformat(),
        "status": "ok" if ens else "insufficient_data",
        "definition_id": definition["definition_id"],
        "definition_statement": definition["statement"],
        "caveats": definition["caveats"],
        "horizon_year": definition.get("horizon_year", 2100),
        "n_observations": len(observations),
        "models": results,
        "weights": weights,
        "ensemble": ens,
        "change_vs_previous": change,
        "sources": [{"url": u, "sha256": h, "retrieved_at": t} for (u, h), t in sorted(sources.items())],
    }


def choose_headline(forecast: dict, comp_cfg: dict | None) -> dict:
    """맨 위 카운트다운에 쓸 정의. 복합 정의가 대표로 지정됐는데 계산할 수 없으면 날짜를 비워 둔다
    (다른 정의의 날짜로 몰래 바꿔 보이지 않는다)."""
    if comp_cfg and comp_cfg.get("headline"):
        c = forecast["composite"]
        return {"definition_id": c["definition_id"], "status": c["status"], "lower_bound": c["lower_bound"],
                "summary": c.get("summary"), "histogram": c.get("histogram"), "reason": c.get("reason", "")}
    e = forecast["ensemble"]
    return {"definition_id": forecast["definition_id"], "status": forecast["status"], "lower_bound": False,
            "summary": {k: v for k, v in e.items() if k != "histogram"} if e else None,
            "histogram": e.get("histogram") if e else None, "reason": ""}


def main(argv: list[str] | None = None) -> dict:
    parser = argparse.ArgumentParser(description="AGI 시기 예측 시계 일일 파이프라인")
    parser.add_argument("--offline", action="store_true", help="수집 없이 저장된 관측값만으로 계산")
    parser.add_argument("--root", default=".", help="프로젝트 루트")
    args = parser.parse_args(argv)
    root = Path(args.root)
    now = datetime.now(timezone.utc)

    definition = json.loads((root / "config" / "definition.json").read_text(encoding="utf-8"))
    obs_path = root / "data" / "observations.csv"
    observations = schema.load(obs_path)
    report: list[dict] = []
    if not args.offline:
        new, report = collect.run_all(root / "config" / "sources.json", root / "data" / "raw")
        observations, added, conflicts = schema.merge(observations, new)
        schema.save(obs_path, observations)
        report.append({"merged_new": added, "conflicts": len(conflicts)})
        if conflicts:
            cdir = root / "data" / "conflicts"
            cdir.mkdir(parents=True, exist_ok=True)
            (cdir / f"{now:%Y%m%d}.json").write_text(
                json.dumps(conflicts, ensure_ascii=False, indent=2), encoding="utf-8")

    out = root / "docs" / "forecast.json"
    previous = json.loads(out.read_text(encoding="utf-8")) if out.exists() else None
    forecast = build_forecast(observations, definition, previous, now)
    forecast["collection_report"] = report
    forecast["attributions"] = attributions(root / "config" / "sources.json")
    labor_cfg = root / "config" / "labor.json"
    if labor_cfg.exists():  # AGI 앙상블과 섞지 않는 별도 지표
        forecast["labor"] = labor.run(observations, json.loads(labor_cfg.read_text(encoding="utf-8")),
                                      now.date(), horizon=float(definition.get("horizon_year", 2100)))

    comp_cfg = root / "config" / "agi_composite.json"
    comp = None
    if comp_cfg.exists():  # 두 정의의 표본은 섞지 않는다. 어느 것을 맨 위에 보일지만 고른다
        comp = json.loads(comp_cfg.read_text(encoding="utf-8"))
        forecast["composite"] = composite.run(observations, comp)
    forecast["headline"] = choose_headline(forecast, comp)
    th2 = [o for o in observations if o.metric == "time_horizon_minutes_th2"]
    forecast["leaderboard"] = leaderboard.build(root / "data" / "raw", th2_observations=th2)

    text = json.dumps(forecast, ensure_ascii=False, indent=2)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(text, encoding="utf-8")
    # 파일을 더블클릭해 열 때(file://)는 fetch가 막히므로 같은 내용을 스크립트로도 둔다
    (out.parent / "forecast.js").write_text(f"window.FORECAST = {text};\n", encoding="utf-8")
    history = root / "data" / "history"
    history.mkdir(parents=True, exist_ok=True)
    # 시각까지 넣어 같은 날 여러 번 실행해도 이전 기록을 덮어쓰지 않는다
    (history / f"forecast_{now:%Y%m%dT%H%M%SZ}.json").write_text(text, encoding="utf-8")

    e = forecast["ensemble"]
    print(f"agi-op-v1 status={forecast['status']} p50={e['p50_date'] if e else None} n_obs={len(observations)}")
    h = forecast["headline"]
    print(f"headline={h['definition_id']} status={h['status']} p50={(h.get('summary') or {}).get('p50_date')}")
    return forecast


if __name__ == "__main__":
    main()
