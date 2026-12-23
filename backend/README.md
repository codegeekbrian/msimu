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
| `04a_train_soil_model.ipynb` | Planned: independent soil model training, validation and testing |
| `04b_train_weather_model.ipynb` | Planned: independent weather model training, validation and testing |
| `04c_train_market_model.ipynb` | Planned: independent market model training, validation and testing |

Notebook 03 writes the three CSVs and `kenya_dataset_inventory.json` to `/kaggle/working/`. Temporary downloads and caches belong under `/kaggle/temp/msimu_cache/`. Once dataset creation is complete, the three separate training notebooks will each read only their corresponding CSV from the saved output of Notebook 03. Training work is intentionally deferred until the datasets pass their quality and label-readiness checks. The latest saved Kaggle execution (23 December, before the AfSIS addition below) produced 2,287 soil rows from two KCEP-CRAL files, 133,190 weather rows from three files, and 73,313 market rows from six files. Full-file audits reported zero duplicate record IDs and zero unparseable source dates in all three exports. Missing observation dates were 65.59% for soil, 0% for weather and 0% for market. The soil date gap is contextual for static soil properties and must be interpreted by source/evidence type; do not invent sampling dates. These are source-domain exports, not proof of model readiness. The updated notebook now adds targeted AfSIS soil chemistry acquisition and fixes compact-date parsing; its new outputs are not yet verified because this GitHub edit has not been executed in Kaggle.

## Soil sources and evidence types

Notebook 03 queries the World Agroforestry Dataverse API for **KCEP-CRAL LDSF** (DOI [10.34725/DVN/CBHCKS](https://data.worldagroforestry.org/dataset.xhtml?persistentId=doi:10.34725/DVN/CBHCKS)). It downloads the documented plot-property and MIR soil-prediction tab files when the public API is reachable.

- LDSF plot observations and MIR-predicted soil properties are tagged as different evidence types. MIR predictions are not laboratory reference measurements.
- The dataset includes Kenyan action areas such as Embu and Tharaka Nithi. Meru coverage must be verified from coordinates.
- AfSIS Phase-I is now included in Notebook 03 as a targeted public import from the AWS open-data bucket. The notebook downloads only georeference and wet-chemistry CSV files (not the bulky OPUS spectra), joins wet-chemistry records to their own georeference table by the publisher's `SSN` sample identifier, preserves lab-file provenance, and audits matched/unmatched coordinates. The join is internal to AfSIS and does not combine the three Msimu domain datasets. Filter `country_code`/country to Kenya for Kenya-only work and inspect Meru coordinates; do not assume all Africa-wide AfSIS rows are Kenyan.
- SoilHive OCP Kenya and Yara datasets remain restricted-access leads. I request access rather than bypassing controls.
- SoilGrids and other raster products are modelled spatial estimates, not measured farm samples. They require a separate, documented spatial extraction step.

The notebook accepts CSV, Parquet, JSON/JSONL, Excel and tab-delimited `.tab`/`.tsv` sources. Tab-delimited files are streamed in chunks during export. The AfSIS importer is capped at 250 MB of selected CSVs and excludes spectral OPUS files.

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

The previous soil-empty failure was corrected by importing KCEP-CRAL. AfSIS is now added as a second public soil source in the notebook; its actual contribution depends on the next successful Kaggle run and must be checked in the AfSIS download/join log. The latest executed run had zero duplicate record IDs; market and weather dates were complete (0% missing), and soil had 65.59% missing dates. Soil dates are contextual for static properties and are not automatically mandatory; weather/market dates are required for temporal modelling. The preparation notebook now uses explicit parsing fallbacks for `YYYYMMDD`, `YYYY-MM` and `YYYYMM`, and reports domain-specific date requirements. Missing dates must not be fabricated. Re-run the updated notebook and inspect source-level date gaps and coverage before training.

## Kaggle workflow

1. Open the Kaggle notebook and pull the latest `develop` version from GitHub.
2. Enable Internet in Notebook options for public-source downloads.
3. Run all cells from the beginning.
4. Inspect the source download log, source inventory, three domain diagnostics and source-level export log.
5. Confirm the soil file contains KCEP-CRAL and AfSIS rows where downloads succeeded, distinct evidence-type/lab tags, AfSIS georeference match counts, and actual Kenya/Meru coordinate coverage.
6. Confirm market dates and record IDs are valid. Investigate any failed source or duplicate IDs rather than hiding them.
7. Save a Kaggle Version so the files in `/kaggle/working/` appear in that version's Output.
8. Push the executed notebook back to GitHub `develop` for review.

GitHub edits do not update an existing Kaggle Output. A fresh Kaggle execution and saved version are required.

## Hugging Face connection and model publishing

See [Kaggle ↔ Hugging Face setup and model publishing](MODEL_PUBLISHING.md). Credentials belong in Kaggle Secrets, never in notebook source, output files or GitHub. Model uploads remain disabled until each model has passed its test evaluation and its artefacts are reviewed.

## Branch policy

I keep project changes on `develop`. Raw datasets, access tokens and large model binaries do not belong in GitHub source history.


## How the three CSVs become model inputs

The CSVs are inputs to offline training in Notebook 04, not files the farmer uploads. Attach the saved Kaggle Output from Notebook 03 to Notebook 04. Each CSV is loaded independently. The training notebook starts with all target configurations unset and blocks fitting until the target, features, units, geography and split strategy are explicitly approved.

- **Soil:** the current KCEP-CRAL tables provide soil properties/evidence, not crop-specific response labels. A soil suitability model needs independently observed crop outcomes or validated crop-response/suitability labels aligned to the soil samples. Do not train crop recommendations directly from pH/N/P/K alone.
- **Weather:** rainfall/weather records need crop-season outcome labels (for example, observed yield or a defensible crop-season response) aligned to the same geography and season. Weather-only rows are not crop-suitability labels.
- **Market:** dated observed prices can support price forecasting after harmonising commodity, market, unit, currency and price type. Keep derived price indices separate from observed transaction prices; imports/trade are context signals, not direct county demand labels. Use chronological backtesting.

For soil/weather, hold out locations, farms or seasons to test geographic generalisation. For market, split strictly by time. Fit imputation/encoding/scaling on training data only, use validation for model selection and reserve the test set for final evaluation. The three trained models remain separate; the recommendation engine consumes their outputs through a documented common prediction contract.
