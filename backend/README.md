# Backend and modelling workflow

I use this folder for data preparation, model training, validation and testing for Msimu. I run the notebooks in Kaggle and keep notebook source and executed results on GitHub.

## Agreed ML architecture

**3 domain datasets → 3 independent ML models → 1 recommendation engine.**

- Soil dataset → crop-specific soil suitability model.
- Weather dataset → crop/season weather suitability model.
- Market dataset → market price and/or demand forecasting model.
- One deterministic recommendation engine combines the three model outputs and ranks candidate crops. It is not a fourth ML model.

The detailed dataset, target, output, evaluation and integration contracts are in [the ML architecture document](../docs/ml-architecture.md).

## Notebook sequence

| Notebook | Purpose |
|---|---|
| 01_crop_suitability_baseline.ipynb | Initial generic crop-label benchmark; not Kenyan ground-truth validation |
| 02_crop_suitability_validation.ipynb | Train candidate models, select on validation data and evaluate on a held-out test set for the generic benchmark |
| 03_kenya_dataset_preparation.ipynb | Collect and audit relevant Kenya/East Africa source datasets; export three independent domain CSVs and an auditable source inventory |

The next modelling notebooks will prepare and validate the three domain datasets and train the soil, weather and market models. All three model workflows must include training, validation and testing; we should run the complete workflow together rather than treating each model as an isolated manual sequence.

I keep the work on the develop branch only. Meru County is the first geographic priority, followed by the rest of Kenya and relevant East African records where they support regional training.

## Data scope

I collect the seven source-data families needed to construct the three domain datasets: weather, soil, location, crop history, agricultural production, market prices and market demand.

The source inventory includes Kenya WFP and FEWS NET market-price observations, Kenya price-index signals, CHIRPS subnational rainfall, NDMA drought context, HarvestStat crop statistics, Kisumu production history, UN Comtrade trade data and KNBS/AFA crop-production tables. Only reviewed price observations/index sources and reviewed weather sources are exported into the model-domain CSVs. HarvestStat, Kisumu production, national trade and KNBS/AFA production remain inventory/context records until their targets and geographic meaning are suitable for a distinct modelling task.

New source additions are registered in Notebook 03:
- KNBS National Agriculture Production Report 2025, covering 2020–2024 with county-level crop annexes.
- CHIRPS v3, covering 1981 to near-present at 0.05-degree resolution. The notebook registers the source but does not download the global archive.
- SoilHive OCP Kenya Cluster 1 and 2 (2024–2025) and Yara Kenya (2023). These datasets are access-restricted; I request permission rather than attempting to bypass access controls.
- SoilHive AfSIS layers and ISRIC SoilGrids as soil-map sources. Modelled raster values remain distinct from measured soil samples; SoilGrids' REST API is currently paused, so I use its stable bulk/WMS alternatives when a spatial extraction is needed.

The KNBS 2025 PDF is downloaded to the temporary Kaggle cache. SoilHive catalogue sample counts are not counted as downloaded training records. I check actual Meru coverage, date ranges, units, licence and measurement type before using any source.

## Three independent datasets and modelling inputs

Notebook 03 writes three separate CSVs directly into `/kaggle/working/`:
- `msimu_soil_dataset.csv`
- `msimu_weather_dataset.csv`
- `msimu_market_dataset.csv`

It also writes `kenya_dataset_inventory.json` with source-level provenance and independent full-file diagnostics for record-ID uniqueness and observation-date coverage. There is deliberately no unified training CSV and no cross-domain join. CSV and Parquet sources are streamed in chunks; JSONL is chunked where supported. Excel and JSON files may still be loaded as a whole. Each output preserves source rows and original columns, with standard metadata added for filtering and diagnosis. The exporter uses source-level curation rather than assigning domains from broad keyword matches. It first builds a complete ordered schema for each CSV, then writes every source against that same schema; this prevents column shifts when source files have different fields. Publisher split names and source row numbers are retained as provenance. Location-only files remain in the inventory until a defensible spatial-processing step is implemented.

These curated exports are source-domain datasets, not automatically model-ready. Target validity, units, geography, time coverage and leakage still require separate checks. HarvestStat records are limited to East African Community countries; Kenya-only experiments must filter `country_code == KE`. Kisumu production remains labelled as Kisumu-only, not Meru. Price indices and observed prices remain distinct evidence types. WFP `admin1` is mapped to county and `admin2` to sub-county; this mapping must be checked against the source codebook. FEWS `period_date` and price-index `dates` are recognized as observation-date fields. Annual trade years and HarvestStat harvest years/months are not fabricated into monthly observation dates.

## Current data-quality gate

The last Kaggle run committed before the latest exporter repairs completed without notebook exceptions, but it was not a valid dataset-quality pass: the soil CSV was empty, the market export had no usable observation dates in the audited sample and duplicate record IDs, and production/history sources were mixed into the market domain. I have repaired the notebook source on `develop` to address the CSV schema alignment, source classification, date aliases, WFP administrative mapping, Parquet chunking, source-row identity and full-file diagnostics. These changes are not yet reflected in Kaggle outputs until I pull and rerun the notebook.

The soil export is intentionally still empty until an accessible, documented soil-property source is added and processed. SoilGrids/SoilHive raster or polygon data needs a separate spatial extraction and evidence-type audit; an inventory entry is not a soil training row. I do not create soil records or crop-suitability labels to fill the file. No domain model should be trained from these exports until the rerun confirms schema integrity, valid targets, compatible units/geography and appropriate train/validation/test splits.

## Kaggle output workflow

1. Pull the latest develop branch into Kaggle.
2. Enable Internet for configured public dataset retrieval.
3. Run the notebook.
4. Select Save Version and retain the run outputs. Files written to /kaggle/working/ are then attached to that saved Kaggle notebook version and visible in its Output section.
5. Push the executed notebook back to develop so I can inspect the actual run outputs.

GitHub's editor can update notebook source, but it cannot write into a live Kaggle runtime or attach files to Kaggle's Output dashboard. The notebook creates those files during its Kaggle execution.

## Training and evaluation rules

The existing benchmark experiment used 2,200 generic records and achieved 99.70% validation accuracy and 99.39% held-out test accuracy. This is a benchmark result, not evidence of Kenyan farm-level performance.

For the new architecture, soil suitability, weather suitability and market forecasting are three separate supervised-learning tasks. Their targets must be independently defensible:
- Soil suitability requires crop-specific observed or independently validated soil-response labels.
- Weather suitability requires crop-season outcomes aligned to weather and geography.
- Market forecasting requires dated price/demand targets and chronological evaluation.

I do not treat county production totals as farm-level yield labels, price indices as observed transaction prices, or national imports as direct county demand. Training, validation and test sets must be created together with temporal and/or geographic separation to reduce leakage. Model comparisons use the same splits and report suitable metrics, not accuracy alone.

The future prediction workflow should load compact saved models and their required features. It should not reload the entire raw-source inventory or repeat dataset discovery for every prediction.
