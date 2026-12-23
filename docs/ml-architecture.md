# Msimu ML architecture and model contracts

## Agreed architecture

**Three domain datasets → three independent ML models → one recommendation engine.**

1. Soil dataset → Model 1: crop-specific soil suitability.
2. Weather dataset → Model 2: crop/season weather suitability.
3. Market dataset → Model 3: market price and/or demand forecasting.
4. One deterministic recommendation engine combines the three model outputs and ranks candidate crops. The engine is decision logic, not a fourth ML model.

The first geographic priority is Meru County, followed by other Kenyan counties. East African records may be used only where geography, units, crop definitions and modelling role are compatible and clearly identified.

## Dataset products

The source inventory JSON produced by Notebook 03 remains the audit record. Notebook 03 writes exactly three separate domain CSVs: `msimu_soil_dataset.csv`, `msimu_weather_dataset.csv` and `msimu_market_dataset.csv`. There is no unified training CSV and no cross-domain join. These are curated source-domain datasets; they are not automatically model-ready until labels/targets, units, coverage and leakage are validated. Each CSV preserves source rows, original columns and provenance. A source that legitimately spans multiple domains can be represented independently in more than one output.

| Dataset | Required content | Intended label/target |
|---|---|---|
| msimu_soil_dataset.csv → soil model-ready dataset after validation | Soil properties, depth, coordinates/admin geography, sampling date, crop identity where available, source and measurement type | Observed or independently validated crop-specific soil suitability/response. Do not manufacture labels from the same soil thresholds used as model inputs. |
| msimu_weather_dataset.csv → weather model-ready dataset after validation | Historical weather/season summaries aligned to crop, geography and season, with source and temporal coverage | Observed crop-season outcome, yield or independently validated suitability. County production totals remain county-level outcomes, not farm-level yield. |
| msimu_market_dataset.csv → market model-ready dataset after validation | Dated market/commodity observations, price type, unit/currency, market geography, and available supply/demand predictors | A clearly defined future price and/or demand target at a stated forecast horizon. Keep observed prices distinct from price indices and trade proxies. |

Each row must preserve source_dataset, source_url, source_publisher, licence, observation_type, spatial_resolution, temporal_frequency, units, geography and observation date/season wherever available.

### Alignment and leakage rules

- Never join records merely because they share a crop name. Verify spatial, temporal, seasonal, unit and crop/commodity compatibility first.
- Preserve the difference between measured soil samples and modelled soil rasters; observed prices and indexed prices; county production totals and farm-level yield; national trade and county demand.
- Keep unknown or missing labels unknown. A dataset with predictors but no defensible target is useful for inventory or future collection, but is not trainable for supervised learning yet.
- Create train, validation and test partitions for all three model datasets in the same experiment workflow. Use geographic and/or temporal holdouts appropriate to the data. Market forecasting must use chronological splits; never train on future observations to predict the past.
- Fit preprocessing only on training data. Select candidates on validation data. Evaluate the chosen candidate once on the untouched test set.
- Report data coverage and leakage checks alongside model metrics. A high score on a random split is not proof of generalisation to new Kenyan counties or seasons.

## Model contracts

### Model 1 — soil suitability

Input: soil properties and depth, location, and a candidate crop identifier.

Output per candidate crop: crop_id, soil_suitability_score (documented scale), optional suitability class, uncertainty/confidence, model version and input-data date.

Evaluate with macro-F1 and balanced accuracy for a validated classification target, or MAE/RMSE for a defensible continuous response target. Report per-crop and per-location performance.

### Model 2 — weather suitability

Input: location, candidate crop, planting/season window and historical/forecast weather features.

Output per candidate crop and season: crop_id, season, expected outcome or suitability score, weather-risk indicator, uncertainty/interval, model version and forecast issue date.

Use regression metrics such as MAE/RMSE for yield/outcome targets, or macro-F1/balanced accuracy for a validated categorical target. Evaluate on later seasons and/or held-out locations where possible.

### Model 3 — market prediction

Input: crop/commodity, market, observation history, date and available supply/demand signals.

Output: crop_id, market_id, forecast horizon, predicted price with unit/currency and interval, and a demand/supply estimate only where a defensible target exists.

Use chronological backtesting and report MAE, RMSE, a scale-aware metric such as MASE where appropriate, and directional accuracy. Compare against simple seasonal/naive baselines.

## Recommendation engine contract

The engine receives one prediction record from each model for the same candidate crop, geography/market and planning season. It must:

1. Check crop IDs, geography, season, units, model versions and data freshness.
2. Apply explicit farmer constraints and hard agronomic/operational exclusions where verified.
3. Combine documented soil suitability, weather suitability/risk and market outlook into a transparent ranking.
4. Return the component scores, overall ranking, reasons, uncertainty and missing-data warnings.

Do not silently substitute missing model outputs with zero or fabricate confidence. If one model has no valid prediction, label the recommendation as incomplete and explain which evidence is missing. Keep scoring weights explicit, versioned and testable.

## Training, export and deployment

- Train and evaluate in Kaggle. Keep notebook source and executed notebook outputs on GitHub develop only.
- Export one compact, independently versioned artifact per accepted model, together with its feature schema, preprocessing, label mapping, metrics, data manifest and model card.
- Host the three artifacts behind the inference service (Hugging Face is the planned destination). Farmer devices call the API; they do not need to download model files.
- The recommendation engine calls the three model interfaces and returns one ranked result.
- Do not export a model as production-ready until data provenance, target validity, geographic/temporal evaluation and test metrics pass review.

## Current repository status at architecture adoption

- Notebook 03 exports three independent source-domain CSVs (soil, weather, market) plus a source inventory JSON and per-domain diagnostics. It does not join the domains or certify supervised-learning readiness.
- Notebook 02 trains and tests a single crop-label classifier on the generic 2,200-row Crop_recommendation.csv benchmark. Its recorded 99.39% test accuracy is only a benchmark-split result; the notebook explicitly notes that it is not Kenyan geographic or seasonal validation.
- Notebook 02 currently saves comparison and evaluation reports, not a production model artifact.
- There are not yet three independently trained, validated and exported Kenya-focused models, nor the single recommendation engine.

The next implementation stage is to derive and audit the three domain datasets from verified source rows, then build all three train/validation/test workflows. Do not relabel the existing generic crop benchmark as the soil model or claim it validates Meru suitability.
