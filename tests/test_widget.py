"""데스크톱 위젯의 계산 부분 (tkinter 없이 실행된다)."""
import importlib.util
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path

from agi_clock import trend

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("agi_clock_widget", ROOT / "widget" / "agi_clock_widget.py")
widget = importlib.util.module_from_spec(spec)
spec.loader.exec_module(widget)


def test_target_matches_site_countdown():
    # 사이트 JS: Date.UTC(yr,0,1) + (y-yr)*365.25*86400000 과 같은 순간이어야 한다
    t = widget.year_to_datetime(2031.5)
    assert t == datetime(2031, 1, 1, tzinfo=timezone.utc) + timedelta(days=0.5 * 365.25)
    # 화면에 쓰는 날짜(파이프라인은 하루 단위로 반올림)와는 하루 미만 차이
    for y in (2028.693, 2027.0, 2031.5, 2031.999):
        label = datetime.fromisoformat(trend.year_to_iso(y)).replace(tzinfo=timezone.utc)
        assert abs((widget.year_to_datetime(y) - label).total_seconds()) < 86400


def test_lines_count_down_and_refuse_without_data():
    f = {"status": "ok", "generated_at": "2026-12-10T08:30:00+00:00",
         "ensemble": {"p50": 2028.693, "p50_date": "2028-09-10", "p10_date": "2028-01-08", "p90_date": "2029-03-02"}}
    target = widget.target_from_forecast(f)
    now = target - timedelta(days=3, hours=4, minutes=5, seconds=6)
    top, big, bottom = widget.lines_for(f, now)
    assert big == "3일 04:05:06"
    assert "2028년 9월 10일" in top and "2028.01–2029.03" in bottom
    assert widget.lines_for({"status": "insufficient_data", "ensemble": None}, now)[1] == "데이터 부족"
    assert widget.lines_for(f, target + timedelta(seconds=1))[1] == "중앙값 시점 경과"


def test_reads_real_forecast_file():
    f = json.loads((ROOT / "docs" / "forecast.json").read_text(encoding="utf-8"))
    top, big, _ = widget.lines_for(f, datetime(2026, 12, 10, tzinfo=timezone.utc))
    status, summary, _ = widget.headline(f)
    if status == "ok" and summary.get("p50") is not None:
        assert widget.kor_date(summary["p50_date"]) in top
        assert big.split("일")[0].replace(",", "").isdigit()


def test_widget_prefers_headline_and_marks_lower_bound():
    f = {"status": "ok", "generated_at": "2026-12-10T08:30:00+00:00",
         "ensemble": {"p50": 2028.693, "p50_date": "2028-09-10", "p10_date": "2028-01-08", "p90_date": "2029-03-02"},
         "headline": {"definition_id": "agi-composite-v1", "status": "ok", "lower_bound": True,
                      "summary": {"p50": 2027.699, "p50_date": "2027-09-13", "p10_date": "2027-06-15", "p90_date": "2028-03-31"}}}
    top, _, bottom = widget.lines_for(f, datetime(2026, 12, 10, tzinfo=timezone.utc))
    assert "(하한)" in top and "2027년 9월 13일" in top and "2027.06–2028.03" in bottom
    f["headline"]["status"] = "insufficient_data"  # 대표 정의를 못 구하면 다른 날짜로 바꿔 보이지 않는다
    assert widget.lines_for(f, datetime(2026, 12, 10, tzinfo=timezone.utc))[1] == "데이터 부족"
