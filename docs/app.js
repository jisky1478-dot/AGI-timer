const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const yearToMs = (y) => { const yr = Math.floor(y); return Date.UTC(yr, 0, 1) + (y - yr) * 365.25 * 86400000; };
const nowYear = () => { const d = new Date(); const s = Date.UTC(d.getUTCFullYear(), 0, 1); return d.getUTCFullYear() + (d - s) / (365.25 * 86400000); };
const korDate = (iso) => { if (!iso) return null; const [y, m, d] = iso.split("-").map(Number); return `${y}년 ${m}월 ${d}일`; };
const korMonth = (iso) => { const [y, m] = iso.split("-").map(Number); return `${y}년 ${m}월`; };
const pct = (p) => `${Math.round(p * 100)}%`;
const NAMES = { time_horizon: "과제 시간지평 추세", benchmark_saturation: "벤치마크 포화", training_compute: "학습 연산량" };
const STATUS = { ok: "계산함", disabled: "꺼져 있음", insufficient_data: "데이터 부족" };

const clockFmt = new Intl.DateTimeFormat("ko-KR", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
function tick(target) {
  $("now-line").textContent = `지금 이 컴퓨터의 시각 ${clockFmt.format(new Date())}, 이 시각을 기준으로 1초마다 다시 셉니다.`;
  const ms = target - Date.now();
  if (ms <= 0) { $("countdown").textContent = "중앙값 날짜가 지났습니다. 다음 계산에서 다시 추정합니다."; return; }
  const s = Math.floor(ms / 1000);
  const parts = [[Math.floor(s / 86400), "일"], [Math.floor(s % 86400 / 3600), "시간"], [Math.floor(s % 3600 / 60), "분"], [s % 60, "초"]];
  $("countdown").innerHTML = "그날까지 " + parts.map(([n, u]) => `<span>${n.toLocaleString("ko-KR")}</span>${u}`).join(" ");
}

function drawChart(e) {
  const h = e.histogram;
  if (!h || !h.counts.length) return false;
  const W = Math.max(340, Math.min(720, $("chart").parentElement.clientWidth - 24)), H = 300, top = 46, bottom = 250;
  const binEnd = h.bin_start + h.bin_width * h.counts.length;
  const today = nowYear();
  const x0 = Math.floor(Math.min(today, h.bin_start) * 2) / 2 - 0.25;
  const x1 = Math.ceil(Math.max(binEnd, e.p90 ?? binEnd) * 2) / 2 + 0.25;
  const X = (y) => 8 + (y - x0) / (x1 - x0) * (W - 16);
  const max = Math.max(...h.counts);
  const Y = (c) => bottom - c / max * (bottom - top - 24);
  let svg = "";

  // 오늘: 형광펜으로 칠한 띠
  svg += `<rect x="${X(today) - 5}" y="${top - 10}" width="10" height="${bottom - top + 10}" fill="#B98428" opacity="0.32"/>`;
  svg += `<text x="${X(today)}" y="${top - 16}" font-size="13" text-anchor="middle" fill="#7A5716">오늘</text>`;

  // 표본 분포: 잉크 막대
  h.counts.forEach((c, i) => {
    if (!c) return;
    const xa = X(h.bin_start + i * h.bin_width), xb = X(h.bin_start + (i + 1) * h.bin_width);
    svg += `<rect x="${xa + 1.5}" y="${Y(c)}" width="${xb - xa - 3}" height="${bottom - Y(c)}" fill="#1C2A4A" opacity="0.82"/>`;
  });

  // 기준선과 연도 눈금
  svg += `<line x1="0" x2="${W}" y1="${bottom}" y2="${bottom}" stroke="#1C2A4A" stroke-width="1.5"/>`;
  for (let y = Math.ceil(x0); y <= x1; y++) {
    svg += `<line x1="${X(y)}" x2="${X(y)}" y1="${bottom}" y2="${bottom + 7}" stroke="#1C2A4A"/>`;
    svg += `<text x="${X(y)}" y="${bottom + 26}" font-size="14" text-anchor="middle" fill="#1C2A4A">${y}</text>`;
  }

  // 80% 구간: 괄호
  if (e.p10 !== null) {
    const a = X(e.p10), b = e.p90 !== null ? X(e.p90) : X(x1);
    const by = top - 22;
    svg += `<path d="M${a} ${by + 8} V${by} H${b} V${by + 8}" fill="none" stroke="#1C2A4A" stroke-width="1.3"/>`;
    svg += `<text x="${(a + b) / 2}" y="${by - 7}" font-size="13" text-anchor="middle" fill="#1C2A4A">표본의 80%가 이 안에</text>`;
  }
  // 중앙값
  if (e.p50 !== null) {
    const m = X(e.p50);
    svg += `<line x1="${m}" x2="${m}" y1="${top - 6}" y2="${bottom}" stroke="#1C2A4A" stroke-width="1.5" stroke-dasharray="5 4"/>`;
    const right = m < W * 0.7;
    svg += `<text x="${m + (right ? 8 : -8)}" y="${top + 12}" font-size="13" font-weight="600" text-anchor="${right ? "start" : "end"}" fill="#1C2A4A">중앙값 ${korMonth(e.p50_date)}</text>`;
  }
  const chart = $("chart");
  chart.setAttribute("viewBox", `0 0 ${W} ${H}`);
  chart.setAttribute("aria-label", `도달 시점 표본 ${h.n_samples.toLocaleString("ko-KR")}개의 분포. 중앙값 ${korDate(e.p50_date) ?? "없음"}, 80% 구간 ${korDate(e.p10_date)}부터 ${korDate(e.p90_date) ?? "기한 이후"}까지.`);
  chart.innerHTML = svg;
  const beyond = h.n_beyond_horizon ? ` 2100년 안에 도달하지 않는 표본 ${h.n_beyond_horizon.toLocaleString("ko-KR")}개는 막대에 넣지 않았습니다.` : "";
  $("caption").textContent = `막대 하나는 ${h.bin_width * 12}개월이고, 높이는 그 기간에 도달한다고 나온 표본 수입니다. 표본은 모두 ${h.n_samples.toLocaleString("ko-KR")}개입니다.${beyond}`;
  return true;
}

const usd = (n) => `$${Number(n).toLocaleString("en-US", {maximumFractionDigits: 2})}`;

function drawLaborChart(L) {
  const pts = L.frontier.map((p) => ({ y: Number(p.date.slice(0, 4)) + (Number(p.date.slice(5, 7)) - 0.5) / 12, w: p.value }));
  const W = Math.max(340, Math.min(720, $("labor-chart").parentElement.clientWidth - 24)), H = 260, top = 18, bottom = 214;
  const today = nowYear();
  const x0 = Math.floor(pts[0].y * 2) / 2 - 0.25, x1 = Math.ceil(today * 2) / 2 + 0.25;
  const X = (y) => 44 + (y - x0) / (x1 - x0) * (W - 56);
  const Y = (w) => bottom - w / 0.7 * (bottom - top);
  let s = "";
  for (const v of [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7]) {
    s += `<text x="36" y="${Y(v) + 4}" font-size="12" text-anchor="end" fill="#5E6E74">${Math.round(v * 100)}%</text>`;
  }
  const lastY = pts[pts.length - 1].y;
  // 측정이 없는 구간
  s += `<rect x="${X(lastY)}" y="${top}" width="${X(today) - X(lastY)}" height="${bottom - top}" fill="#1C2A4A" opacity="0.06"/>`;
  s += `<text x="${(X(lastY) + X(today)) / 2}" y="${Y(0.05)}" font-size="12" text-anchor="middle" fill="#5E6E74">새 측정값 없음 (${L.data_age_days}일)</text>`;
  // 기준선 두 개
  const ref = (w, label) => {
    s += `<line x1="44" x2="${W - 12}" y1="${Y(w)}" y2="${Y(w)}" stroke="#1C2A4A" stroke-width="1" stroke-dasharray="4 4"/>`;
    s += `<text x="${W - 12}" y="${Y(w) - 6}" font-size="12" text-anchor="end" fill="#1C2A4A">${label}</text>`;
  };
  ref(L.breakeven_win_rate, `AI 보조가 싸지는 승률 ${Math.round(L.breakeven_win_rate * 100)}%`);
  ref(L.replacement_threshold, `AI 단독 대체 기준 ${Math.round(L.replacement_threshold * 100)}%`);
  // 오늘
  s += `<rect x="${X(today) - 4}" y="${top}" width="8" height="${bottom - top}" fill="#B98428" opacity="0.32"/>`;
  s += `<text x="${X(today)}" y="${bottom + 40}" font-size="12" text-anchor="middle" fill="#7A5716">오늘</text>`;
  // 최고 기록 갱신점
  s += `<polyline points="${pts.map((p) => `${X(p.y)},${Y(p.w)}`).join(" ")}" fill="none" stroke="#1C2A4A" stroke-width="1.6"/>`;
  pts.forEach((p) => { s += `<circle cx="${X(p.y)}" cy="${Y(p.w)}" r="4" fill="#1C2A4A"/>`; });
  const last = pts[pts.length - 1];
  s += `<text x="${X(last.y) + 8}" y="${Y(last.w) + 16}" font-size="12" font-weight="600" fill="#1C2A4A">${(last.w * 100).toFixed(1)}%</text>`;
  s += `<line x1="44" x2="${W - 12}" y1="${bottom}" y2="${bottom}" stroke="#1C2A4A" stroke-width="1.5"/>`;
  for (let y = Math.ceil(x0); y <= x1; y++) {
    s += `<line x1="${X(y)}" x2="${X(y)}" y1="${bottom}" y2="${bottom + 6}" stroke="#1C2A4A"/>`;
    s += `<text x="${X(y)}" y="${bottom + 22}" font-size="13" text-anchor="middle" fill="#1C2A4A">${y}</text>`;
  }
  const svg = $("labor-chart");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("aria-label", `GDPval에서 AI가 전문가보다 낫다고 판정된 비율의 최고 기록 추이. 마지막 측정 ${korDate(L.last_observation_date)} ${(last.w * 100).toFixed(1)}%.`);
  svg.innerHTML = s;
}

function renderLabor(L) {
  if (!L || L.status !== "ok") return;
  const k = L.constants, a = L.assist_crossing, r = L.replacement_crossing, tie = L.replacement_crossing_win_tie;
  const latest = L.latest_frontier;
  $("labor-lead").textContent = a.status === "reached"
    ? `전문가가 AI 결과물을 검토해서 쓰는 방식은 ${korMonth(a.p50_date)}에 이미 전문가 혼자 하는 것보다 싸졌습니다. 가장 최근 측정 기준으로 약 ${L.latest_cost_ratio.toFixed(2)}배 저렴합니다.`
    : `전문가가 AI 결과물을 검토해서 쓰는 방식이 전문가 혼자보다 싸지는 시점은 ${korDate(a.p50_date) || "2100년 이후"}로 추정됩니다.`;
  let rep;
  if (r.status === "reached") {
    rep = `AI 결과물이 전문가 것보다 낫다고 판정되는 비율이 50%를 넘은 것은 ${korDate(r.p50_date)}입니다.`;
  } else if (L.replacement_past_but_unobserved) {
    rep = `AI를 검토 없이 단독으로 써도 될 만큼 품질이 올라오는 시점(전문가보다 낫다는 판정 50%)은 추세로 보면 ${korMonth(r.p50_date)} 무렵 이미 지났을 가능성이 큽니다. 하지만 마지막 측정값은 ${(latest.value * 100).toFixed(1)}%로 아직 50%에 못 미치고, ${korDate(L.last_observation_date)} 이후 ${L.data_age_days}일 동안 새 측정값이 없어 확인되지 않았습니다.`;
  } else if (r.status === "projected") {
    rep = `AI를 검토 없이 단독으로 써도 될 만큼 품질이 올라오는 시점(전문가보다 낫다는 판정 50%)은 ${korDate(r.p50_date)}로 추정됩니다. 80% 구간은 ${korDate(r.p10_date)}부터 ${korDate(r.p90_date) || "2100년 이후"}까지입니다.`;
  } else {
    rep = "AI 단독 대체 시점은 데이터가 부족해 추정하지 않았습니다.";
  }
  if (tie && tie.status === "reached") rep += ` 비기는 판정까지 포함하면(전문가와 같거나 낫다) 50%는 ${korMonth(tie.p50_date)}에 넘었습니다.`;
  $("labor-replace").textContent = rep;
  $("labor-caption").textContent = `점은 최고 기록을 새로 세운 모델입니다. 실무 과제 하나를 전문가 결과물과 AI 결과물로 나란히 놓고, 누가 만든 것인지 모르는 전문가가 판정했습니다. 측정값 ${L.n_obs}개.`;
  $("labor-method").innerHTML = `<a href="${esc(k.source_url)}" rel="noopener noreferrer">GDPval 논문</a>(OpenAI, 2025)의 비용 모델을 그대로 썼습니다. 과제 하나를 전문가가 혼자 하면 평균 ${usd(k.H_C)}(약 ${Math.round(k.H_T_minutes / 6) / 10}시간), AI 결과물을 전문가가 검토하는 데 ${usd(k.R_C)}, AI 실행 비용은 약 ${usd(k.M_C)}입니다. AI를 한 번 써 보고 부족하면 전문가가 직접 한다고 하면, AI가 이기는 비율이 ${Math.round(L.breakeven_win_rate * 100)}%만 넘어도 전체 비용이 더 적게 듭니다. 비용을 가르는 것은 AI 사용료가 아니라 사람이 검토하는 시간입니다.`;
  $("labor-sens").innerHTML = `<thead><tr><th>가정</th><th>손익분기 승률</th><th>AI 보조가 싸진 시점</th></tr></thead><tbody>` +
    L.sensitivity.map((s) => `<tr><td>${esc(s.label)}</td><td class="num">${Math.round(s.breakeven_win_rate * 100)}%</td><td class="num">${esc(s.assist_status === "reached" ? korMonth(s.assist_date) : (korDate(s.assist_date) || "추정 안 됨"))}</td></tr>`).join("") + "</tbody>";
  $("labor-caveats").innerHTML = L.caveats.map((c) => `<li>${esc(c)}</li>`).join("");
  $("labor-section").hidden = false;
  drawLaborChart(L);
  let t2;
  window.addEventListener("resize", () => { clearTimeout(t2); t2 = setTimeout(() => drawLaborChart(L), 150); });
}

const fmtVal = (v, unit) => unit === "minutes"
  ? (v >= 120 ? `${Math.round(v / 60).toLocaleString("ko-KR")}시간` : `${Math.round(v)}분`)
  : `${(v * 100).toFixed(1).replace(/\.0$/, "")}%`;
const whenText = (s) => s.status === "reached"
  ? `${korMonth(s.first_reached.released)} 이미 넘음`
  : (s.summary && s.summary.p50_date ? `${korMonth(s.summary.p50_date)}` : "2100년 이후");

function renderComposite(C) {
  if (!C || !C.components) return;
  if (C.status === "ok") {
    const s = C.summary;
    const bind = Object.entries(C.binding_share).sort((a, b) => b[1] - a[1])[0];
    const bindLabel = C.components.find((c) => c.id === bind[0]).label;
    $("composite-lead").innerHTML = `맨 위 날짜는 아래 네 항목이 <strong>모두</strong> 기준을 넘는 시점입니다. 계산 표본마다 네 항목의 도달 시점 가운데 가장 늦은 것을 골랐습니다. 가장 늦게 넘을 것으로 보이는 항목은 ‘${esc(bindLabel)}’입니다(표본의 ${pct(bind[1])}).`;
  } else {
    $("composite-lead").textContent = `보조 지표를 계산하지 못했습니다. ${C.reason || ""}`;
  }
  $("composite-how").textContent = C.aggregation;
  $("composite-table").innerHTML = `<thead><tr><th>항목</th><th>기준</th><th>현재 최고</th><th>넘는 시점</th></tr></thead><tbody>` +
    C.components.map((c) => {
      const best = c.best ? `${fmtVal(c.best.value, c.unit)}<small>${esc(c.best.model)}</small>` : "자료 없음";
      const when = c.status === "insufficient_data" ? "데이터 부족" : whenText(c);
      const band = c.status === "projected" && c.summary.p10_date ? `<small>80% 구간 ${esc(korMonth(c.summary.p10_date))}~${esc(c.summary.p90_date ? korMonth(c.summary.p90_date) : "2100년 이후")}</small>` : "";
      return `<tr><td>${esc(c.label)}<small>${esc(c.rationale)}</small></td><td class="num">${esc(fmtVal(c.threshold, c.unit))}</td><td class="num">${best}</td><td class="num">${esc(when)}${band}</td></tr>`;
    }).join("") + "</tbody>";
  $("composite-missing").innerHTML = C.unmeasured.length
    ? `<strong>빠진 항목:</strong> ` + C.unmeasured.map((u) => `${esc(u.label)}. ${esc(u.reason)}`).join(" ") + " 그래서 위 날짜는 ‘AGI가 오는 날’이 아니라 ‘이보다 이르기는 어려운 날(하한)’로 읽어야 합니다."
    : "";
  $("composite-caveats").innerHTML = C.caveats.concat(C.components.filter((c) => c.caveat).map((c) => `${c.label}: ${c.caveat}`)).map((x) => `<li>${esc(x)}</li>`).join("");
  $("composite-section").hidden = false;
}

function renderBoard(B) {
  if (!B || B.status !== "ok") return;
  const cols = B.benchmarks;
  $("board-lead").innerHTML = `Epoch AI의 종합 능력 지수(ECI) 순서입니다. 각 칸은 같은 모델의 여러 설정 가운데 가장 높은 점수입니다. 시간 지평은 METR가 측정한 모델만 있습니다. 자료: <a href="${esc(B.source.record_url)}" rel="noopener noreferrer">Epoch AI Benchmarking Hub</a>, ${esc(B.source.retrieved_at.slice(0, 10))}에 받은 원본.`;
  const cell = (s) => s ? `${(s.value * 100).toFixed(1)}%` : "–";
  $("board").innerHTML = `<thead><tr><th>#</th><th>모델</th><th>ECI</th>${cols.map((c) => `<th>${esc(c.name)}</th>`).join("")}<th>METR 시간 지평</th></tr></thead><tbody>` +
    B.models.map((m) => `<tr><td class="num">${m.rank}</td><td>${esc(m.model)}<small>${esc(m.organization)} · ${esc(m.released)}</small></td><td class="num">${m.eci.toFixed(1)}</td>${cols.map((c) => `<td class="num">${cell(m.scores[c.key])}</td>`).join("")}<td class="num">${m.metr_horizon_minutes ? esc(fmtVal(m.metr_horizon_minutes, "minutes")) : "–"}</td></tr>`).join("") + "</tbody>";
  $("board-note").textContent = `${B.note} 측정 주체: ${cols.map((c) => `${c.name} ${c.measured_by}`).join(", ")}.`;
  $("board-section").hidden = false;
}

function renderOld(f, isComposite) {
  $("models-h").textContent = isComposite ? "비교용: 한 달짜리 과제 하나만 볼 때 (agi-op-v1)" : "모델별 상태";
  $("caveats-h").textContent = isComposite ? "비교용 정의가 기대고 있는 가정" : "이 추정이 기대고 있는 가정";
  $("composite-h").textContent = isComposite ? "네 가지 기준과 현재 위치" : "논문 기준으로 보면 (보조 지표)";
}

function renderCompositeTrust(C) {
  if (!C || !C.components) return;
  const proj = C.components.filter((c) => c.status === "projected");
  $("trust").innerHTML = `<p class="trust">항목마다 과거 데이터의 앞쪽 70%로 같은 계산을 하고 나머지 30%를 예측해 보았습니다. 80% 구간 안에 실제 값이 들어간 비율입니다.</p><ul class="models">` +
    proj.map((c) => {
      const v = c.backtest_coverage_80;
      const verdict = v === null || v === undefined ? "데이터가 적어 시험하지 못했습니다."
        : (v < 0.5 ? "과거에도 맞지 않았습니다. 이 항목의 구간은 실제 불확실성보다 좁다고 보셔야 합니다." : (v > 0.95 ? "구간이 필요 이상으로 넓을 수 있습니다." : "과거 오차와 대체로 맞았습니다."));
      return `<li><b>${esc(c.label)}</b>, ${v === null || v === undefined ? "–" : pct(v)}<span>${esc(verdict)}</span></li>`;
    }).join("") + "</ul>";
  $("trust-section").hidden = false;
  const rows = C.components.flatMap((c) => Object.entries(c.sensitivity_p50 || {}).map(([thr, d]) =>
    `<tr><td>${esc(c.label)}: ${esc(fmtVal(Number(thr), c.unit))}${Number(thr) === Number(c.threshold) ? " (현재 기준)" : ""}</td><td class="num">${esc(korDate(d) || "2100년 이후")}</td></tr>`));
  if (rows.length) {
    $("sens").innerHTML = `<thead><tr><th>항목별 목표</th><th>그 항목이 넘는 시점(중앙값)</th></tr></thead><tbody>${rows.join("")}</tbody>`;
    $("sens-section").hidden = false;
  }
}

function describeThreshold(id, thr) {
  if (id === "time_horizon") {
    const hours = Number(thr) / 60;
    return `사람이 약 ${Math.round(hours).toLocaleString("ko-KR")}시간 걸리는 과제`;
  }
  return String(thr);
}

// 웹 서버에서는 최신 forecast.json을 읽고, 파일로 열었을 때는 forecast.js의 같은 내용을 쓴다
const loadForecast = () => fetch("forecast.json", {cache: "no-store"})
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .catch((err) => { if (window.FORECAST) return window.FORECAST; throw err; });

loadForecast().then((f) => {
  const gen = new Date(f.generated_at);
  $("stamp").textContent = `${gen.getUTCFullYear()}년 ${gen.getUTCMonth() + 1}월 ${gen.getUTCDate()}일 계산`;
  const H = f.headline || {definition_id: f.definition_id, status: f.status, summary: f.ensemble, histogram: f.ensemble && f.ensemble.histogram, lower_bound: false};
  const isComposite = H.definition_id === (f.composite && f.composite.definition_id);
  $("definition").textContent = isComposite ? f.composite.statement : f.definition_statement;
  renderOld(f, isComposite);
  renderComposite(f.composite);
  renderBoard(f.leaderboard);
  $("caveats").innerHTML = f.caveats.map((c) => `<li>${esc(c)}</li>`).join("");
  $("sources").innerHTML = f.sources.length
    ? f.sources.map((s) => `<li><a href="${esc(s.url)}" rel="noopener noreferrer">${esc(s.url.replace(/^https:\/\//, ""))}</a><br><span class="muted">${esc(s.retrieved_at.slice(0, 10))}에 받은 원본, 스냅샷 해시 ${esc(s.sha256.slice(0, 12))}</span></li>`).join("")
    : "<li>아직 검증을 마친 데이터 출처가 없습니다.</li>";
  const attrs = f.attributions || [];
  if (attrs.length) {
    $("attribution").innerHTML = "데이터: " + attrs.map((a) =>
      `<a href="${esc(a.url)}" rel="noopener noreferrer">${esc(a.publisher)}</a>${a.title ? ` (${esc(a.title)})` : ""}, <a href="${esc(a.license_url)}" rel="noopener noreferrer license">${esc(a.license)}</a>`
    ).join("; ") + ". 원 데이터에서 공개일과 측정값을 추출해 추세 계산에 썼고, 값을 바꾸지는 않았습니다. 이 페이지의 추정과 해석은 데이터 제공 기관의 견해가 아니며, 그 기관들이 이 결과를 검토하거나 보증하지 않았습니다.";
  }
  $("footer").textContent = `${attrs.length ? "데이터: " + attrs.map((a) => `${a.publisher} (${a.license})`).join(", ") + ". " : ""}마지막 계산 ${f.generated_at.slice(0, 16).replace("T", " ")} UTC. 관측값 ${f.n_observations.toLocaleString("ko-KR")}개, 정의 버전 ${H.definition_id}${isComposite ? ` (비교용 ${f.definition_id})` : ""}. 지난 계산 기록은 저장소의 data/history 폴더에 모두 남아 있습니다.`;

  const models = Object.entries(f.models);
  $("models").innerHTML = models.map(([id, m]) => {
    const note = m.status === "ok"
      ? `중앙값 ${korDate(m.summary?.p50_date) || "2100년 이후"}. 관측 ${m.n_obs}개, 성능이 두 배가 되는 데 약 ${m.doubling_months ?? "?"}개월.`
      : (m.reason || "");
    return `<li><b>${esc(NAMES[id] || id)}</b>, ${esc(STATUS[m.status] || m.status)}<span>${esc(note)}</span></li>`;
  }).join("");

  const okModels = models.filter(([, m]) => m.status === "ok");
  if (isComposite) renderCompositeTrust(f.composite);
  else if (okModels.length) {
    const rows = okModels.flatMap(([id, m]) => Object.entries(m.sensitivity_p50 || {}).map(([thr, d]) =>
      `<tr><td>${esc(describeThreshold(id, thr))}${Number(thr) === Number(m.threshold) ? " (현재 기준)" : ""}</td><td class="num">${esc(korDate(d) || "2100년 이후")}</td></tr>`));
    if (rows.length) {
      $("sens").innerHTML = `<thead><tr><th>목표</th><th>중앙값</th></tr></thead><tbody>${rows.join("")}</tbody>`;
      $("sens-section").hidden = false;
    }
    $("trust").innerHTML = okModels.map(([id, m]) => {
      const c = m.backtest_coverage_80;
      if (c === null || c === undefined) return `<p class="trust">${esc(NAMES[id] || id)}: 데이터가 적어 과거 예측력을 아직 시험하지 못했습니다.</p>`;
      const verdict = c < 0.5
        ? "같은 방법이 과거에도 맞지 않았다는 뜻입니다. 위의 80% 구간은 실제 불확실성보다 좁게 그려져 있다고 보셔야 합니다."
        : (c > 0.95 ? "구간이 필요 이상으로 넓을 수 있습니다." : "구간의 폭이 과거 오차와 대체로 맞았습니다.");
      return `<p class="trust">과거 데이터의 앞쪽 70%로 같은 계산을 하고 나머지 30%를 예측해 보았습니다. 80% 구간 안에 실제 값이 들어간 비율은 <strong>${pct(c)}</strong>였습니다. ${verdict}</p>`;
    }).join("");
    $("trust-section").hidden = false;
  }

  renderLabor(f.labor);
  const e = H.summary ? Object.assign({}, H.summary, {histogram: H.histogram}) : null;
  if (H.status !== "ok" || !e) {
    $("statement").textContent = `검증된 데이터가 아직 부족해서 날짜를 계산하지 않았습니다. ${H.reason || ""}`;
    return;
  }
  $("figure").hidden = false;
  $("figure").hidden = !drawChart(e);
  let resizeTimer;
  window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => drawChart(e), 150); });
  $("facts").innerHTML =
    `<dt>80% 구간</dt><dd>${esc(korDate(e.p10_date) || "계산 안 됨")}부터 ${esc(korDate(e.p90_date) || "2100년 이후")}까지</dd>` +
    `<dt>2100년까지 도달할 확률</dt><dd>${pct(e.p_by_horizon)}</dd>` +
    (isComposite && f.ensemble ? `<dt>한 달짜리 과제 기준만 보면</dt><dd>${esc(korDate(f.ensemble.p50_date) || "2100년 이후")}</dd>` : "");
  if (e.p50 === null) {
    $("statement").textContent = `지금의 추세로는 ${f.horizon_year}년까지 도달할 확률이 절반에 못 미칩니다.`;
    return;
  }
  $("statement").innerHTML = isComposite
    ? `AGI 정의 논문들이 내건 네 가지 기준을 공개 AI가 모두 넘는 시점은, 지금 추세가 이어진다면 ${esc(korDate(e.p50_date))}까지일 확률이 절반입니다. 장기 기억은 아직 잴 방법이 없어 빠져 있으므로 이 날짜는 가장 이른 경우에 가깝습니다.`
    : `공개된 AI 성능 추세가 지금처럼 이어진다면, ${esc(korDate(e.p50_date))}까지 도달할 확률이 절반입니다.`;
  const target = yearToMs(e.p50);
  tick(target);
  // 다음 정각 초에 맞춰 시작해 화면의 초가 컴퓨터 시계와 같이 넘어가게 한다
  setTimeout(() => { tick(target); setInterval(() => tick(target), 1000); }, 1000 - (Date.now() % 1000));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(target); });
}).catch(() => {
  $("statement").textContent = "계산 결과 파일을 읽지 못했습니다. index.html과 같은 폴더에 forecast.json 또는 forecast.js가 있는지 확인해 주세요.";
});
