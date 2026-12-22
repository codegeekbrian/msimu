# Kaggle-first data workflow

I am using Kaggle datasets as the starting point for Msimu so I can test the end-to-end data workflow without manually downloading files from multiple external websites.

The initial geographic goal remains **Meru County, Kenya**, with a structure that can later expand across Kenya. However, I will not describe a dataset as Kenyan ground truth unless its publisher, geographic coverage, measurement method and licence support that claim.

## Kaggle datasets used for the first proof of concept

Notebook 03 automatically attempts to retrieve these public Kaggle datasets with `kagglehub`:

| Dataset | What I use it to test | Limitation |
|---|---|---|
| [Smart Farming Data 2024 (SF24)](https://www.kaggle.com/datasets/datasetengineer/smart-farming-data-2024-sf24) | Tabular ingestion and crop-feature processing using soil nutrient and environmental variables | Described as California data; exploratory only, not Kenyan ground truth |
| [Who Eats the Food We Grow?](https://www.kaggle.com/datasets/dorbicycle/world-foodfeed-production) | Historical, country-level agricultural production data and trend handling | Global, aggregated and historical; not farm-level yield labels |
| [NOAA GSOD](https://www.kaggle.com/datasets/noaa/gsod) | Optional test of daily station-weather ingestion | Large global dataset; disabled by default and must be filtered for actual Kenyan station coverage |

The first two are the default starter downloads. NOAA GSOD is optional because of its size. The dataset list is maintained in one cell in Notebook 03.

These datasets are enough to test whether the ingestion, profiling and feature-processing workflow runs. They do **not** establish that the model predicts Kenyan farm outcomes accurately. I will keep exploratory results separate from Kenya-specific evaluation.

## How the notebook works

I run [Notebook 03](../03_kenya_data_inventory.ipynb) in Kaggle:

1. Enable Internet in the Kaggle notebook settings so `kagglehub` can retrieve public datasets.
2. Run all cells. The notebook attempts to download the configured Kaggle datasets automatically.
3. It also scans datasets already attached under `/kaggle/input/`, so existing Kaggle inputs are included without changing the code.
4. It profiles supported CSV, Parquet and Excel files and inventories common geospatial formats.
5. It writes audit reports to `/kaggle/working/artifacts/`.

If internet access is unavailable or a Kaggle dataset cannot be retrieved, the notebook records the error and continues with any attached inputs. I should not need to manually download each public dataset. Large optional datasets are disabled by default.

## Generated reports

- `kenya_dataset_inventory.json` — discovered files, download log, role suggestions and readiness summary.
- `kenya_dataset_file_profiles.csv` — dimensions, missingness, duplicates, data types and file hashes.
- `kenya_dataset_role_summary.csv` — heuristic role suggestions and possible date, location and crop columns.
- `kenya_data_readiness.csv` — detected versus not-detected dataset families.
- `kenya_source_metadata_template.csv` — metadata register for source details that need verification.
- `kaggle_download_log.csv` — success/failure record for automatic Kaggle downloads.

## Data interpretation rules

I distinguish:
- Farm-level observations from county/national aggregates.
- Measured soil/weather values from gridded or modelled estimates.
- Historical production statistics from individual farm yield labels.
- Crop suitability from profitability.

I do not merge datasets just because they contain a crop name or a location. Before modelling, I check units, geography, time periods, crop definitions, source provenance, licence and missingness. Market prices alone are not profit: costs, yields, losses, transport and market access can also matter.

## GitHub and Kaggle workflow

I use **only the `develop` branch** for this work. I pull the latest `develop` notebook into Kaggle, run it, inspect the generated reports and outputs, then push the executed notebook back to `develop`. Large raw datasets stay in Kaggle rather than GitHub.
