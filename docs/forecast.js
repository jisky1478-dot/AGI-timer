window.FORECAST = {
  "generated_at": "2026-12-10T07:48:19.209177+00:00",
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
  "n_observations": 574,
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
    "p90_date": "2029-03-02"
  },
  "change_vs_previous": {
    "p50_shift_days": 0.0,
    "previous_generated_at": "2026-12-10T07:44:52.195547+00:00"
  },
  "sources": [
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
      "merged_new": 0,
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
    }
  ]
};
