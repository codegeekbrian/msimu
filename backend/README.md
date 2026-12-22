# Backend and modelling workflow

I use this folder for data preparation, experiments and model evaluation for Msimu. I run the notebooks in Kaggle and keep the notebook source and executed results in this repository.

## Notebook sequence

| Notebook | Purpose | Status |
|---|---|---|
| `01_crop_suitability_baseline.ipynb` | Compare initial crop-suitability classification models on the benchmark dataset | Initial benchmark |
| `02_crop_suitability_validation.ipynb` | Train candidate models, select using validation data, and evaluate once on a held-out test set | Evaluation workflow |
| `03_kenya_data_inventory.ipynb` | Discover, import and audit datasets from Kaggle, Hugging Face and registered public-file sources | Inventory stage |

Notebook 03 now searches and collects only datasets needed for the farmer decision system. Its seven permitted data families are weather, soil, location, crop history, agricultural production, market prices and market demand. Meru County is the first geographic priority. Kaggle, Hugging Face, GitHub, Kenya government portals, research repositories and public geospatial registries are searched only for those topics; unrelated generic or synthetic agriculture datasets are excluded. Relevant leads now include KAMIS, the Kenya Agricultural Observatory, ICPAC soil layers, HarvestStat Africa, CHIRPS rainfall, AFA county statistics and selected Kenya crop census repositories. Discovery candidates are not automatically treated as training data.

## Kaggle and GitHub workflow

I use **only the `develop` branch** for this work.

1. Pull the latest `develop` branch into Kaggle.
2. Enable Kaggle Internet so Notebook 03 can retrieve configured public datasets.
3. Run all cells and inspect the tables, download logs, warnings and errors.
4. To retain generated reports in Kaggle, select **Save Version → Save & Run All** and wait for the run to finish.
5. Open the saved notebook version and use its **Output** area to inspect or download files written under `/kaggle/working/`.
6. Push the executed notebook back to `develop` so I can inspect the actual outputs.

The notebook combines all readable tabular sources into **one file: `msimu_kenya_unified_dataset.csv`**, saved directly under `/kaggle/working/`. The file uses shared columns for date, county, location, crop, commodity, weather/soil/production/price/demand values and units. It also keeps source identity and original source fields (prefixed `source__`) so differing schemas are not discarded. Fields that a source does not provide remain blank. The CSV contains all rows from readable CSV inputs (processed in chunks); non-CSV tabular files are read and appended. Raster/vector files are inventoried separately and are not yet converted into observations. I keep large raw datasets outside GitHub.

## Kenya data preparation

The initial geographical focus is Meru County, with a data structure that can later expand across Kenya. I expect to work with several complementary sources:

- Kenya WFP food-price observations and Kenya price-index context.
- National and county crop-production statistics.
- NDMA county drought early-warning records.
- Kenya rainfall, weather, soil and input-cost sources as they are identified and validated.
- Public Kaggle farming datasets and broader regional/global datasets for ingestion tests only.

These starter datasets are not all Kenya-specific or farm-level. I use them to develop the pipeline, not to claim validated Kenyan prediction performance. County and national production totals are not farm-level yield labels. A price index is not the same as an observed market transaction price, and drought bulletins are not direct crop-yield measurements.

Before modelling, I check geography, dates, crop naming, units, spatial and temporal resolution, provenance, licence and missingness in the unified file. A shared CSV schema makes records easier to inspect and filter; it does not mean that different measurements are interchangeable or that every row is suitable for every model.

## Environment

The notebooks use Python and common data-science libraries, including pandas, NumPy and scikit-learn. Supporting readers are installed in the Kaggle runtime when needed.

## Current boundary

The farmer-facing system should answer five questions: which crops suit a specific location; what to plant in a particular season; expected yield; which crops show strong market demand; and what price may be received around harvest. Each dataset must support at least one of these questions and one of the seven data families. I will not present non-Kenyan data as Kenyan ground truth, county production totals as farm-level yields, price indices as observed transactions, or trade volumes as direct local demand.

### Download budgets and freshness checks

The Hugging Face importer currently uses ceilings of 500 MB per file, 1 GB per curated repository and 3 GB total per run, while preserving at least 2 GB free disk space. Repositories with unknown file sizes are skipped rather than downloaded blindly. The notebook records each repository's last-modified date, but this is a hub-update signal only; it does not prove that the underlying observations are recent. I check actual observation dates separately. Large satellite imagery and global archives remain discovery-only unless a defined modelling task justifies downloading them.
