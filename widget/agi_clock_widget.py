"""AGI 시기 예측 시계 데스크톱 위젯.

바탕화면 위에 잠금화면 시계처럼 떠 있는 카운트다운 창.
- 드래그: 위치 이동
- 마우스 휠: 투명도 조절
- 오른쪽 클릭: 크기, 배경, 항상 위 표시, 새로고침, 종료

실행: python agi_clock_widget.py
데이터: 공개 사이트의 forecast.json을 1시간마다 다시 읽고, 연결이 끊기면 마지막으로 받은 값으로 계속 센다.
"""
from __future__ import annotations

import json
import math
import os
import ssl
import sys
import threading
import urllib.request
import webbrowser
from datetime import datetime, timezone
from pathlib import Path

SITE_URL = "https://jisky1478-dot.github.io/AGI-timer/"
DATA_URL = os.environ.get("AGI_CLOCK_URL", SITE_URL + "forecast.json")
REFRESH_MS = 60 * 60 * 1000
HOME = Path.home()
SETTINGS_PATH = HOME / ".agi_clock_widget.json"
CACHE_PATH = HOME / ".agi_clock_widget_cache.json"
SIZES = {"작게": 30, "보통": 46, "크게": 66}
DEFAULTS = {"x": None, "y": 80, "alpha": 0.85, "size": "보통", "mode": "투명", "topmost": True}


# ---------- 계산 (화면과 무관, 테스트 대상) ----------

def year_to_datetime(y: float) -> datetime:
    """사이트와 같은 규칙: 그해 1월 1일(UTC) + 소수부 × 365.25일."""
    year = int(math.floor(y))
    start = datetime(year, 1, 1, tzinfo=timezone.utc).timestamp()
    return datetime.fromtimestamp(start + (y - year) * 365.25 * 86400, tz=timezone.utc)


def headline(f: dict | None) -> tuple[str | None, dict, bool]:
    """(상태, 요약, 하한 여부). 새 forecast.json은 headline을, 예전 파일은 ensemble을 쓴다."""
    f = f or {}
    h = f.get("headline")
    if isinstance(h, dict):
        return h.get("status"), h.get("summary") or {}, bool(h.get("lower_bound"))
    return f.get("status"), f.get("ensemble") or {}, False


def target_from_forecast(f: dict) -> datetime | None:
    status, e, _ = headline(f)
    if status != "ok" or e.get("p50") is None:
        return None
    return year_to_datetime(float(e["p50"]))


def split_remaining(target: datetime, now: datetime) -> tuple[int, int, int, int] | None:
    s = int((target - now).total_seconds())
    if s <= 0:
        return None
    return s // 86400, s % 86400 // 3600, s % 3600 // 60, s % 60


def kor_date(iso: str | None) -> str:
    if not iso:
        return "-"
    y, m, d = (int(v) for v in iso[:10].split("-"))
    return f"{y}년 {m}월 {d}일"


def lines_for(f: dict | None, now: datetime) -> tuple[str, str, str]:
    """(윗줄, 큰 숫자, 아랫줄)."""
    if not f:
        return ("AGI 도달 시점 추정", "불러오는 중", "")
    status, e, lower = headline(f)
    if status != "ok" or not e:
        return ("AGI 도달 시점 추정", "데이터 부족", "검증된 데이터가 부족해 날짜를 계산하지 않았습니다")
    target = target_from_forecast(f)
    if target is None:
        return ("AGI 도달 시점 추정", f"{f.get('horizon_year', 2100)}년 이후", "기한 안 도달 확률 50% 미만")
    top = f"AGI 중앙값{'(하한)' if lower else ''} {kor_date(e.get('p50_date'))}까지"
    rem = split_remaining(target, now)
    big = "중앙값 시점 경과" if rem is None else f"{rem[0]:,}일 {rem[1]:02d}:{rem[2]:02d}:{rem[3]:02d}"
    lo, hi = e.get("p10_date"), e.get("p90_date")
    band = f"80% 구간 {lo[:7].replace('-', '.')}–{hi[:7].replace('-', '.') if hi else '2100 이후'}" if lo else ""
    gen = f.get("generated_at", "")[:10]
    bottom = f"{band}   계산 {gen}" if band else f"계산 {gen}"
    return (top, big, bottom)


# ---------- 데이터 ----------

def _ssl_context():
    try:  # 패키징된 macOS 앱은 시스템 인증서를 못 찾는 경우가 있어 certifi를 우선 쓴다
        import certifi

        return ssl.create_default_context(cafile=certifi.where())
    except Exception:
        return ssl.create_default_context()


MAX_BYTES = 2 * 1024 * 1024  # forecast.json은 수십 KB다. 그보다 훨씬 크면 받지 않는다.


