# Msimu backend — crop suitability baseline

This folder contains an experimental crop-suitability training notebook: `01_crop_suitability_baseline.ipynb`.

The notebook expects `Crop_recommendation.csv` (columns: N, P, K, temperature, humidity, ph, rainfall, label), performs schema checks, trains an Extra Trees classifier, evaluates it with stratified cross-validation and a holdout set, and exports a model plus metadata to `artifacts/`.

**Important:** this widely used benchmark dataset is not validated for Meru County or Kenya. Treat results as a technical baseline only, not as agronomic advice. Production use requires verified Kenyan soil, weather and crop-outcome data, location/season-aware validation, documented data provenance, and agronomist review. Do not fabricate missing observations.