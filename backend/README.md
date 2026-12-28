# Backend

This folder contains the data-preparation and model-training notebooks for Msimu.

## Workflow

Three independent datasets feed three independently trained models. A deterministic recommendation engine combines their predictions; it is not a fourth model.

| Dataset | Model |
|---|---|
| `msimu_soil_dataset.csv` | Soil response / suitability |
| `msimu_weather_dataset.csv` | Weather and crop-season response |
| `msimu_market_dataset.csv` | Market price forecasting |

Keep the datasets separate. Do not create a unified CSV or join unrelated records.

## Notebooks

- `03_kenya_dataset_preparation.ipynb` — collect and prepare the three Kenya datasets.
- `04c_train_market_model.ipynb` — market model training, validation and testing.

## Data rules

- Preserve source records, original columns, dates, units, locations, licences and provenance.
- Do not discard non-empty sources solely because county or location data is missing. Preserve the source geography.
- Keep measured, reported, satellite-derived, modelled and aggregated data distinguishable.
- Do not invent labels. Soil and weather features need defensible crop-outcome targets for supervised learning.
- Do not treat county production as farm yield, or trade as local demand.
- Use geographic and/or temporal holdouts where appropriate. Market forecasts require chronological testing.
- Fit preprocessing on training data only; use validation for model selection and the test set for final evaluation.

## Kaggle and GitHub

1. Pull the latest notebook from GitHub `develop`.
2. Run the notebook in Kaggle with Internet enabled when public downloads are needed.
3. Save a Kaggle Version with outputs retained.
4. Review the three CSVs and `manifest.json` in the saved output.
5. Push the executed notebook to `develop` for review.

Notebook 03 writes outputs to `/kaggle/working/` and temporary downloads to `/kaggle/temp/msimu_hf_cache/`. A GitHub edit does not update an existing Kaggle Output; rerun and save a new version.

## Checks

`python backend/tests/notebooks-check.py` runs the training notebooks on made-up data.

## Model release

Train and evaluate each model independently. Publish only compact inference artefacts after held-out testing and licence review. Keep credentials in Kaggle Secrets, never in GitHub. The farmer-facing app should call the hosted prediction API rather than download datasets or model files.

## How data reaches the app

Kaggle builds, Hugging Face holds, the app reads. GitHub is for code history only.

| Notebook | Output on Hugging Face | Run |
|---|---|---|
| 03 | none (datasets for the next three, plus new KAMIS prices) | weekly |
| 04a | `tables/crops.json` | when crops change |
| 04b | `tables/rain.json` | monthly |
| 04c | `app/` price forecasts, history, prices | weekly |

An area missing from a table falls back to its county, then the national average.
