# Msimu 🌱

I am building Msimu as a machine-learning decision-support system for farmers in Kenya. The goal is to help farmers compare crop options using relevant agricultural and market information, understand the conditions behind a recommendation, and assess possible market returns without presenting estimates as certainties.

## Project direction

I am starting with **Meru County** and designing the data workflow so it can expand to other counties in Kenya.

The work has two connected tracks:

- **Crop suitability:** assess which crops may be suitable under observed soil, weather and agronomic conditions.
- **Market analysis:** study historical market prices and related information to estimate possible price trends and returns, with uncertainty clearly communicated.
## What works
- **Home:** your crops, weather and crop ideas (you pick what shows)
- **Forecast:** sample price forecasts and history, with search, filter and sort
- **Feed:** weather and news
- **Planner:** split your land between crops in a 3D field and see the spread score
- **Weather:** live from Open-Meteo (free tier is non-commercial), with sample data if it fails

## Tech
Vanilla JS modules and Tailwind CSS 4. three.js (kept in `frontend/vendor/`) draws the planner field. Planned: Python models on Kaggle.

## Run
```bash
cd frontend
npm install
npm start                  # builds, then serves this folder
```
Open http://localhost:8000 (opening `index.html` as a file will not work).

Suitability and profitability are different questions. A crop may be agronomically suitable without being the most profitable option. I will keep those outputs separate and combine them only when the underlying data supports it.

## Repository structure

| Path | Purpose |
|---|---|
| `backend/01_crop_suitability_baseline.ipynb` | Initial crop-classification benchmark |
| `backend/02_crop_suitability_validation.ipynb` | Train/validation/test evaluation workflow |
| `backend/03_kenya_data_inventory.ipynb` | Multi-source discovery, import and structural audit of Kenya/East Africa datasets |
| `backend/data/` | Data staging guidance and source organisation |
| `backend/README_ml.md` | Notes on the initial crop-suitability experiment |
| `docs/data-contract.md` | Current frontend data contract |
| `frontend/` | Frontend application |

## Current status

- I have completed an initial benchmark using the public `Crop_recommendation.csv` dataset.
- I have added a separate validation workflow with training, validation and held-out test partitions.
- I am now preparing a multi-source Kenya data foundation, initially focused on Meru County.
- The multi-source data inventory notebook retrieves selected public Kaggle and Hugging Face datasets, searches for additional Kenya/East Africa/Africa candidates, scans attached Kaggle inputs and audits files. It does not automatically merge sources or certify datasets for Kenya-specific modelling.

The benchmark dataset is not evidence of performance on Kenyan farms. Its results are a starting point for experimentation, not a field-validated recommendation.

## Data approach

I plan to work with multiple complementary sources, potentially including:

- Rainfall and weather observations or gridded estimates.
- Soil properties and soil maps.
- Crop production and agricultural statistics.
- Historical market prices and market metadata.
- Administrative boundaries and location reference data.

I will preserve each source's provenance, licence, coverage, units, time period and spatial resolution. I will only combine datasets after checking that their geography, dates, crop definitions and measurement units are compatible. Modelled or gridded estimates will remain distinguishable from direct field observations.

Notebook 03 supports Kaggle, Hugging Face Hub and registered public direct-file URLs. See [the data staging guide](backend/data/README.md) and [the backend workflow](backend/README.md).

## Working workflow

I use GitHub's `develop` branch as the working branch and Kaggle to run notebooks:

1. I pull the latest `develop` branch into Kaggle.
2. I attach the relevant datasets and run the notebook.
3. I push the executed notebook, including its outputs, back to `develop`.
4. I review the outputs, errors and evaluation results before making the next changes.

Large raw datasets should stay in Kaggle Datasets or another suitable data store rather than being committed to this repository.

## Important limitations

Msimu is under development. It does not yet provide field-validated crop recommendations or reliable farm-level profit forecasts. Any future estimates will need transparent assumptions, uncertainty ranges, independent evaluation and local agronomic review.

## License

The repository licence and the licences of individual datasets govern reuse. Dataset licences must be checked separately before redistribution.
