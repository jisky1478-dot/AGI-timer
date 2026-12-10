window.FORECAST = {
  "generated_at": "2026-12-10T08:30:00.633995+00:00",
  "status": "ok",
  "definition_id": "agi-op-v1",
  "definition_statement": "이 시스템에서 'AGI 도달'은 다음 운영적 정의로 측정한다: 공개된 최상위 AI 시스템이, 숙련된 인간 전문가가 약 1개월(167 작업시간)에 걸쳐 수행하는 소프트웨어·연구 과제를 50% 성공률로 자율 완료하는 시점. 이는 AGI의 여러 정의 중 하나의 대리지표이며, 정의 자체가 학계에서 논쟁 중이다.",
  "caveats": [
    "추세 외삽은 과거 추세가 지속된다는 가정에 의존한다. 이 가정은 검증된 법칙이 아니라 가설이다.",
    "벤치마크·과제 기반 지표는 일반지능 그 자체가 아니다(대리지표 문제, Goodhart의 법칙).",
    "카운트다운 목표 시점은 확률분포의 중앙값이며 예언이 아니다.",
    "공개된 모델만 반영되며 비공개 내부 모델의 성능은 측정할 수 없다.",
    "외부 예측(예측 플랫폼, 전문가 설문)은 이 모델에 섞지 않는다."
  ],
  "horizon_year": 2100,
  "n_observations": 596,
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
    "previous_generated_at": "2026-12-10T07:48:19.209177+00:00"
  },
  "sources": [
    {
      "url": "https://epoch.ai/benchmarks/gdpval",
      "sha256": "cedf095bae6543363e46504b7dc56e519128e9936eb20989cc19b0084d9066bb",
      "retrieved_at": "2026-12-10T08:30:01.161121+00:00"
    },
    {
      "url": "https://epoch.ai/data/ai-models",
      "sha256": "5e0ae390ff3dd5b13fdc623535d5f0ce35cb1449a8bb3906ad9baa6358eb3eda",
      "retrieved_at": "2026-12-10T07:44:53.072806+00:00"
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
      "rows": 548,
      "skipped_rows": 556,
      "sha256": "5e0ae390ff3dd5b13fdc623535d5f0ce35cb1449a8bb3906ad9baa6358eb3eda"
    },
    {
      "source": "epoch_gdpval_win",
      "status": "ok",
      "rows": 11,
      "skipped_rows": 0,
      "sha256": "cedf095bae6543363e46504b7dc56e519128e9936eb20989cc19b0084d9066bb"
    },
    {
      "source": "epoch_gdpval_win_tie",
      "status": "ok",
      "rows": 11,
      "skipped_rows": 0,
      "sha256": "cedf095bae6543363e46504b7dc56e519128e9936eb20989cc19b0084d9066bb"
    },
    {
      "merged_new": 22,
      "conflicts": 0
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
    "data_age_days": 364,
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
  }
};
