# Backend: data, models and recommendation engine

I use this folder to prepare the Kenya datasets, train and evaluate the three domain models, and define the prediction workflow. Kaggle is the compute environment; GitHub `develop` is the source-control branch.

## Architecture

**Three independent datasets → three independent models → one deterministic recommendation engine.**

| Domain | Dataset | Model task |
|---|---|---|
| Soil | `msimu_soil_dataset.csv` | Learn crop-specific response to soil properties when defensible crop-response targets are available |
| Weather | `msimu_weather_dataset.csv` | Learn crop/season response to weather when outcomes are aligned to location and season |
| Market | `msimu_market_dataset.csv` | Forecast dated market prices and/or demand signals at a defined geography and horizon |

The recommendation engine combines the three model outputs with location, season, constraints and farmer preferences. It is not a fourth ML model. The datasets remain separate: no unified CSV and no arbitrary cross-domain joins.

## Notebooks

| Notebook | Purpose |
|---|---|
| `01_crop_suitability_baseline.ipynb` | Generic benchmark only; not Kenyan ground-truth validation |
| `02_crop_suitability_validation.ipynb` | Benchmark training, validation, model selection and held-out testing |
| `03_kenya_dataset_preparation.ipynb` | Discover, download, inventory and curate Kenya/East Africa source data into three independent domain CSVs |

Notebook 03 writes the three CSVs and `kenya_dataset_inventory.json` to `/kaggle/working/`. Temporary downloads and caches belong under `/kaggle/temp/msimu_cache/`. The notebook source was updated to ingest the public KCEP-CRAL LDSF soil tables; it has **not yet been rerun in Kaggle**, so no new soil row count or output is claimed.

## Soil sources and evidence types

Notebook 03 queries the World Agroforestry Dataverse API for **KCEP-CRAL LDSF** (DOI [10.34725/DVN/CBHCKS](https://data.worldagroforestry.org/dataset.xhtml?persistentId=doi:10.34725/DVN/CBHCKS)). It downloads the documented plot-property and MIR soil-prediction tab files when the public API is reachable.

- LDSF plot observations and MIR-predicted soil properties are tagged as different evidence types. MIR predictions are not laboratory reference measurements.
- The dataset includes Kenyan action areas such as Embu and Tharaka Nithi. Meru coverage must be verified from coordinates.
- AfSIS is a public follow-up source; Kenya-specific records and coordinates still need auditing before import.
- SoilHive OCP Kenya and Yara datasets remain restricted-access leads. I request access rather than bypassing controls.
- SoilGrids and other raster products are modelled spatial estimates, not measured farm samples. They require a separate, documented spatial extraction step.

The notebook accepts CSV, Parquet, JSON/JSONL, Excel and tab-delimited `.tab`/`.tsv` sources. Tab-delimited files are streamed in chunks during export.

## Data quality and model-readiness rules

A successful download or CSV export does not make a dataset training-ready.

- Keep source, licence, geography, observation period, units, depth, measurement method and evidence type.
- Do not treat county production totals as farm-level yield, imports as direct county demand, price indices as transaction prices, or modelled rasters as field measurements.
- Do not invent target labels. Soil-property measurements alone do not label which crop performs best.
- Keep distinct laboratory methods and MIR calibrations identifiable; do not pool them as if interchangeable.
- Filter regional datasets explicitly for Kenya (`country_code == KE`) for Kenya-only experiments.
- Build train, validation and test splits with geographic and/or temporal separation. For market forecasting, use chronological backtesting.
- Fit preprocessing on training data only. Tune on validation data and evaluate the held-out test set once.
- Report per-crop and per-location performance, suitable regression/classification metrics, coverage, baselines, leakage checks and uncertainty.

The previous Kaggle run completed without notebook exceptions but failed the data-quality gate: the soil export was empty, and the market export had missing observation dates and duplicate record IDs. The latest source changes address the soil import and tabular handling, but all outputs must be regenerated and re-audited in Kaggle before training.

## Kaggle workflow

1. Open the Kaggle notebook and pull the latest `develop` version from GitHub.
2. Enable Internet in Notebook options for public-source downloads.
3. Run all cells from the beginning.
4. Inspect the source download log, source inventory, three domain diagnostics and source-level export log.
5. Confirm the soil file contains KCEP-CRAL rows and distinct evidence-type tags; confirm actual county/coordinate coverage.
6. Confirm market dates and record IDs are valid. Investigate any failed source or duplicate IDs rather than hiding them.
7. Save a Kaggle Version so the files in `/kaggle/working/` appear in that version's Output.
8. Push the executed notebook back to GitHub `develop` for review.

GitHub edits do not update an existing Kaggle Output. A fresh Kaggle execution and saved version are required.

## Hugging Face connection and model publishing

See [Kaggle ↔ Hugging Face setup and model publishing](MODEL_PUBLISHING.md). Credentials belong in Kaggle Secrets, never in notebook source, output files or GitHub. Model uploads remain disabled until each model has passed its test evaluation and its artefacts are reviewed.

## Branch policy

I keep project changes on `develop`. Raw datasets, access tokens and large model binaries do not belong in GitHub source history.
