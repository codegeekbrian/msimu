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
| `03_kenya_dataset_preparation.ipynb` | Discover, download, inventory and curate Meru-first source data, using wider Eastern Region only when Meru is unavailable, into three independent domain CSVs |
| `04a_train_soil_model.ipynb` | Planned: independent soil model training, validation and testing |
| `04b_train_weather_model.ipynb` | Planned: independent weather model training, validation and testing |
| `04c_train_market_model.ipynb` | Planned: independent market model training, validation and testing |

Notebook 03 writes the three CSVs and `kenya_dataset_inventory.json` to `/kaggle/working/`. Temporary downloads and caches belong under `/kaggle/temp/msimu_cache/`. Once dataset creation is complete, the three separate training notebooks will each read only their corresponding CSV from the saved output of Notebook 03. Training work is intentionally deferred until the datasets pass their quality and label-readiness checks. The last verified Kaggle counts are historical only and MUST NOT be treated as current Meru/Eastern outputs. The latest source changes implement a complete-source-dataset geography audit: partitioned files from the same recognized source are assessed together; if the source contains any Meru records, only its Meru rows are exported; otherwise its wider Eastern Region rows are used. Rows with missing county values are resolved individually from coordinates when valid administrative boundaries are available. The code also corrects the WFP administrative mapping and adds a best-effort public KAMIS table collector. These changes have been committed to GitHub `develop` but have NOT yet been executed in Kaggle; final row counts, scraper success and source coverage remain unverified.

## Source schema audit

I maintain the column-level source findings, exact verified fields, evidence types, licenses, geographic rules, scraping priorities and outstanding file-header checks in [DATA_SOURCE_AUDIT.md](DATA_SOURCE_AUDIT.md). It remains the source/schema reference for further importer work. A source description is not enough: exact downloadable headers, units, dates, location coverage and target linkage must be inspected.

## Soil sources and evidence types

Notebook 03 queries the World Agroforestry Dataverse API for **KCEP-CRAL LDSF** (DOI [10.34725/DVN/CBHCKS](https://data.worldagroforestry.org/dataset.xhtml?persistentId=doi:10.34725/DVN/CBHCKS)). It downloads the documented plot-property and MIR soil-prediction tab files when the public API is reachable.

- LDSF plot observations and MIR-predicted soil properties are tagged as different evidence types. MIR predictions are not laboratory reference measurements.
- The dataset includes Kenyan action areas such as Embu and Tharaka Nithi. Meru coverage must be verified from coordinates.
- AfSIS Phase-I is now included in Notebook 03 as a targeted public import from the AWS open-data bucket. The notebook downloads only georeference and wet-chemistry CSV files (not bulky OPUS spectra), joins wet-chemistry records to their own georeference table by the publisher's `SSN` sample identifier, and uses Kenya ADM1 polygons from geoBoundaries to assign counties. Only samples inside Embu, Isiolo, Kitui, Machakos, Marsabit, Meru, Makueni and Tharaka-Nithi are written to the Eastern Region AfSIS input. Unmatched and out-of-region points are excluded and counted in the acquisition log. This join is internal to AfSIS and does not combine the three Msimu domain datasets.
- SoilHive OCP Kenya and Yara datasets remain restricted-access leads. I request access rather than bypassing controls.
- SoilGrids and other raster products are modelled spatial estimates, not measured farm samples. They require a separate, documented spatial extraction step.

The notebook accepts CSV, Parquet, JSON/JSONL, Excel and tab-delimited `.tab`/`.tsv` sources. Tab-delimited files are streamed in chunks during export. The AfSIS importer is capped at 250 MB of selected CSVs and excludes spectral OPUS files.

## Data quality and model-readiness rules

A successful download or CSV export does not make a dataset training-ready.

- Keep source, licence, geography, observation period, units, depth, measurement method and evidence type.
- Do not treat county production totals as farm-level yield, imports as direct county demand, price indices as transaction prices, or modelled rasters as field measurements.
- Do not invent target labels. Soil-property measurements alone do not label which crop performs best.
- Keep distinct laboratory methods and MIR calibrations identifiable; do not pool them as if interchangeable.
- The implemented geographic rule is evaluated across the complete source dataset (including its partitions) before chunked export: if that file contains Meru, export only Meru; if it contains no Meru but has records in the wider Eastern Region (Embu, Isiolo, Kitui, Machakos, Marsabit, Meru, Makueni and Tharaka-Nithi), export the regional records with `geography_tier=Eastern_fallback`. If neither is available or the geography audit fails, exclude the source from domain exports and retain it in the inventory. This is a per-source-dataset rule, not a row-by-row fallback within one source.
- Build train, validation and test splits with geographic and/or temporal separation. For market forecasting, use chronological backtesting.
- Fit preprocessing on training data only. Tune on validation data and evaluate the held-out test set once.
- Report per-crop and per-location performance, suitable regression/classification metrics, coverage, baselines, leakage checks and uncertainty.

The previous soil-empty failure was corrected by importing KCEP-CRAL. AfSIS is an additional public soil source; its rows are assigned counties spatially and then subjected to the same Meru-first/Eastern-fallback selection. The current GitHub notebook includes a region filter for all three domain exports; its results must be verified by a fresh Kaggle run. The latest executed run had zero duplicate record IDs; market and weather dates were complete (0% missing), and soil had 65.59% missing dates. Soil dates are contextual for static properties and are not automatically mandatory; weather/market dates are required for temporal modelling. The preparation notebook now uses explicit parsing fallbacks for `YYYYMMDD`, `YYYY-MM` and `YYYYMM`, and reports domain-specific date requirements. Missing dates must not be fabricated. Re-run the updated notebook and inspect source-level date gaps and coverage before training.

## Kaggle workflow

1. Open the Kaggle notebook and pull the latest `develop` version from GitHub.
2. Enable Internet in Notebook options for public-source downloads.
3. Run all cells from the beginning.
4. Inspect the source download log, source inventory, three domain diagnostics and source-level export log.
5. Confirm each source file uses the correct geography tier: Meru-only when Meru exists, otherwise Eastern fallback. Inspect county counts, `geography_tier`, excluded rows and the full-file geography audit. Confirm KAMIS collector status and headers, AfSIS georeference matches and evidence tags, and KCEP-CRAL county/coordinate coverage.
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
