# Backend and modelling workflow

I use this folder for the data preparation, experiments and model evaluation that will eventually support Msimu. I currently run the notebooks in Kaggle and keep the notebook source and executed results in this repository.

## Notebook sequence

| Notebook | Purpose | Status |
|---|---|---|
| `01_crop_suitability_baseline.ipynb` | Compare initial crop-suitability classification models on the benchmark dataset | Initial benchmark |
| `02_crop_suitability_validation.ipynb` | Train candidate models, select using validation data, and evaluate once on a held-out test set | Evaluation workflow |
| `03_kenya_data_inventory.ipynb` | Discover and profile tabular datasets attached in Kaggle for the Kenya data work | Inventory stage |

I should run the notebooks in sequence where their outputs or assumptions depend on earlier work. The Kenya inventory is a separate data-audit step; it does not automatically download, clean, join or model the sources.

## Kaggle and GitHub workflow

I use **only the `develop` branch** for this work.

1. Pull the latest `develop` branch into Kaggle.
2. Attach the datasets required by the notebook.
3. Run all cells and inspect warnings, errors and outputs.
4. Save the executed notebook and push it back to `develop`.
5. Review the executed notebook from GitHub before changing the next stage.

I keep large raw datasets outside GitHub. The inventory notebook writes its reports under `/kaggle/working/artifacts/`; I can download those reports from Kaggle or retain them as notebook outputs when needed.

## Kenya data preparation

The initial geographical focus is Meru County, but I want the data structure to support expansion across Kenya. I expect to work with several complementary datasets:

- Rainfall and weather.
- Soil properties and soil maps.
- Crop production and agricultural statistics.
- Market prices and market metadata.
- Administrative boundaries and location references.

Before joining any sources, I check spatial coverage, dates, crop naming, units, resolution, provenance, licence and missingness. I distinguish field observations from gridded estimates and administrative aggregates. In particular, county or national production totals are not farm-level yield labels.

See [the data staging guide](data/README.md) for folder conventions and data-handling rules.

## Environment

The notebooks use Python and common data-science libraries, including pandas, NumPy and scikit-learn. Some analysis and visualisation cells may also use matplotlib and supporting file readers. I install any missing Kaggle packages in the notebook environment rather than assuming every runtime has the same dependencies.

## Current boundary

The existing crop benchmark is not Kenya-specific and does not establish real-world performance. The Kenya inventory is not a model. I will only move to Kenya-specific modelling after reviewing the available sources and confirming that the data can support the target prediction task.
