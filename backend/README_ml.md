# Crop modelling notes

The current crop recommendation benchmark is a pipeline check, not a production model. The next system follows the agreed architecture:

**3 domain datasets → 3 ML models → 1 recommendation engine.**

| Domain dataset | Model | Prediction target |
|---|---|---|
| Soil | Crop-specific soil suitability | Independently validated crop/soil response or suitability label |
| Weather | Crop/season weather suitability | Observed crop-season outcome, yield or validated suitability |
| Market | Market forecasting | Future observed price and/or demand at a stated horizon |

See [the full ML architecture and contracts](../docs/ml-architecture.md) before creating model-ready data or training models.

## Existing benchmark

01_crop_suitability_baseline.ipynb and 02_crop_suitability_validation.ipynb use the generic Crop_recommendation.csv dataset with features:

- N, P, K
- temperature, humidity
- ph, rainfall
- label (crop class)

Notebook 02 uses a 70% training, 15% validation and 15% held-out test split. It compares Random Forest, Extra Trees and HistGradientBoosting, selects by validation macro-F1, and reports test metrics. The recorded Random Forest result is 99.39% test accuracy on this benchmark split.

This is not Kenyan/Meru validation: the notebook has no verified farm location, observation date, season or sampling protocol. Its random split does not establish generalisation to independent farms, counties or seasons. Do not describe its crop labels as verified soil suitability or use its score as evidence of local agronomic performance.

## Requirements before training the three models

1. Verify each source's provenance, licence, units, date coverage, geography and measurement type.
2. Use Notebook 03's three independent source-domain CSVs: soil, weather and market. Do not create or rely on a unified training CSV or cross-domain join.
3. Define and verify a defensible target for each model. Predictor-only data cannot train a supervised model without a valid target.
4. Keep measured samples separate from modelled estimates and keep county/market/national aggregates at their true spatial resolution.
5. Align records by crop, geography and time/season only when those keys are genuinely compatible.
6. Create training, validation and test partitions for all three tasks. Use temporal backtesting for market forecasts and geographic/temporal holdouts for suitability models where data supports them.
7. Fit preprocessing on training data only; select models on validation data; evaluate once on the untouched test set.
8. Compare simple baselines and report task-appropriate metrics, per-crop/per-location performance, uncertainty and coverage.
9. Export a compact model only after the test and data-quality gates pass, together with preprocessing, feature schema, label mapping, metrics and source manifest.

The recommendation engine is deterministic decision logic. It checks that the three model outputs refer to the same crop, geography and planning season, applies documented constraints, combines the component scores transparently, and returns ranked crops with reasons, uncertainty and missing-data warnings. It is not a fourth ML model.

## Kaggle workflow

I run notebooks in Kaggle, save final CSV/JSON/model artifacts under /kaggle/working/, select Save Version with outputs retained, and push executed notebooks to GitHub develop. GitHub editing alone cannot publish files to Kaggle's Output dashboard. Large raw datasets and temporary caches stay outside Git.
