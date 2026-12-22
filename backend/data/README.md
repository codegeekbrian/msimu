# Multi-source data workflow

I am building Msimu's data foundation from multiple public sources so I can test the end-to-end workflow without manually downloading files one by one. Notebook 03 supports Kaggle, Hugging Face Hub and registered public direct-file URLs.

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


## Hugging Face datasets added

Notebook 03 now retrieves selected public Hugging Face datasets and searches the Hub for additional Kenya/East Africa/Africa candidates. The initial curated list includes:

- [Kenya WFP food prices](https://huggingface.co/datasets/electricsheepafrica/africa-wfp-food-prices-for-kenya) — market prices by commodity, market and date.
- [Kenya Kisumu crop production](https://huggingface.co/datasets/electricsheepafrica/africa-kenya-kisumu-county-crop-production-data-2014-2016) — historical county production estimates and crop conditions; not Meru farm-level yield data.
- [Kenya World Bank agricultural indicators](https://huggingface.co/datasets/electricsheepafrica/africa-world-bank-agriculture-and-rural-development-indicators-for-kenya) — national context, not farm observations.
- [Africa FAOSTAT producer prices](https://huggingface.co/datasets/electricsheepafrica/africa-producer-prices-producer-price-lcu-tonne) — filter Kenya and verify units and crop definitions.
- [East African crop advisory](https://huggingface.co/datasets/gimmy256/ea-crop-advisory) — advisory text, not measured farm data.

Hugging Face search results are saved as discovery candidates and are not bulk-downloaded. The notebook skips gated/private repositories and applies a per-repository size limit. The optional public-file connector can retrieve a verified stable URL from another provider when registered in `PUBLIC_URL_DATASETS`; it does not bypass access controls.

New reports include `huggingface_download_log.csv`, `huggingface_discovery_candidates.csv` and `public_url_download_log.csv`. The existing Kaggle workflow and reports remain in place.


## Freshness and bandwidth policy

I do not download large datasets by default. Hugging Face imports are restricted to 50 MB per file, 100 MB per repository and 250 MB total per notebook run. Repositories with unknown file sizes are skipped. The importer records the Hub repository last-modified date and flags records whose repository metadata is older than two years or unknown. This is not a guarantee that the actual observations are up to date: I must inspect the dataset's date column and coverage period. I prefer small, relevant Kenya datasets over large global datasets. Kaggle's large optional weather download remains disabled unless explicitly enabled.


### Additional Kenya price-index dataset (not raw observed prices)

- [Kenya real-time prices](https://huggingface.co/datasets/electricsheepafrica/africa-kenya-real-time-prices) — a compact Kenya market-price index dataset with monthly time coverage shown through 2026-03-01 in the current Hub preview. It includes confidence/trust indicators and a `spatially_interpolated` field. Treat this as a derived/indexed signal, not as a replacement for the WFP market-price observations or live current prices. The notebook includes it in the curated metadata-first import list, subject to the file-size and total download caps.
