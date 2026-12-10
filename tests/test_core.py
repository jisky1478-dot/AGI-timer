"""테스트용 합성 데이터는 이 파일 안에서만 만들어지며 data/에 절대 쓰지 않는다."""
import json
import math
import shutil
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

import numpy as np
import pytest

from agi_clock import collect, ensemble, pipeline, schema, trend

SHA = "0" * 64
NOW = datetime(2026, 12, 1, tzinfo=timezone.utc)
URL = "https://example.org/synthetic-test-fixture"
ROOT = Path(__file__).resolve().parent.parent


def synthetic(doubling_months=6.0, n=12, noise=0.0, seed=1):
    """2020-01-01에 1분, doubling_months마다 2배가 되는 합성 프런티어."""
    rng = np.random.default_rng(seed)
    start = date(2020, 1, 1)
    out = []
    for i in range(n):
        d = start + timedelta(days=120 * i)
        years = trend.to_year(d) - 2020.0
        v = 2 ** (years * 12 / doubling_months) * math.exp(rng.normal(0, noise))
        out.append(schema.Observation("time_horizon_minutes", f"m{i}", d, v,
                                      "minutes", "", URL, NOW, SHA))
    return out


def test_rejects_missing_source():
    with pytest.raises(ValueError):
        schema.Observation("time_horizon_minutes", "x", date(2024, 1, 1), 5.0,
                           "minutes", "", "", NOW, SHA)


def test_rejects_missing_hash_and_future_date():
    with pytest.raises(ValueError):
        schema.Observation("time_horizon_minutes", "x", date(2024, 1, 1), 5.0,
                           "minutes", "", URL, NOW, "")
    with pytest.raises(ValueError):
        schema.Observation("time_horizon_minutes", "x", date(2030, 1, 1), 5.0,
                           "minutes", "", URL, NOW, SHA)


def test_merge_never_overwrites_and_flags_conflict():
    a = synthetic(n=4)
    changed = schema.Observation(a[0].metric, a[0].model, a[0].released, 999.0,
                                 "minutes", "", URL, NOW, SHA)
    merged, added, conflicts = schema.merge(a, [changed])
    assert added == 0
    assert len(conflicts) == 1
    assert merged[0].value == a[0].value


def test_recovers_known_crossing_time():
    obs = synthetic(doubling_months=6.0, noise=0.0)
    s = trend.crossing_samples([o.released for o in obs], [o.value for o in obs], 2 ** 10)
    assert abs(np.median(s) - 2025.0) < 0.05
    assert abs(trend.doubling_months([o.released for o in obs], [o.value for o in obs]) - 6.0) < 0.1


def test_already_reached_returns_first_crossing():
    obs = synthetic(n=12)
    s = trend.crossing_samples([o.released for o in obs], [o.value for o in obs], 2.0)
    assert np.all(s == s[0]) and s[0] < 2021.0


def test_insufficient_data_raises():
    obs = synthetic(n=3)
    with pytest.raises(trend.InsufficientData):
        trend.crossing_samples([o.released for o in obs], [o.value for o in obs], 1e6)


def test_beyond_horizon_kept_as_infinity():
    obs = synthetic(doubling_months=600.0)
    s = trend.crossing_samples([o.released for o in obs], [o.value for o in obs], 1e9)
    summary = ensemble.summarize(s)
    assert summary["p50"] is None and summary["p_by_horizon"] == 0.0


def test_backtest_coverage_in_unit_interval():
    obs = synthetic(noise=0.3, n=20)
    cov = trend.backtest_coverage([o.released for o in obs], [o.value for o in obs])
    assert cov is None or 0.0 <= cov <= 1.0


def test_ensemble_respects_weights():
    mixed = ensemble.combine({"a": np.full(10, 2030.0), "b": np.full(10, 2040.0)},
                             {"a": 1.0, "b": 3.0}, n=40000)
    assert abs(np.mean(mixed == 2030.0) - 0.25) < 0.01


def test_histogram_keeps_infinity_out_of_bins():
    h = ensemble.histogram(np.array([2030.1, 2030.2, 2031.0, np.inf]), bin_width=0.5)
    assert h["bin_start"] == 2030.0 and h["counts"] == [2, 0, 1]
    assert h["n_beyond_horizon"] == 1 and sum(h["counts"]) + h["n_beyond_horizon"] == h["n_samples"]