def fetch_forecast(url: str = DATA_URL, timeout: int = 20) -> dict:
    if not url.startswith("https://"):
        raise ValueError("https 주소만 사용합니다")
    req = urllib.request.Request(url, headers={"User-Agent": "agi-clock-widget/1.0", "Cache-Control": "no-cache"})
    with urllib.request.urlopen(req, timeout=timeout, context=_ssl_context()) as resp:
        if not resp.geturl().startswith("https://"):
            raise ValueError("https가 아닌 주소로 넘겨졌습니다")
        body = resp.read(MAX_BYTES + 1)
    if len(body) > MAX_BYTES:
        raise ValueError("응답이 너무 큽니다")
    data = json.loads(body.decode("utf-8"))
    if not isinstance(data, dict):
        raise ValueError("예상한 형식이 아닙니다")
    return data


def load_json(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


def save_json(path: Path, data) -> None:
    try:
        path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    except Exception:
        pass


# ---------- 화면 ----------

def pick_font(families: set[str], wanted: list[str]) -> str:
    for name in wanted:
        if name in families:
            return name
    return "TkDefaultFont"


class Widget:
    def __init__(self) -> None:
        import tkinter as tk
        import tkinter.font as tkfont

        self.tk = tk
        self.settings = {**DEFAULTS, **load_json(SETTINGS_PATH, {})}
        self.forecast = load_json(CACHE_PATH, None)
        self.pending = None
        self.status_note = ""

        root = self.root = tk.Tk()
        root.title("AGI 시계")
        root.overrideredirect(True)
        fams = set(tkfont.families())
        self.font_text = pick_font(fams, ["Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", "NanumGothic", "WenQuanYi Zen Hei"])
        self.font_num = pick_font(fams, ["SF Pro Display", "Helvetica Neue", "Segoe UI Light", "Segoe UI", self.font_text])

        self.canvas = tk.Canvas(root, highlightthickness=0, bd=0)
        self.canvas.pack(fill="both", expand=True)
        self.apply_mode()
        root.attributes("-alpha", float(self.settings["alpha"]))
        root.attributes("-topmost", bool(self.settings["topmost"]))

        for w in (root, self.canvas):
            w.bind("<ButtonPress-1>", self.start_drag)
            w.bind("<B1-Motion>", self.on_drag)
            w.bind("<ButtonRelease-1>", lambda e: self.save())
            w.bind("<MouseWheel>", self.on_wheel)
            w.bind("<Button-4>", lambda e: self.change_alpha(+0.05))
            w.bind("<Button-5>", lambda e: self.change_alpha(-0.05))
            w.bind("<Button-3>", self.show_menu)
            w.bind("<Button-2>", self.show_menu)  # macOS 일부 마우스
            w.bind("<Control-Button-1>", self.show_menu)  # macOS 트랙패드

        self.build_menu()
        self.draw()
        self.place_initial()
        self.hourly()
        self.tick()

    # 배경: 투명(잠금화면처럼 글자만) 또는 어두운 판
    def apply_mode(self) -> None:
        self.key = None
        if self.settings["mode"] == "투명":
            if sys.platform == "win32":
                self.key = "#010203"
                self.root.configure(bg=self.key)
                self.canvas.configure(bg=self.key)
                self.root.attributes("-transparentcolor", self.key)
                return
            if sys.platform == "darwin":
                self.root.configure(bg="systemTransparent")
                self.canvas.configure(bg="systemTransparent")
                self.root.attributes("-transparent", True)
                return
        # 어두운 판 (리눅스의 기본값이기도 하다)
        if sys.platform == "win32":
            self.root.attributes("-transparentcolor", "")
        if sys.platform == "darwin":
            self.root.attributes("-transparent", False)
        self.root.configure(bg="#14181F")
        self.canvas.configure(bg="#14181F")

    def build_menu(self) -> None:
        tk = self.tk
        m = self.menu = tk.Menu(self.root, tearoff=0)
        alpha = tk.Menu(m, tearoff=0)
        for pct in (100, 85, 70, 55, 40, 25):
            alpha.add_command(label=f"{pct}%", command=lambda p=pct: self.set_alpha(p / 100))
        m.add_cascade(label="투명도 (마우스 휠로도 조절)", menu=alpha)
        size = tk.Menu(m, tearoff=0)
        for name in SIZES:
            size.add_command(label=name, command=lambda n=name: self.set_size(n))
        m.add_cascade(label="크기", menu=size)
        mode = tk.Menu(m, tearoff=0)
        mode.add_command(label="투명 (글자만)", command=lambda: self.set_mode("투명"))
        mode.add_command(label="어두운 판", command=lambda: self.set_mode("판"))
        m.add_cascade(label="배경", menu=mode)
        self.topmost_var = tk.BooleanVar(value=bool(self.settings["topmost"]))
        m.add_checkbutton(label="항상 위에 표시", variable=self.topmost_var, command=self.toggle_topmost)
        m.add_separator()
        m.add_command(label="지금 새로고침", command=self.refresh)
        m.add_command(label="사이트 열기", command=lambda: webbrowser.open(SITE_URL))
        m.add_separator()
        m.add_command(label="종료", command=self.quit)

    def show_menu(self, event) -> None:
        try:
            self.menu.tk_popup(event.x_root, event.y_root)
        finally:
            self.menu.grab_release()

    def draw(self) -> None:
        c = self.canvas
        c.delete("all")
        top, big, bottom = lines_for(self.forecast, datetime.now(timezone.utc))
        if self.status_note:
            bottom = f"{bottom}   {self.status_note}".strip()
        n = SIZES[self.settings["size"]]
        small = max(11, round(n * 0.3))
        pad = round(n * 0.4)
        ink, shadow = "#FFFFFF", "#1A1A1A"
        rows = [(top, (self.font_text, small)), (big, (self.font_num, n)), (bottom, (self.font_text, max(10, round(small * 0.85))))]
        y = pad
        width = 0
        for text, font in rows:
            if not text:
                continue
            off = 1 if font[1] < 20 else 2
            c.create_text(pad + off, y + off, text=text, font=font, fill=shadow, anchor="nw")
            item = c.create_text(pad, y, text=text, font=font, fill=ink, anchor="nw")
            x1, y1, x2, y2 = c.bbox(item)
            width = max(width, x2 - x1)
            y = y2 + round(n * 0.12)
        w, h = width + pad * 2 + 2, y + pad - round(n * 0.12)
        if (c.winfo_reqwidth(), c.winfo_reqheight()) != (w, h):
            c.configure(width=w, height=h)

    def place_initial(self) -> None:
        self.root.update_idletasks()
        x, y = self.settings.get("x"), self.settings.get("y")
        if x is None:
            x = self.root.winfo_screenwidth() - self.root.winfo_reqwidth() - 60
        self.root.geometry(f"+{int(x)}+{int(y)}")

    def tick(self) -> None:
        if self.pending is not None:  # 백그라운드에서 받은 결과를 화면 스레드에서 반영
            ok, payload = self.pending
            self.pending = None
            if ok:
                self.forecast = payload
                save_json(CACHE_PATH, payload)
                self.status_note = ""
            else:
                self.status_note = "연결 안 됨, 마지막 값으로 표시" if self.forecast else "연결 안 됨"
        self.draw()
        now = datetime.now()
        self.root.after(1000 - now.microsecond // 1000, self.tick)  # 컴퓨터 시계의 초와 맞춘다

    def refresh(self) -> None:
        """지금 한 번 받아온다 (메뉴에서 눌러도 예약이 늘지 않는다)."""
        threading.Thread(target=self._fetch_into_pending, daemon=True).start()

    def hourly(self) -> None:
        self.refresh()
        self.root.after(REFRESH_MS, self.hourly)

    def _fetch_into_pending(self) -> None:
        try:
            self.pending = (True, fetch_forecast())
        except Exception as exc:
            self.pending = (False, str(exc))

    def start_drag(self, e) -> None:
        self._dx, self._dy = e.x_root - self.root.winfo_x(), e.y_root - self.root.winfo_y()

    def on_drag(self, e) -> None:
        self.root.geometry(f"+{e.x_root - self._dx}+{e.y_root - self._dy}")

    def on_wheel(self, e) -> None:
        self.change_alpha(0.05 if e.delta > 0 else -0.05)

    def change_alpha(self, d: float) -> None:
        self.set_alpha(float(self.settings["alpha"]) + d)

    def set_alpha(self, a: float) -> None:
        a = round(min(1.0, max(0.15, a)), 2)
        self.settings["alpha"] = a
        self.root.attributes("-alpha", a)
        self.save()

    def set_size(self, name: str) -> None:
        self.settings["size"] = name
        self.draw()
        self.save()

    def set_mode(self, mode: str) -> None:
        self.settings["mode"] = mode
        self.apply_mode()
        self.draw()
        self.save()

    def toggle_topmost(self) -> None:
        self.settings["topmost"] = bool(self.topmost_var.get())
        self.root.attributes("-topmost", self.settings["topmost"])
        self.save()

    def save(self) -> None:
        self.settings["x"], self.settings["y"] = self.root.winfo_x(), self.root.winfo_y()
        save_json(SETTINGS_PATH, self.settings)

    def quit(self) -> None:
        self.save()
        self.root.destroy()

    def run(self) -> None:
        self.root.mainloop()


if __name__ == "__main__":
    Widget().run()
