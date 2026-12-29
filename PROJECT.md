# Msimu

Price estimates, crop water advice and weather for Meru farmers.

## Run
`cd frontend`, then `npm install` and `npm start` -> http://localhost:8000
Checks: `node checks/<name>.check.mjs` and `python backend/tests/notebooks-check.py`

## How data flows
Kaggle builds, Hugging Face holds, the app reads. GitHub is for code history only.

| Notebook | Makes | Run |
|---|---|---|
| `03_kenya_dataset_preparation` | price, shop price and rainfall datasets | weekly |
| `04a_build_crop_table` | crop needs table | when crops change |
| `04b_build_rain_table` | usual rain per county | monthly |
| `04c_train_market_model` | price forecast, the only model | weekly, after 03 |

## Add a crop
One entry in `frontend/data/crops.data.js`, push, then run 04a.

## Open
- Run the notebooks on Kaggle (`HF_TOKEN` in Secrets), then set the schedule
- Price forecasts are samples until 04c has uploaded
- Advice screen not yet checked in a browser
- Soil "Not sure" skips the soil check
- Crop ranges and planting months need an extension officer
- Ask an expert: not implemented