def test_snapshot_and_parse_skips_missing_rows(tmp_path):
    raw = tmp_path / "src.csv"
    raw.write_text("name,date,horizon\nA,2023-01-01,5\nB,2023-06-01,\nC,2024-01-01,40\n", encoding="utf-8")
    meta = collect.snapshot(raw.as_uri(), tmp_path / "raw")
    source = {"metric": "time_horizon_minutes", "unit": "minutes", "record_url": URL,
              "columns": {"model": "name", "released": "date", "value": "horizon"}}
    obs, skipped = collect.to_observations(meta, source)
    assert len(meta["sha256"]) == 64
    assert len(obs) == 2 and skipped == 1


def test_yaml_records_parse_skips_missing(tmp_path):
    raw = tmp_path / "src.yaml"
    raw.write_text(
        "results:\n"
        "  model_a:\n    release_date: 2024-01-01\n    metrics:\n      p50:\n        estimate: 12.5\n"
        "  model_b:\n    release_date: 2024-06-01\n    metrics: {}\n",
        encoding="utf-8")
    meta = collect.snapshot(raw.as_uri(), tmp_path / "raw")
    source = {"metric": "time_horizon_minutes", "unit": "minutes", "record_url": URL,
              "format": "yaml_records", "records_path": "results",
              "columns": {"model": "<key>", "released": "release_date", "value": "metrics.p50.estimate"}}
    obs, skipped = collect.to_observations(meta, source)
    assert [(o.model, o.value) for o in obs] == [("model_a", 12.5)] and skipped == 1


def _make_root(tmp_path, observations):
    (tmp_path / "config").mkdir()
    shutil.copy(ROOT / "config" / "definition.json", tmp_path / "config" / "definition.json")
    schema.save(tmp_path / "data" / "observations.csv", observations)
    return tmp_path


def test_pipeline_with_data_produces_dates(tmp_path):
    root = _make_root(tmp_path, synthetic(noise=0.2, n=16))
    pipeline.main(["--offline", "--root", str(root)])
    f = json.loads((root / "docs" / "forecast.json").read_text(encoding="utf-8"))
    assert f["status"] == "ok"
    assert f["ensemble"]["p50_date"] is not None
    assert f["models"]["training_compute"]["status"] == "disabled"
    js = (root / "docs" / "forecast.js").read_text(encoding="utf-8")
    assert js.startswith("window.FORECAST = ") and json.loads(js[len("window.FORECAST = "):].rstrip().rstrip(";")) == f


def test_pipeline_without_data_refuses_to_guess(tmp_path):
    root = _make_root(tmp_path, [])
    pipeline.main(["--offline", "--root", str(root)])
    f = json.loads((root / "docs" / "forecast.json").read_text(encoding="utf-8"))
    assert f["status"] == "insufficient_data"
    assert f["ensemble"] is None
    assert f["attributions"] == []


def test_attributions_list_only_verified_sources(tmp_path):
    cfg = {"sources": [
        {"id": "a", "enabled": True, "publisher": "Pub A", "url": "https://a.example/x.csv",
         "record_url": "https://a.example/", "license_checked": True, "verified_by": "t",
         "license_name": "CC BY 4.0", "license_url": "https://creativecommons.org/licenses/by/4.0/",
         "columns": {"model": "m", "released": "d", "value": "v"}},
        {"id": "b", "enabled": False, "publisher": "Pub B", "record_url": "https://b.example/"}]}
    p = tmp_path / "sources.json"
    p.write_text(json.dumps(cfg), encoding="utf-8")
    out = pipeline.attributions(p)
    assert [a["publisher"] for a in out] == ["Pub A"] and out[0]["license"] == "CC BY 4.0"


def test_labor_cost_model_reproduces_gdpval_table2():
    from agi_clock import labor
    # GDPval 논문 표 2 'Try 1x' 비용 비율: gpt-4o 0.90x, o4-mini 1.06x, o3 1.13x, gpt-5 1.18x
    for w, naive, expected in [(0.125, 5172, 0.90), (0.291, 1265, 1.06), (0.352, 480, 1.13), (0.390, 474, 1.18)]:
        assert abs(labor.cost_ratio(w, 361, 86, 361 / naive) - expected) < 0.015
    assert abs(labor.breakeven_win_rate(361, 86, 361 / 474) - 0.2403) < 1e-3


