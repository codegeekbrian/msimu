# Backend and modelling workflow

I use this folder for data preparation, experiments and model evaluation for Msimu. I run the notebooks in Kaggle and keep the notebook source and executed results in this repository.

## Notebook sequence

| Notebook | Purpose | Status |
|---|---|---|
| `01_crop_suitability_baseline.ipynb` | Compare initial crop-suitability classification models on the benchmark dataset | Initial benchmark |
| `02_crop_suitability_validation.ipynb` | Train candidate models, select using validation data, and evaluate once on a held-out test set | Evaluation workflow |
| `03_kenya_data_inventory.ipynb` | Discover, import and audit datasets from Kaggle, Hugging Face and registered public-file sources | Inventory stage |

Notebook 03 scans Kaggle inputs and staging folders, downloads selected public datasets within configured size limits, profiles tabular files and records source/download metadata. Hugging Face search results are discovery candidates only; they are not bulk-downloaded. The notebook uses a compatibility-friendly Hub search call and logs any source failures. It also suggests multiple possible roles per file, including drought risk, market prices, crop production, weather, soil, input costs and geography. These are heuristic suggestions that I review before modelling.

## Kaggle and GitHub workflow

I use **only the `develop` branch** for this work.

1. Pull the latest `develop` branch into Kaggle.
2. Enable Kaggle Internet so Notebook 03 can retrieve configured public datasets.
3. Run all cells and inspect the tables, download logs, warnings and errors.
4. To retain generated reports in Kaggle, select **Save Version → Save & Run All** and wait for the run to finish.
5. Open the saved notebook version and use its **Output** area to inspect or download files written under `/kaggle/working/`.
6. Push the executed notebook back to `develop` so I can inspect the actual outputs.

The notebook displays its summary tables and clickable report links directly in the editor. It also writes ordinary CSV/JSON reports directly under `/kaggle/working/`; these become outputs of the saved notebook version, not a separate Kaggle Dataset automatically. I keep large raw datasets outside GitHub.

## Kenya data preparation

The initial geographical focus is Meru County, with a data structure that can later expand across Kenya. I expect to work with several complementary sources:

- Kenya WFP food-price observations and Kenya price-index context.
- National and county crop-production statistics.
- NDMA county drought early-warning records.
- Kenya rainfall, weather, soil and input-cost sources as they are identified and validated.
- Public Kaggle farming datasets and broader regional/global datasets for ingestion tests only.

These starter datasets are not all Kenya-specific or farm-level. I use them to develop the pipeline, not to claim validated Kenyan prediction performance. County and national production totals are not farm-level yield labels. A price index is not the same as an observed market transaction price, and drought bulletins are not direct crop-yield measurements.

Before joining sources, I check geography, dates, crop naming, units, spatial and temporal resolution, provenance, licence and missingness. I do not merge datasets in the inventory stage.

## Environment

The notebooks use Python and common data-science libraries, including pandas, NumPy and scikit-learn. Supporting readers are installed in the Kaggle runtime when needed.

## Current boundary

The generic crop benchmark and exploratory datasets do not establish real-world performance in Kenya. The first goal is to build a reliable data pipeline, then separate exploratory experiments from Kenya-specific evaluation. I will not present non-Kenyan data as Kenyan ground truth.

### Download budgets and freshness checks

The Hugging Face importer currently uses ceilings of 500 MB per file, 1 GB per curated repository and 3 GB total per run, while preserving at least 2 GB free disk space. Repositories with unknown file sizes are skipped rather than downloaded blindly. The notebook records each repository's last-modified date, but this is a hub-update signal only; it does not prove that the underlying observations are recent. I check actual observation dates separately. Large satellite imagery and global archives remain discovery-only unless a defined modelling task justifies downloading them.
