# Backend and modelling workflow

I use this folder for the data preparation, experiments and model evaluation that will eventually support Msimu. I currently run the notebooks in Kaggle and keep the notebook source and executed results in this repository.

## Notebook sequence

| Notebook | Purpose | Status |
|---|---|---|
| `01_crop_suitability_baseline.ipynb` | Compare initial crop-suitability classification models on the benchmark dataset | Initial benchmark |
| `02_crop_suitability_validation.ipynb` | Train candidate models, select using validation data, and evaluate once on a held-out test set | Evaluation workflow |
| `03_kenya_data_inventory.ipynb` | Discover, automatically import and audit datasets from Kaggle and Hugging Face, plus registered public file URLs | Inventory stage |

I should run the notebooks in sequence where their outputs or assumptions depend on earlier work. Notebook 03 is now multi-source: it retrieves curated public Kaggle datasets with `kagglehub`, retrieves selected public Hugging Face dataset repositories with `huggingface_hub`, searches the Hub for additional Kenya/East Africa/Africa candidates, and supports explicitly registered public CSV/Parquet/ZIP URLs from other providers. It scans `/kaggle/input/` and profiles discovered files. Gated/private sources are skipped and failures are logged.

## Kaggle and GitHub workflow

I use **only the `develop` branch** for this work.

1. Pull the latest `develop` branch into Kaggle.
2. Enable Kaggle Internet so Notebook 03 can retrieve configured public Kaggle and Hugging Face datasets (any existing `/kaggle/input/` datasets are also scanned).
3. Run all cells and inspect the download log, warnings, errors and outputs.
4. Save the executed notebook and push it back to `develop`.
5. Review the executed notebook from GitHub before changing the next stage.

I keep large raw datasets outside GitHub. The inventory notebook writes its reports under `/kaggle/working/artifacts/`; I can download those reports from Kaggle or retain them as notebook outputs when needed.

## Kenya data preparation

The initial geographical focus is Meru County, but I want the data structure to support expansion across Kenya. I expect to work with several complementary datasets:

- Kenya WFP food prices and historical crop-production records hosted on Hugging Face.
- Kenya national agricultural indicators and Africa-wide FAOSTAT producer prices for context.
- East African crop-advisory text for a separate knowledge track.
- Public Kaggle farming datasets, global production context and optional weather data for ingestion tests.

These starter datasets are not all Kenya-specific. I use them to prove the pipeline can ingest and process data, not to claim validated Kenyan prediction performance.

Before joining any sources, I check spatial coverage, dates, crop naming, units, resolution, provenance, licence and missingness. I distinguish field observations from gridded estimates and administrative aggregates. In particular, county or national production totals are not farm-level yield labels.

See [the data staging guide](data/README.md) for folder conventions and data-handling rules.

## Environment

The notebooks use Python and common data-science libraries, including pandas, NumPy and scikit-learn. Some analysis and visualisation cells may also use matplotlib and supporting file readers. I install any missing Kaggle packages in the notebook environment rather than assuming every runtime has the same dependencies.

## Current boundary

The existing crop benchmark and the initial Kaggle starter datasets do not establish real-world performance in Kenya. The first goal is to prove that the data pipeline runs end to end, then separate exploratory experiments from any Kenya-specific evaluation. I will not present non-Kenyan data as Kenyan ground truth.


### Download budgets and freshness checks

The Hugging Face importer is metadata-first and uses conservative download limits: 50 MB per file, 100 MB per repository and 250 MB total per notebook run. Repositories with unknown file sizes are skipped rather than downloaded blindly. The notebook records the Hub repository's last-modified date and flags stale/unknown repository updates. This is a repository freshness signal only; it does not prove that the underlying observations are recent. Review the data's own date coverage before modelling. Public Kaggle downloads are also limited by the configured per-source settings; large optional datasets remain disabled by default.