def _win_obs(points, bench="GDPval win rate"):
    return [schema.Observation("benchmark_score", f"m{i}", d, v, "win_rate", bench, URL, NOW, SHA)
            for i, (d, v) in enumerate(points)]


def test_labor_run_marks_reached_and_unobserved(tmp_path):
    from agi_clock import labor
    cfg = json.loads((ROOT / "config" / "labor.json").read_text(encoding="utf-8"))
    pts = [(date(2024, 11, 20), 0.10), (date(2025, 4, 16), 0.31), (date(2025, 8, 5), 0.44),
           (date(2025, 11, 24), 0.455), (date(2025, 12, 11), 0.497)]
    out = labor.run(_win_obs(pts), cfg, date(2026, 12, 10))
    assert out["assist_crossing"]["status"] == "reached"
    assert out["assist_crossing"]["p50_date"] == "2025-04-16"
    assert out["replacement_crossing"]["status"] == "projected"
    assert out["replacement_past_but_unobserved"] is True
    assert out["data_age_days"] == 364


def test_labor_run_without_data_refuses_to_guess():
    from agi_clock import labor
    cfg = json.loads((ROOT / "config" / "labor.json").read_text(encoding="utf-8"))
    out = labor.run([], cfg, date(2026, 12, 10))
    assert out["status"] == "insufficient_data" and "assist_crossing" not in out


def test_csv_in_zip_source(tmp_path):
    import zipfile
    zpath = tmp_path / "bench.zip"
    with zipfile.ZipFile(zpath, "w") as z:
        z.writestr("README.md", "x")
        z.writestr("gdpval_external.csv", "Model version,Release date,Win Rate (%)\na,2025-01-01,0.3\nb,2025-02-01,\n")
    meta = collect.snapshot(zpath.as_uri(), tmp_path / "raw")
    source = {"metric": "benchmark_score", "unit": "win_rate", "benchmark": "GDPval win rate",
              "record_url": URL, "format": "csv_in_zip", "zip_member": "gdpval_external.csv",
              "columns": {"model": "Model version", "released": "Release date", "value": "Win Rate (%)"}}
    obs, skipped = collect.to_observations(meta, source)
    assert [(o.model, o.value) for o in obs] == [("a", 0.3)] and skipped == 1


def test_collector_refuses_non_https_and_oversize(tmp_path, monkeypatch):
    with pytest.raises(ValueError):
        collect.snapshot("http://example.org/x.csv", tmp_path)
    src = {"enabled": True, "url": "http://example.org/x.csv", "record_url": URL,
           "license_checked": True, "verified_by": "t",
           "columns": {"model": "m", "released": "d", "value": "v"}}
    assert not collect.is_verified(src)
    assert collect.is_verified({**src, "url": "https://example.org/x.csv"})

    class Big:
        def __enter__(self): return self
        def __exit__(self, *a): return False
        def geturl(self): return "https://example.org/x.csv"
        def read(self, n=-1): return b"x" * n

    monkeypatch.setattr(collect, "MAX_BYTES", 10)
    monkeypatch.setattr(collect.urllib.request, "urlopen", lambda *a, **k: Big())
    with pytest.raises(ValueError):
        collect.snapshot("https://example.org/x.csv", tmp_path)


def test_zero_rows_from_verified_source_is_reported_as_error(tmp_path, monkeypatch):
    raw = tmp_path / "raw"
    raw.mkdir()
    f = raw / "x.raw"
    f.write_text("Renamed,Columns,Here\na,2024-01-01,1\n", encoding="utf-8")
    meta = {"url": "https://example.org/x.csv", "retrieved_at": NOW.isoformat(),
            "sha256": SHA, "bytes": 1, "path": str(f)}
    monkeypatch.setattr(collect, "snapshot", lambda url, d: meta)
    src = {"id": "s", "enabled": True, "url": "https://example.org/x.csv", "record_url": URL,
           "license_checked": True, "verified_by": "t", "metric": "m", "unit": "u",
           "columns": {"model": "Model", "released": "Date", "value": "Value"}}
    cfg = tmp_path / "sources.json"
    cfg.write_text(json.dumps({"sources": [src]}), encoding="utf-8")
    obs, report = collect.run_all(cfg, raw)
    assert obs == [] and report[0]["status"] == "error" and "0행" in report[0]["error"]
