# Backend and modelling workflow

I use this folder for data preparation, model training, validation and testing for Msimu. I run the notebooks in Kaggle and keep notebook source and executed results on GitHub.

## Notebook sequence

| Notebook | Purpose |
|---|---|
| `01_crop_suitability_baseline.ipynb` | Initial crop-suitability benchmark |
| `02_crop_suitability_validation.ipynb` | Train candidate models, select on validation data and evaluate on a held-out test set |
| `03_kenya_data_inventory.ipynb` | Collect and audit the relevant Kenya/East Africa datasets used to prepare modelling inputs |

I keep the work on the `develop` branch only. Meru County is the first geographic priority, followed by the rest of Kenya and relevant East African records where they support regional training.

## Data scope

I collect only the seven required families: weather, soil, location, crop history, agricultural production, market prices and market demand.

The current collection includes Kenya WFP market-price observations, Kenya price-index signals, CHIRPS subnational rainfall, NDMA drought context, HarvestStat crop statistics, Kisumu production history, UN Comtrade trade data and KNBS/AFA crop-production tables. The FEWS NET Kenya monthly staple-price repository is now included in the curated Hugging Face import list.

New source additions are registered in Notebook 03:
- KNBS National Agriculture Production Report 2025, covering 2020–2024 with county-level crop annexes.
- CHIRPS v3, covering 1981 to near-present at 0.05-degree resolution. The notebook registers the source but does not download the global archive.
- SoilHive OCP Kenya Cluster 1 and 2 (2024–2025) and Yara Kenya (2023). These datasets are access-restricted; I request permission rather than attempting to bypass access controls.
- SoilHive AfSIS layers and ISRIC SoilGrids as soil-map sources. Modelled raster values remain distinct from measured soil samples; SoilGrids' REST API is currently paused, so I use its stable bulk/WMS alternatives when a spatial extraction is needed.

The KNBS 2025 PDF is downloaded to the temporary Kaggle cache. SoilHive catalogue sample counts are not counted as downloaded training records. I check actual Meru coverage, date ranges, units, licence and measurement type before using any source.

## Unified data and modelling inputs

Notebook 03 writes `msimu_kenya_unified_dataset.csv` and `kenya_dataset_inventory.json` directly into `/kaggle/working/`. It keeps raw source downloads and intermediate files under `/kaggle/temp/msimu_cache/`.

The unified CSV is an auditable source-row table, not a joined training matrix. It preserves source fields and source provenance. HarvestStat records are limited to East African Community countries before merging; I filter `country_code == KE` for Kenya-only experiments. The derived `crop_yield_ml.csv` export is excluded from the unified table to avoid double-counting the underlying HarvestStat data. Kisumu production records remain labelled as Kisumu-only data, not Meru observations. Price indices, observed prices, county production totals and trade proxies remain distinct evidence types.

## Kaggle output workflow

1. Pull the latest `develop` branch into Kaggle.
2. Enable Internet for configured public dataset retrieval.
3. Run the notebook.
4. Select **Save Version** and retain the run outputs. Files written to `/kaggle/working/` are then attached to that saved Kaggle notebook version and visible in its Output section.
5. Push the executed notebook back to `develop` so I can inspect the actual run outputs.

GitHub's editor can update notebook source, but it cannot write into a live Kaggle runtime or attach files to Kaggle's Output dashboard. The notebook creates those files during its Kaggle execution.

## Training and evaluation rules

The existing benchmark experiment used 2,200 generic records and achieved 99.70% validation accuracy and 99.39% held-out test accuracy. This is a benchmark result, not evidence of Kenyan farm-level performance.

For Kenya-specific modelling, I keep separate tasks for crop suitability, yield prediction and market price/demand prediction. I do not treat county production totals as farm-level yield labels, price indices as observed transaction prices, or national imports as direct county demand. Training, validation and test sets must be created together with temporal and/or geographic separation to reduce leakage. Model comparisons use the same splits and report suitable metrics, not accuracy alone.

The future prediction workflow should load a saved compact model and its required features. It should not reload the entire raw-source inventory or repeat dataset discovery for every prediction.
