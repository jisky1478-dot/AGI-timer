# AGI 도달 시점 추정 (AGI Timeline Clock)

공개된 AI 성능 데이터의 추세가 지금처럼 이어진다고 가정했을 때, 미리 정한 기준에 도달하는 시점의 **확률 분포**를 매일 다시 계산해 보여 주는 개인 연구 프로젝트입니다.

- 사이트: https://jisky1478-dot.github.io/AGI-timer/
- 데스크톱 위젯: [`widget/README.md`](widget/README.md)

## 면책 (꼭 읽어 주세요)

- 이 결과는 **추세를 연장한 통계적 추정**일 뿐 예언이나 사실이 아닙니다. 하나의 날짜가 아니라 중앙값(p50), 80% 구간(p10–p90), 2100년까지의 도달 확률을 함께 봐야 합니다.
- 과거 데이터를 70/30으로 나눈 백테스트에서 80% 구간의 실제 적중률이 낮게 나왔습니다. 사이트의 "이 숫자를 얼마나 믿을 수 있나" 항목을 함께 확인해 주세요.
- 투자, 고용, 정책 등 어떤 결정의 근거로도 쓰지 마세요. 이 저장소는 조언을 제공하지 않습니다.
- 이 프로젝트는 METR, Epoch AI, OpenAI, 미국 노동통계국(BLS)과 **아무 관계가 없으며 그 기관들의 승인이나 검토를 받지 않았습니다.** 각 기관의 데이터를 공개 라이선스에 따라 인용할 뿐입니다.

## 정의

- **대표(맨 위 카운트다운)** `agi-composite-v1` (`config/agi_composite.json`, 2026-12-10부터): AGI 정의 논문 다섯 편의 기준을 옮긴 네 측정치(METR TH1.1+TH2 시간 지평 ≥ 167시간, ARC-AGI-2 ≥ 85%, SimpleQA Verified ≥ 95%, Remote Labor Index ≥ 50%)가 모두 넘는 시점. 장기 기억 저장이 측정되지 않아 하한이다.
- 비교용 `agi-op-v1` (`config/definition.json`): METR TH1.1 시간 지평(50% 성공 기준 과제 길이)이 기준값에 도달하는 시점. 2026-12-09까지의 대표 정의.
- `labor-cost-v1` (`config/labor.json`): GDPval 비용 모형(arXiv 2510.04374, 부록 A.2.1)에 따른 AI·인간 노동 비용 교차 시점.

정의를 바꾸면 결과의 의미가 바뀌므로 `definition_id`를 새로 붙이고 이전 기록은 지우지 않습니다.

## 데이터와 라이선스

| 데이터 | 출처 | 라이선스 |
|---|---|---|
| 시간 지평 (Time Horizons, TH1.1 / TH1.1+TH2) | METR, https://metr.org/ | CC BY 4.0 |
| 학습 연산량, GDPval, ARC-AGI-2, SimpleQA Verified, Remote Labor Index, ECI | Epoch AI, https://epoch.ai/ | CC BY 4.0 |
| 비용 모형 상수 | Patwardhan et al., "GDPval", arXiv:2510.04374 | 논문 인용 |
| 임금 지수 (OEWS) | U.S. Bureau of Labor Statistics | 미국 연방 공공 데이터 |
| 글꼴 IBM Plex Sans KR | IBM, `docs/fonts/ibm-plex-sans-kr/` | SIL OFL 1.1 |

`data/observations.csv`와 git 기록에 남아 있는 원본 스냅샷은 위 데이터에서 파생된 것이며, 재사용할 때도 원 출처의 라이선스와 출처 표기 의무를 따라야 합니다. 출처 표기 문구는 사이트 하단과 `config/sources.json`의 `attribution` 항목에 있습니다.

코드 라이선스: [MIT](LICENSE). 코드(`agi_clock/`, `docs/`의 HTML·CSS·JS, `widget/`, `tests/`)에만 적용됩니다. 위 표의 데이터와 그 파생물(`data/`, `docs/forecast.json`, `docs/forecast.js`)은 MIT가 아니라 각 원 출처의 라이선스를 따르고, 글꼴(`docs/fonts/`)은 SIL Open Font License를 따릅니다.

## 실행

```bash
pip install -r requirements.txt
```

```bash
python -m pytest -q
```

```bash
python -m agi_clock.pipeline
```

결과는 `docs/forecast.json`, `docs/forecast.js`, `data/history/`에 저장됩니다. GitHub Actions(`.github/workflows/daily.yml`)가 매일 06:17 KST에 같은 과정을 실행합니다.

## 원칙

- 모든 관측값에는 `source_url`, `retrieved_at`, 원본 SHA-256이 붙습니다. 이 셋이 없는 값은 받지 않습니다.
- 빠진 값은 채우지 않습니다(보간 없음).
- `data/history/`의 과거 결과는 지우거나 덮어쓰지 않습니다.

## 보안 문제 신고

보안 문제를 발견하면 공개 이슈 대신 이 저장소의 **Security → Report a vulnerability**(비공개 신고)를 이용해 주세요.
