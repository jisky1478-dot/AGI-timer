window.FORECAST = {
  "generated_at": "2027-01-01T01:54:13.316444+00:00",
  "status": "ok",
  "definition_id": "agi-op-v1",
  "definition_statement": "이 시스템에서 'AGI 도달'은 다음 운영적 정의로 측정한다: 공개된 최상위 AI 시스템이, 숙련된 인간 전문가가 약 1개월(167 작업시간)에 걸쳐 수행하는 소프트웨어·연구 과제를 50% 성공률로 자율 완료하는 시점. 이는 AGI의 여러 정의 중 하나의 대리지표이며, 정의 자체가 학계에서 논쟁 중이다.",
  "caveats": [
    "추세 외삽은 과거 추세가 지속된다는 가정에 의존한다. 이 가정은 검증된 법칙이 아니라 가설이다.",
    "벤치마크·과제 기반 지표는 일반지능 그 자체가 아니다(대리지표 문제, Goodhart의 법칙).",
    "카운트다운 목표 시점은 확률분포의 중앙값이며 예언이 아니다.",
    "공개된 모델만 반영되며 비공개 내부 모델의 성능은 측정할 수 없다.",
    "외부 예측(예측 플랫폼, 전문가 설문)은 이 모델에 섞지 않는다.",
    "METR는 2026-11-20 보고서에서 TH1.1 과제 모음이 포화되었다고 밝혔고(시간 지평 페이지: '16시간 넘는 측정값은 신뢰하기 어렵다'), 2026-04-07 이후 공개된 모델은 이 자료에 없다. 167시간 기준은 이 과제 모음의 신뢰 범위 밖이므로, 이 정의의 날짜는 2026년 4월까지의 추세를 연장한 값이다. 같은 기관의 TH1.1+TH2 결합 자료로 계산한 값은 아래 '논문 기준으로 보면' 지표에 있다."
  ],
  "horizon_year": 2100,
  "n_observations": 1382,
  "models": {
    "time_horizon": {
      "status": "ok",
      "n_obs": 26,
      "threshold": 10020,
      "threshold_rationale": "167시간 x 60분. '1개월 근무시간' 기준의 제안값이며 근거 문헌으로 재검토하고 민감도 분석으로 보완한다.",
      "summary": {
        "p10": 2028.01,
        "p50": 2028.694,
        "p90": 2029.173,
        "p_by_horizon": 1.0,
        "n_samples": 4000,
        "p10_date": "2028-01-05",
        "p50_date": "2028-09-10",
        "p90_date": "2029-03-05"
      },
      "sensitivity_p50": {
        "2505": "2027-09-12",
        "10020": "2028-09-10",
        "40080": "2029-09-10"
      },
      "backtest_coverage_80": 0.0,
      "doubling_months": 6.0
    },
    "benchmark_saturation": {
      "status": "disabled",
      "reason": "포화되지 않았고 오염 위험이 낮으며 인간 전문가 기준선이 공개된 벤치마크를 수집가·분석가가 선정하고 검증한 뒤 활성화한다."
    },
    "training_compute": {
      "status": "disabled",
      "reason": "임계 연산량에 대한 근거 있는 분포를 수학자가 문헌 검토로 정하기 전까지 비활성."
    }
  },
  "weights": {
    "time_horizon": 0.05
  },
  "ensemble": {
    "p10": 2028.018,
    "p50": 2028.693,
    "p90": 2029.165,
    "p_by_horizon": 1.0,
    "n_samples": 20000,
    "p10_date": "2028-01-08",
    "p50_date": "2028-09-10",
    "p90_date": "2029-03-02",
    "histogram": {
      "bin_start": 2027.0,
      "bin_width": 0.25,
      "counts": [
        50,
        247,
        634,
        959,
        1344,
        3139,
        4994,
        4728,
        2516,
        984,
        291,
        93,
        17,
        0,
        4
      ],
      "n_beyond_horizon": 0,
      "n_samples": 20000
    }
  },
  "change_vs_previous": {
    "p50_shift_days": 0.0,
    "previous_generated_at": "2026-12-31T01:41:50.877817+00:00"
  },
  "sources": [
    {
      "url": "https://epoch.ai/benchmarks/arc-agi-2",
      "sha256": "0cb191a5006fbf55ea3b7ad41f6e019d75e258f698fa0ce42c6f0de16b03b924",
      "retrieved_at": "2026-12-19T00:26:59.742928+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/arc-agi-2",
      "sha256": "1e446479b0c63220b77eaa9c3d2a4403ded2e2d893912472543ae8e3555066a3",
      "retrieved_at": "2026-12-24T01:25:23.603462+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/arc-agi-2",
      "sha256": "20a5f5d5266cfa21b86dab9c80cdf61d1e28b4c31219ca3793ba03f8d6cc94ff",
      "retrieved_at": "2026-12-10T14:13:06.329851+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/arc-agi-2",
      "sha256": "5914a518ed14d10dd500dabca1c59a6bdef85f487fc76e369e47edbec37c148d",
      "retrieved_at": "2026-12-29T03:41:15.896951+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/arc-agi-2",
      "sha256": "b722bbc274b901f8fd3c30b48eaa36b92c4caa18704b86710ccdbff17684326f",
      "retrieved_at": "2026-12-23T01:21:05.450391+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/arc-agi-2",
      "sha256": "f41cc69e1da35d07ac1a4caf85a299d31e0c4f60f9e4e51b308fa858fb15713e",
      "retrieved_at": "2026-12-18T00:30:32.840813+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/eci",
      "sha256": "0cb191a5006fbf55ea3b7ad41f6e019d75e258f698fa0ce42c6f0de16b03b924",
      "retrieved_at": "2026-12-19T00:27:00.034212+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/eci",
      "sha256": "1e446479b0c63220b77eaa9c3d2a4403ded2e2d893912472543ae8e3555066a3",
      "retrieved_at": "2026-12-24T01:25:23.896495+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/eci",
      "sha256": "20a5f5d5266cfa21b86dab9c80cdf61d1e28b4c31219ca3793ba03f8d6cc94ff",
      "retrieved_at": "2026-12-10T14:13:35.775175+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/eci",
      "sha256": "3e67ff9f02b7e9b92c0fda477ac94536773c70ba2a52fcaf5bf366bfadefd744",
      "retrieved_at": "2026-12-12T11:02:25.379627+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/eci",
      "sha256": "4f00693fb3145966fc2c93d21a153960e289bd54a55f7642142ee8cd9813f43a",
      "retrieved_at": "2026-12-30T01:51:31.747965+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/eci",
      "sha256": "5f5c04c9258585351013a8dff4329da8dff107063524aff06ec6d6f7aa1111fc",
      "retrieved_at": "2026-12-16T09:29:50.353032+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/eci",
      "sha256": "72cbe1d35659580d47211f045d4f70e1ac62c5d0c47a5ebcd8c69d3da4d3ab91",
      "retrieved_at": "2026-12-17T01:46:29.060181+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/eci",
      "sha256": "72e40e147801f1d923cf6aeec9c1eb01ea48b7d3b99dc9c792df0871a302f719",
      "retrieved_at": "2026-12-22T02:39:52.367067+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/gdpval",
      "sha256": "cedf095bae6543363e46504b7dc56e519128e9936eb20989cc19b0084d9066bb",
      "retrieved_at": "2026-12-10T08:30:01.161121+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/remote-labor-index",
      "sha256": "20a5f5d5266cfa21b86dab9c80cdf61d1e28b4c31219ca3793ba03f8d6cc94ff",
      "retrieved_at": "2026-12-10T14:13:07.085201+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/remote-labor-index",
      "sha256": "f41cc69e1da35d07ac1a4caf85a299d31e0c4f60f9e4e51b308fa858fb15713e",
      "retrieved_at": "2026-12-18T00:30:33.070479+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/simpleqa-verified",
      "sha256": "0cb191a5006fbf55ea3b7ad41f6e019d75e258f698fa0ce42c6f0de16b03b924",
      "retrieved_at": "2026-12-19T00:26:59.833839+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/simpleqa-verified",
      "sha256": "20a5f5d5266cfa21b86dab9c80cdf61d1e28b4c31219ca3793ba03f8d6cc94ff",
      "retrieved_at": "2026-12-10T14:13:06.802713+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/simpleqa-verified",
      "sha256": "3e67ff9f02b7e9b92c0fda477ac94536773c70ba2a52fcaf5bf366bfadefd744",
      "retrieved_at": "2026-12-12T11:02:25.180992+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/simpleqa-verified",
      "sha256": "4f00693fb3145966fc2c93d21a153960e289bd54a55f7642142ee8cd9813f43a",
      "retrieved_at": "2026-12-30T01:51:31.453883+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/simpleqa-verified",
      "sha256": "72cbe1d35659580d47211f045d4f70e1ac62c5d0c47a5ebcd8c69d3da4d3ab91",
      "retrieved_at": "2026-12-17T01:46:28.657699+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/simpleqa-verified",
      "sha256": "72e40e147801f1d923cf6aeec9c1eb01ea48b7d3b99dc9c792df0871a302f719",
      "retrieved_at": "2026-12-22T02:39:52.156909+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/simpleqa-verified",
      "sha256": "b722bbc274b901f8fd3c30b48eaa36b92c4caa18704b86710ccdbff17684326f",
      "retrieved_at": "2026-12-23T01:21:05.613328+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/simpleqa-verified",
      "sha256": "bd6474487a88ad5feee8eab035fe6b31701893d9c4da14e68711678b553b7af0",
      "retrieved_at": "2026-12-21T00:23:01.974343+00:00"
    },
    {
      "url": "https://epoch.ai/benchmarks/simpleqa-verified",
      "sha256": "ee01a2485e5aaa29aee5a79a5a58a81b7a856d54061fda721a58867f9c5b4c17",
      "retrieved_at": "2026-12-15T15:24:38.000609+00:00"
    },
    {
      "url": "https://epoch.ai/data/ai-models",
      "sha256": "31a51ee38e84995213a164554edc3bcd0dbbbc647e7c7a3d2d13a6c169895e20",
      "retrieved_at": "2027-01-01T01:54:13.660332+00:00"
    },
    {
      "url": "https://epoch.ai/data/ai-models",
      "sha256": "5e0ae390ff3dd5b13fdc623535d5f0ce35cb1449a8bb3906ad9baa6358eb3eda",
      "retrieved_at": "2026-12-10T07:44:53.072806+00:00"
    },
    {
      "url": "https://epoch.ai/data/ai-models",
      "sha256": "b8a8b14d83474d072973262693948c76dc24f7396277fbc62be4b03737459fbe",
      "retrieved_at": "2026-12-18T00:30:32.069402+00:00"
    },
    {
      "url": "https://metr.org/blog/2026-11-20-q4-2026-capability-update/",
      "sha256": "5459fa3b2c1e2e07f850458545f5b749f3bd3dd2353958e32c284c89ce628173",
      "retrieved_at": "2026-12-10T14:13:33.919428+00:00"
    },
    {
      "url": "https://metr.org/time-horizons/",
      "sha256": "aae31902b0519a4da73e16643915e5e8aca13cd3315c3aac893ce3d6dfe92ad9",
      "retrieved_at": "2026-12-10T07:44:52.642056+00:00"
    }
  ],
  "collection_report": [
    {
      "source": "metr_time_horizons",
      "status": "ok",
      "rows": 26,
      "skipped_rows": 0,
      "sha256": "aae31902b0519a4da73e16643915e5e8aca13cd3315c3aac893ce3d6dfe92ad9"
    },
    {
      "source": "epoch_notable_models_compute",
      "status": "ok",
      "rows": 551,
      "skipped_rows": 569,
      "sha256": "31a51ee38e84995213a164554edc3bcd0dbbbc647e7c7a3d2d13a6c169895e20"
    },
    {
      "source": "epoch_gdpval_win",
      "status": "ok",
      "rows": 11,
      "skipped_rows": 0,
      "sha256": "ab647c9e761b2239c62dda466fb8965714b00bd4d147d4192589013362364ab5"
    },
    {
      "source": "epoch_gdpval_win_tie",
      "status": "ok",
      "rows": 11,
      "skipped_rows": 0,
      "sha256": "ab647c9e761b2239c62dda466fb8965714b00bd4d147d4192589013362364ab5"
    },
    {
      "source": "metr_th_combined_q4_2026",
      "status": "ok",
      "rows": 15,
      "skipped_rows": 0,
      "sha256": "5459fa3b2c1e2e07f850458545f5b749f3bd3dd2353958e32c284c89ce628173"
    },
    {
      "source": "epoch_arc_agi_2",
      "status": "ok",
      "rows": 335,
      "skipped_rows": 0,
      "sha256": "ab647c9e761b2239c62dda466fb8965714b00bd4d147d4192589013362364ab5"
    },
    {
      "source": "epoch_simpleqa_verified",
      "status": "ok",
      "rows": 128,
      "skipped_rows": 0,
      "sha256": "ab647c9e761b2239c62dda466fb8965714b00bd4d147d4192589013362364ab5"
    },
    {
      "source": "epoch_remote_labor_index",
      "status": "ok",
      "rows": 22,
      "skipped_rows": 0,
      "sha256": "ab647c9e761b2239c62dda466fb8965714b00bd4d147d4192589013362364ab5"
    },
    {
      "source": "epoch_capabilities_index",
      "status": "ok",
      "rows": 292,
      "skipped_rows": 0,
      "sha256": "ab647c9e761b2239c62dda466fb8965714b00bd4d147d4192589013362364ab5"
    },
    {
      "merged_new": 1,
      "conflicts": 292
    }
  ],
  "attributions": [
    {
      "publisher": "METR",
      "title": "Task-Completion Time Horizons of Frontier AI Models",
      "url": "https://metr.org/time-horizons/",
      "license": "CC BY 4.0",
      "license_url": "https://creativecommons.org/licenses/by/4.0/"
    },
    {
      "publisher": "Epoch AI",
      "title": "Data on AI models",
      "url": "https://epoch.ai/data/ai-models",
      "license": "CC BY 4.0",
      "license_url": "https://creativecommons.org/licenses/by/4.0/"
    },
    {
      "publisher": "Epoch AI",
      "title": "Capabilities & benchmarking (GDPval)",
      "url": "https://epoch.ai/benchmarks/gdpval",
      "license": "CC BY 4.0",
      "license_url": "https://creativecommons.org/licenses/by/4.0/"
    },
    {
      "publisher": "METR",
      "title": "AI R&D-relevant model capabilities are improving rapidly and are getting harder to measure (2026-11-20), Figure 10",
      "url": "https://metr.org/blog/2026-11-20-q4-2026-capability-update/",
      "license": "CC BY 4.0",
      "license_url": "https://creativecommons.org/licenses/by/4.0/"
    },
    {
      "publisher": "Epoch AI",
      "title": "Capabilities & benchmarking (ARC-AGI-2)",
      "url": "https://epoch.ai/benchmarks/arc-agi-2",
      "license": "CC BY 4.0",
      "license_url": "https://creativecommons.org/licenses/by/4.0/"
    },
    {
      "publisher": "Epoch AI",
      "title": "Capabilities & benchmarking (SimpleQA Verified)",
      "url": "https://epoch.ai/benchmarks/simpleqa-verified",
      "license": "CC BY 4.0",
      "license_url": "https://creativecommons.org/licenses/by/4.0/"
    },
    {
      "publisher": "Epoch AI",
      "title": "Capabilities & benchmarking (Remote Labor Index)",
      "url": "https://epoch.ai/benchmarks/remote-labor-index",
      "license": "CC BY 4.0",
      "license_url": "https://creativecommons.org/licenses/by/4.0/"
    },
    {
      "publisher": "Epoch AI",
      "title": "Epoch Capabilities Index",
      "url": "https://epoch.ai/benchmarks/eci",
      "license": "CC BY 4.0",
      "license_url": "https://creativecommons.org/licenses/by/4.0/"
    }
  ],
  "labor": {
    "definition_id": "labor-cost-v1",
    "statement": "비용 교차는 GDPval 논문(arXiv 2510.04374)의 비용 모델로 계산한다. 전문가가 과제를 혼자 하는 비용 H_C와, 전문가가 AI 결과물을 한 번 검토하고 부족하면 직접 하는 방식의 기대 비용 M_C + R_C + (1 − w)·H_C를 비교한다. w는 AI 결과물이 전문가 결과물보다 낫다고 판정되는 비율(승률)이다. 두 비용이 같아지는 손익분기 승률 w* = (M_C + R_C) / H_C를 넘으면 'AI 보조가 더 싸진 시점'으로 본다. 'AI 단독 대체' 시점은 승률이 50%에 닿는 시점으로 본다. 이때 AI 실행 비용은 전문가 비용의 수백분의 일이라 비용이 아니라 품질이 조건이 된다.",
    "caveats": [
      "비용 상수(H_C, R_C, M_C)는 2025년 논문 한 편의 220개 과제 평균이며, 그 논문은 AI 기업(OpenAI)이 직접 작성했다.",
      "승률 시계열은 Epoch AI가 공개 GDPval 리더보드에서 옮긴 값이고, 논문 표 2의 승률과 측정 조건이 다르다. 손익분기 승률은 논문 조건에서 계산한 값이다.",
      "GDPval 과제는 지시가 명확한 한 번짜리 디지털 과제다. 맥락을 스스로 찾거나 여러 번 주고받는 실제 업무는 포함되지 않는다.",
      "치명적 실수의 비용, 사람 결과물의 검토 비용, 사람 결과물도 틀릴 가능성은 계산에 들어가지 않는다(논문이 밝힌 한계).",
      "임금은 미국 기준이다. 다른 나라 노동시장에서는 손익분기점이 다르다."
    ],
    "constants": {
      "H_C": 361.0,
      "R_C": 86.0,
      "M_C": 0.76,
      "H_T_minutes": 404,
      "R_T_minutes": 109,
      "source_url": "https://arxiv.org/abs/2510.04374"
    },
    "breakeven_win_rate": 0.2403,
    "replacement_threshold": 0.5,
    "n_obs": 11,
    "status": "ok",
    "frontier": [
      {
        "date": "2024-11-20",
        "value": 0.099
      },
      {
        "date": "2025-04-16",
        "value": 0.308
      },
      {
        "date": "2025-08-05",
        "value": 0.436
      },
      {
        "date": "2025-11-24",
        "value": 0.455
      },
      {
        "date": "2025-12-11",
        "value": 0.497
      }
    ],
    "latest_frontier": {
      "date": "2025-12-11",
      "value": 0.497
    },
    "latest_cost_ratio": 1.345,
    "last_observation_date": "2025-12-11",
    "data_age_days": 386,
    "assist_crossing": {
      "status": "reached",
      "p10": 2025.287,
      "p10_date": "2025-04-16",
      "p50": 2025.287,
      "p50_date": "2025-04-16",
      "p90": 2025.287,
      "p90_date": "2025-04-16",
      "p_by_horizon": 1.0
    },
    "replacement_crossing": {
      "status": "projected",
      "p10": 2025.942,
      "p10_date": "2025-12-11",
      "p50": 2025.942,
      "p50_date": "2025-12-11",
      "p90": 2026.008,
      "p90_date": "2026-01-04",
      "p_by_horizon": 0.9995
    },
    "replacement_past_but_unobserved": true,
    "sensitivity": [
      {
        "label": "논문 기준값",
        "breakeven_win_rate": 0.2403,
        "assist_date": "2025-04-16",
        "assist_status": "reached"
      },
      {
        "label": "AI 실행 비용 10배 (긴 에이전트 작업)",
        "breakeven_win_rate": 0.2593,
        "assist_date": "2025-04-16",
        "assist_status": "reached"
      },
      {
        "label": "검토 비용 절반",
        "breakeven_win_rate": 0.1212,
        "assist_date": "2025-04-16",
        "assist_status": "reached"
      },
      {
        "label": "검토 비용 두 배",
        "breakeven_win_rate": 0.4786,
        "assist_date": "2025-12-11",
        "assist_status": "reached"
      },
      {
        "label": "임금 3.0% 상승 반영 (BLS OEWS May 2025, 전체 직업 중위 시급)",
        "breakeven_win_rate": 0.2403,
        "assist_date": "2025-04-16",
        "assist_status": "reached"
      }
    ],
    "replacement_crossing_win_tie": {
      "status": "reached",
      "p10": 2025.742,
      "p10_date": "2025-09-29",
      "p50": 2025.742,
      "p50_date": "2025-09-29",
      "p90": 2025.742,
      "p90_date": "2025-09-29",
      "p_by_horizon": 1.0
    }
  },
  "composite": {
    "definition_id": "agi-composite-v1",
    "status_note": "대표 정의. 2026-12-10 저장소 주인 승인으로 화면 맨 위 카운트다운이 agi-op-v1에서 이 정의로 바뀌었다. agi-op-v1은 비교용으로 계속 계산한다.",
    "statement": "다음 네 가지 공개 측정치가 모두 기준을 넘는 첫 시점. (1) 소프트웨어·연구 과제에서 사람 전문가가 한 달(167시간) 걸리는 일을 50% 확률로 해냄, (2) 처음 보는 추상 추론 퍼즐(ARC-AGI-2)을 85% 이상 풂, (3) 도구 없이 사실 질문(SimpleQA Verified)에 95% 이상 맞힘(=틀린 답 5% 미만), (4) 실제 프리랜서 의뢰 프로젝트(Remote Labor Index)의 절반 이상을 사람 전문가 수준으로 납품함. 장기 기억 저장 능력은 공개 시계열이 없어 빠져 있으므로, 이 날짜는 'AGI 도달 시점'이 아니라 '이보다 먼저일 수는 없는 시점(하한)'으로 읽어야 한다 [Inference].",
    "aggregation": "모든 구성요소가 기준을 넘어야 하므로(가장 약한 고리), 부트스트랩 표본마다 구성요소별 도달 연도의 최댓값을 취한다. 구성요소 사이의 오차는 서로 독립이라고 가정한다.",
    "caveats": [
      "네 시험 모두 사람 기준선이나 '통과'의 의미가 논문마다 다르며, 여기서 고른 기준값은 이 프로젝트의 해석이다 [Inference].",
      "장기 기억 저장이 빠져 있어 이 날짜는 하한이다. 그 능력이 늦게 오면 실제 AGI 시점은 더 늦다.",
      "각 구성요소의 오차를 독립으로 놓고 최댓값을 취했다. 실제로는 서로 상관이 있어 구간이 달라질 수 있다.",
      "부트스트랩 구간은 '추세가 그대로 이어진다면'의 불확실성만 담는다. 추세가 꺾이거나 가속하는 경우는 담지 않는다.",
      "벤치마크 점수의 일부는 개발사·리더보드가 보고한 값이다. 출처별로 독립 측정(METR, Epoch 직접 실행)과 외부 보고(ARC Prize, CAIS/Scale)를 표에 구분해 둔다."
    ],
    "unmeasured": [
      {
        "id": "long_term_memory_storage",
        "label": "장기 기억 저장 (경험에서 배우고 기억하기)",
        "reason": "Hendrycks et al.(2025)는 10개 영역 중 장기 기억 저장(MS)에서 GPT-4·GPT-5 모두 0%로 평가했고, Morris et al.(2025)도 새로운 기술을 배우는 능력(메타인지·학습)을 일반성의 핵심으로 본다. 2026-12-10 기준 이 능력을 같은 방법으로 반복 측정한 공개 시계열을 찾지 못했다. Epoch의 CL-bench는 '문맥 안에서 배우기'를 재므로 대용으로 쓰지 않았다."
      }
    ],
    "lower_bound": true,
    "components": [
      {
        "id": "long_tasks",
        "label": "긴 과제 수행 (METR TH1.1+TH2)",
        "threshold": 10020,
        "unit": "minutes",
        "transform": "log",
        "rationale": "Kwa et al.(2025) 5절: '한 달 시간 지평 = 167시간'을 '사람이 한 달 걸리는 프로젝트를 상당수 자동화할 수 있는' 수준으로 제시. 민감도: 1주(2,505분), 기준×2.9(29,058분; METR Q4 2026에서 유지보수 비용까지 따진 과제는 시간 지평이 2.9배 낮음), 4개월(40,080분).",
        "caveat": "이 과제 모음에서 가장 긴 기준점이 12,000분이라 10,020분 근처는 측정 천장에 가깝다. 50% 성공률 기준이며, 80% 기준 시간 지평은 몇 배 짧다(Kwa et al. 3.3절).",
        "citations": [
          "https://arxiv.org/abs/2503.14499",
          "https://metr.org/blog/2026-11-20-q4-2026-capability-update/"
        ],
        "n_obs": 15,
        "best": {
          "model": "GPT-6 Astra",
          "released": "2026-09-03",
          "value": 2416.33
        },
        "latest": {
          "model": "Claude Opus 5.5",
          "released": "2026-09-22",
          "value": 2337.38
        },
        "frontier": [
          {
            "released": "2024-05-13",
            "value": 7.11244
          },
          {
            "released": "2024-12-05",
            "value": 35.2501
          },
          {
            "released": "2025-08-07",
            "value": 180.559
          },
          {
            "released": "2025-11-24",
            "value": 275.373
          },
          {
            "released": "2026-02-05",
            "value": 384.048
          },
          {
            "released": "2026-04-16",
            "value": 502.97
          },
          {
            "released": "2026-04-23",
            "value": 664.343
          },
          {
            "released": "2026-05-28",
            "value": 710.613
          },
          {
            "released": "2026-06-09",
            "value": 934.74
          },
          {
            "released": "2026-07-24",
            "value": 1194.81
          },
          {
            "released": "2026-09-01",
            "value": 1812.89
          },
          {
            "released": "2026-09-03",
            "value": 2416.33
          }
        ],
        "status": "projected",
        "summary": {
          "p10": 2027.383,
          "p50": 2027.463,
          "p90": 2027.559,
          "p_by_horizon": 1.0,
          "n_samples": 4000,
          "p10_date": "2027-05-21",
          "p50_date": "2027-06-19",
          "p90_date": "2027-07-24"
        },
        "backtest_coverage_80": 0.5,
        "sensitivity_p50": {
          "2505": "2026-11-10",
          "10020": "2027-06-19",
          "29058": "2027-12-05",
          "40080": "2028-01-25"
        },
        "doubling_months": 3.61
      },
      {
        "id": "novel_reasoning",
        "label": "처음 보는 문제 추론 (ARC-AGI-2)",
        "threshold": 0.85,
        "unit": "fraction",
        "transform": "logit",
        "rationale": "Chollet et al.(2025) 8.1절: ARC Prize 대상 기준 85%. Hendrycks et al.(2025)는 ARC를 추론(R) 영역 중 귀납 추론 과제의 예로 든다.",
        "caveat": "Epoch가 옮긴 값은 ARC Prize 공개 리더보드(반자율 세트, 계산 비용 제한 없음)라서 대회 조건(오프라인·제한된 GPU)의 85%와 같은 뜻이 아니다. 과제당 비용도 반영하지 않는다.",
        "citations": [
          "https://arxiv.org/abs/2505.11831",
          "https://arxiv.org/abs/2510.18212"
        ],
        "n_obs": 321,
        "best": {
          "model": "gpt-6.2-astra_max",
          "released": "2026-11-17",
          "value": 0.9583333333333335
        },
        "latest": {
          "model": "claude-sonnet-5-6_xhigh",
          "released": "2026-12-21",
          "value": 0.8916666666666667
        },
        "frontier": [
          {
            "released": "2024-07-18",
            "value": 0.0
          },
          {
            "released": "2024-09-12",
            "value": 0.0083
          },
          {
            "released": "2025-01-20",
            "value": 0.013000000000000001
          },
          {
            "released": "2025-01-31",
            "value": 0.0299
          },
          {
            "released": "2025-04-16",
            "value": 0.0653
          },
          {
            "released": "2025-05-22",
            "value": 0.0861
          },
          {
            "released": "2025-07-09",
            "value": 0.15975
          },
          {
            "released": "2025-10-07",
            "value": 0.1833
          },
          {
            "released": "2025-11-18",
            "value": 0.3111
          },
          {
            "released": "2025-11-24",
            "value": 0.3764
          },
          {
            "released": "2025-12-11",
            "value": 0.4333
          },
          {
            "released": "2025-12-11",
            "value": 0.5291
          },
          {
            "released": "2025-12-11",
            "value": 0.5416
          },
          {
            "released": "2026-02-05",
            "value": 0.6917
          },
          {
            "released": "2026-02-12",
            "value": 0.8458
          },
          {
            "released": "2026-04-23",
            "value": 0.85
          },
          {
            "released": "2026-06-09",
            "value": 0.875
          },
          {
            "released": "2026-06-09",
            "value": 0.8916666666666667
          },
          {
            "released": "2026-07-09",
            "value": 0.925
          },
          {
            "released": "2026-09-03",
            "value": 0.9500000000000001
          },
          {
            "released": "2026-11-17",
            "value": 0.9583333333333335
          }
        ],
        "status": "reached",
        "first_reached": {
          "model": "gpt-5.5_xhigh",
          "released": "2026-04-23",
          "value": 0.85
        },
        "summary": {
          "p10": 2026.307,
          "p50": 2026.307,
          "p90": 2026.307,
          "p_by_horizon": 1.0,
          "n_samples": 4000,
          "p10_date": "2026-04-23",
          "p50_date": "2026-04-23",
          "p90_date": "2026-04-23"
        },
        "backtest_coverage_80": null,
        "sensitivity_p50": {
          "0.6": "2026-02-05",
          "0.85": "2026-04-23",
          "0.95": "2026-09-03"
        }
      },
      {
        "id": "factual_reliability",
        "label": "사실 신뢰도 (SimpleQA Verified, 도구 없음)",
        "threshold": 0.95,
        "unit": "fraction",
        "transform": "logit",
        "rationale": "Hendrycks et al.(2025)의 장기 기억 인출(MR) 영역 '환각' 항목: 도구 없이 SimpleQA 환각률 5% 미만. Epoch 자료에는 정답률만 있어서 정답률 95% 이상(=오답+무응답 5% 이하)을 썼다. 이는 '환각률 5% 미만'의 충분조건이지 필요조건이 아니다(모르면 답을 거부하는 모델은 정답률이 낮아도 환각률이 낮을 수 있다).",
        "caveat": "원 논문은 SimpleQA를 쓰고, 여기서는 정제판인 SimpleQA Verified를 쓴다. 같은 시험이 아니다.",
        "citations": [
          "https://arxiv.org/abs/2510.18212",
          "https://epoch.ai/benchmarks/simpleqa-verified"
        ],
        "n_obs": 130,
        "best": {
          "model": "claude-fable-5-2_max",
          "released": "2026-11-09",
          "value": 0.94
        },
        "latest": {
          "model": "kimi-k3.2-flash_max",
          "released": "2026-12-22",
          "value": 0.348
        },
        "frontier": [
          {
            "released": "2024-02-29",
            "value": 0.126
          },
          {
            "released": "2024-08-06",
            "value": 0.26
          },
          {
            "released": "2024-12-17",
            "value": 0.411
          },
          {
            "released": "2025-04-16",
            "value": 0.494
          },
          {
            "released": "2025-08-07",
            "value": 0.501
          },
          {
            "released": "2025-12-17",
            "value": 0.668
          },
          {
            "released": "2026-02-19",
            "value": 0.735
          },
          {
            "released": "2026-09-03",
            "value": 0.756
          },
          {
            "released": "2026-10-13",
            "value": 0.76
          },
          {
            "released": "2026-11-09",
            "value": 0.94
          }
        ],
        "status": "projected",
        "summary": {
          "p10": 2027.284,
          "p50": 2027.695,
          "p90": 2028.246,
          "p_by_horizon": 1.0,
          "n_samples": 4000,
          "p10_date": "2027-04-15",
          "p50_date": "2027-09-12",
          "p90_date": "2028-03-31"
        },
        "backtest_coverage_80": 0.0,
        "sensitivity_p50": {
          "0.9": "2026-11-09",
          "0.95": "2027-09-12",
          "0.98": "2028-06-01"
        }
      },
      {
        "id": "economic_work",
        "label": "실제 원격 노동 (Remote Labor Index)",
        "threshold": 0.5,
        "unit": "fraction",
        "transform": "logit",
        "rationale": "Morris et al.(2025)은 'Competent AGI'를 대부분의 인지 과제에서 숙련된 성인의 중앙값 이상으로 정의하고, OpenAI 헌장의 '경제적으로 가치 있는 일 대부분에서 사람을 능가'를 그보다 높은 단계로 본다. Mazeika et al.(2025)의 자동화율이 50%를 넘으면 '실제 의뢰 프로젝트의 과반을 전문가 수준으로 납품'이 되어 '대부분'의 가장 약한 해석에 해당한다 [Inference]. 민감도 90%는 '거의 전부'에 해당한다.",
        "caveat": "RLI는 의뢰인과의 소통, 팀 작업, 장기 프로젝트를 뺀 원격·디지털 과제만 다룬다. 사람 평가자가 채점한다.",
        "citations": [
          "https://arxiv.org/abs/2510.26787",
          "https://arxiv.org/abs/2311.02462"
        ],
        "n_obs": 23,
        "best": {
          "model": "claude-fable-5-2_unknown",
          "released": "2026-11-09",
          "value": 0.41250000000000003
        },
        "latest": {
          "model": "gemini-4-neon_unknown",
          "released": "2026-11-18",
          "value": 0.23329999999999998
        },
        "frontier": [
          {
            "released": "2025-06-05",
            "value": 0.0083
          },
          {
            "released": "2025-08-07",
            "value": 0.0167
          },
          {
            "released": "2025-09-29",
            "value": 0.020800000000000003
          },
          {
            "released": "2025-11-24",
            "value": 0.0375
          },
          {
            "released": "2026-02-05",
            "value": 0.0417
          },
          {
            "released": "2026-04-23",
            "value": 0.0625
          },
          {
            "released": "2026-05-28",
            "value": 0.0833
          },
          {
            "released": "2026-06-09",
            "value": 0.161
          },
          {
            "released": "2026-09-01",
            "value": 0.17920000000000003
          },
          {
            "released": "2026-09-03",
            "value": 0.20829999999999999
          },
          {
            "released": "2026-09-22",
            "value": 0.2125
          },
          {
            "released": "2026-11-09",
            "value": 0.41250000000000003
          }
        ],
        "status": "projected",
        "summary": {
          "p10": 2027.086,
          "p50": 2027.174,
          "p90": 2027.283,
          "p_by_horizon": 1.0,
          "n_samples": 4000,
          "p10_date": "2027-02-01",
          "p50_date": "2027-03-06",
          "p90_date": "2027-04-14"
        },
        "backtest_coverage_80": 0.75,
        "sensitivity_p50": {
          "0.25": "2026-11-09",
          "0.5": "2027-03-06",
          "0.9": "2027-12-30"
        }
      }
    ],
    "status": "ok",
    "summary": {
      "p10": 2027.452,
      "p50": 2027.699,
      "p90": 2028.246,
      "p_by_horizon": 1.0,
      "n_samples": 4000,
      "p10_date": "2027-06-15",
      "p50_date": "2027-09-13",
      "p90_date": "2028-03-31"
    },
    "histogram": {
      "bin_start": 2027.0,
      "bin_width": 0.25,
      "counts": [
        1,
        834,
        1350,
        810,
        612,
        238,
        118,
        36,
        1
      ],
      "n_beyond_horizon": 0,
      "n_samples": 4000
    },
    "binding_share": {
      "long_tasks": 0.257,
      "novel_reasoning": 0.0,
      "factual_reliability": 0.743,
      "economic_work": 0.001
    }
  },
  "headline": {
    "definition_id": "agi-composite-v1",
    "status": "ok",
    "lower_bound": true,
    "summary": {
      "p10": 2027.452,
      "p50": 2027.699,
      "p90": 2028.246,
      "p_by_horizon": 1.0,
      "n_samples": 4000,
      "p10_date": "2027-06-15",
      "p50_date": "2027-09-13",
      "p90_date": "2028-03-31"
    },
    "histogram": {
      "bin_start": 2027.0,
      "bin_width": 0.25,
      "counts": [
        1,
        834,
        1350,
        810,
        612,
        238,
        118,
        36,
        1
      ],
      "n_beyond_horizon": 0,
      "n_samples": 4000
    },
    "reason": ""
  },
  "leaderboard": {
    "status": "ok",
    "ranked_by": "Epoch Capabilities Index (ECI)",
    "benchmarks": [
      {
        "key": "arc_agi_2",
        "name": "ARC-AGI-2",
        "measured_by": "외부 보고 (ARC Prize)"
      },
      {
        "key": "simpleqa_verified",
        "name": "SimpleQA Verified",
        "measured_by": "Epoch 직접 실행"
      },
      {
        "key": "rli",
        "name": "Remote Labor Index",
        "measured_by": "외부 보고 (CAIS·Scale AI)"
      },
      {
        "key": "frontiermath",
        "name": "FrontierMath 1–3단계",
        "measured_by": "Epoch 직접 실행"
      },
      {
        "key": "hle",
        "name": "Humanity's Last Exam",
        "measured_by": "외부 보고"
      }
    ],
    "models": [
      {
        "rank": 1,
        "model": "GPT-Ada",
        "organization": "OpenAI",
        "released": "2026-12-21",
        "eci": 177.67,
        "eci_ci": [
          172.86,
          182.86
        ],
        "scores": {
          "simpleqa_verified": {
            "value": 0.789,
            "model_version": "gpt-ada_max"
          },
          "frontiermath": {
            "value": 0.9438596491228071,
            "model_version": "gpt-ada_max"
          }
        },
        "metr_horizon_minutes": null
      },
      {
        "rank": 2,
        "model": "Claude Opus 5.6",
        "organization": "Anthropic",
        "released": "2026-12-21",
        "eci": 176.46,
        "eci_ci": [
          171.72,
          181.76
        ],
        "scores": {
          "arc_agi_2": {
            "value": 0.9541666666666667,
            "model_version": "claude-opus-5-6_max"
          },
          "simpleqa_verified": {
            "value": 0.891,
            "model_version": "claude-opus-5-6_max"
          }
        },
        "metr_horizon_minutes": null
      },
      {
        "rank": 3,
        "model": "GPT-6.3 Astra",
        "organization": "OpenAI",
        "released": "2026-12-11",
        "eci": 174.5,
        "eci_ci": [
          170.65,
          178.84
        ],
        "scores": {
          "arc_agi_2": {
            "value": 0.9583333333333335,
            "model_version": "gpt-6.3-astra_max"
          },
          "simpleqa_verified": {
            "value": 0.764,
            "model_version": "gpt-6.3-astra_max"
          },
          "frontiermath": {
            "value": 0.9438596491228071,
            "model_version": "gpt-6.3-astra_max"
          }
        },
        "metr_horizon_minutes": null
      },
      {
        "rank": 4,
        "model": "Claude Fable 5.2",
        "organization": "Anthropic",
        "released": "2026-11-09",
        "eci": 172.61,
        "eci_ci": [
          169.23,
          176.51
        ],
        "scores": {
          "arc_agi_2": {
            "value": 0.9375,
            "model_version": "claude-fable-5-2_xhigh"
          },
          "simpleqa_verified": {
            "value": 0.94,
            "model_version": "claude-fable-5-2_max"
          },
          "rli": {
            "value": 0.41250000000000003,
            "model_version": "claude-fable-5-2_unknown"
          },
          "frontiermath": {
            "value": 0.9508771929824561,
            "model_version": "claude-fable-5-2_max"
          }
        },
        "metr_horizon_minutes": null
      },
      {
        "rank": 5,
        "model": "GPT-6.2 Astra",
        "organization": "OpenAI",
        "released": "2026-11-17",
        "eci": 171.47,
        "eci_ci": [
          168.21,
          175.22
        ],
        "scores": {
          "arc_agi_2": {
            "value": 0.9583333333333335,
            "model_version": "gpt-6.2-astra_xhigh"
          },
          "simpleqa_verified": {
            "value": 0.785,
            "model_version": "gpt-6.2-astra_max"
          },
          "frontiermath": {
            "value": 0.9263157894736842,
            "model_version": "gpt-6.2-astra_max"
          }
        },
        "metr_horizon_minutes": null
      },
      {
        "rank": 6,
        "model": "Gemini 4 Neon",
        "organization": "Google DeepMind",
        "released": "2026-11-18",
        "eci": 171.15,
        "eci_ci": [
          167.94,
          174.73
        ],
        "scores": {
          "arc_agi_2": {
            "value": 0.9375,
            "model_version": "gemini-4-neon_medium"
          },
          "simpleqa_verified": {
            "value": 0.752,
            "model_version": "gemini-4-neon_xhigh"
          },
          "rli": {
            "value": 0.23329999999999998,
            "model_version": "gemini-4-neon_unknown"
          },
          "frontiermath": {
            "value": 0.9122807017543859,
            "model_version": "gemini-4-neon_xhigh"
          }
        },
        "metr_horizon_minutes": null
      },
      {
        "rank": 7,
        "model": "Gemini 4 Carbon",
        "organization": "Google DeepMind",
        "released": "2026-11-10",
        "eci": 169.82,
        "eci_ci": [
          166.76,
          173.27
        ],
        "scores": {
          "arc_agi_2": {
            "value": 0.9416666666666668,
            "model_version": "gemini-4-carbon_medium"
          },
          "simpleqa_verified": {
            "value": 0.777,
            "model_version": "gemini-4-carbon_high"
          },
          "rli": {
            "value": 0.2,
            "model_version": "gemini-4-carbon_unknown"
          },
          "frontiermath": {
            "value": 0.9052631578947369,
            "model_version": "gemini-4-carbon_high"
          }
        },
        "metr_horizon_minutes": null
      },
      {
        "rank": 8,
        "model": "GPT-6 Astra",
        "organization": "OpenAI",
        "released": "2026-09-03",
        "eci": 169.69,
        "eci_ci": [
          166.63,
          173.08
        ],
        "scores": {
          "arc_agi_2": {
            "value": 0.9500000000000001,
            "model_version": "gpt-6-astra_max"
          },
          "simpleqa_verified": {
            "value": 0.756,
            "model_version": "gpt-6-astra_max"
          },
          "rli": {
            "value": 0.20829999999999999,
            "model_version": "gpt-6-astra_unknown"
          },
          "frontiermath": {
            "value": 0.9368421052631579,
            "model_version": "gpt-6-astra_max"
          },
          "hle": {
            "value": 0.5479999999999999,
            "model_version": "gpt-6-astra_unknown"
          }
        },
        "metr_horizon_minutes": 2416.33
      },
      {
        "rank": 9,
        "model": "Claude Sonnet 5.6",
        "organization": "Anthropic",
        "released": "2026-12-21",
        "eci": 169.65,
        "eci_ci": [
          166.25,
          173.52
        ],
        "scores": {
          "arc_agi_2": {
            "value": 0.9208333333333333,
            "model_version": "claude-sonnet-5-6_high"
          },
          "simpleqa_verified": {
            "value": 0.724,
            "model_version": "claude-sonnet-5-6_max"
          }
        },
        "metr_horizon_minutes": null
      },
      {
        "rank": 10,
        "model": "GPT-6.2 Sol",
        "organization": "OpenAI",
        "released": "2026-11-17",
        "eci": 169.64,
        "eci_ci": [
          166.48,
          173.18
        ],
        "scores": {
          "arc_agi_2": {
            "value": 0.8583333333333333,
            "model_version": "gpt-6.2-sol_xhigh"
          },
          "simpleqa_verified": {
            "value": 0.708,
            "model_version": "gpt-6.2-sol_max"
          },
          "frontiermath": {
            "value": 0.9263157894736842,
            "model_version": "gpt-6.2-sol_max"
          }
        },
        "metr_horizon_minutes": null
      }
    ],
    "note": "ECI는 여러 벤치마크를 하나로 묶은 지수이며 사람 기준선에 맞춘 척도가 아니다. 벤치마크 칸은 같은 모델 계열의 여러 설정(추론 강도 등) 가운데 최고 점수이고, 빈칸은 Epoch 자료에 값이 없다는 뜻이다.",
    "source": {
      "url": "https://epoch.ai/data/benchmark_data.zip",
      "record_url": "https://epoch.ai/benchmarks",
      "sha256": "ab647c9e761b2239c62dda466fb8965714b00bd4d147d4192589013362364ab5",
      "retrieved_at": "2027-01-01T01:54:14.552442+00:00"
    }
  }
};
