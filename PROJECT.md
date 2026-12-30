# Msimu

Price estimates, crop water advice and weather for Meru farmers.

## Run
`cd frontend`, then `npm install` and `npm start` -> http://localhost:8000
Checks: `node checks/<name>.check.mjs` and `python backend/tests/notebooks-check.py`

## How data flows
Kaggle builds, Hugging Face holds, the app reads. GitHub is for code history only.

| Notebook | Makes | Run |
|---|---|---|
| `1-prepare-data` | price, shop price and rainfall datasets | weekly |
| `2-train-prices` | price forecast, the only model | weekly, after notebook 1 |
| `3-build-tables` | crop needs and usual rain tables | monthly, and after adding a crop |

## Add a crop
One entry in `frontend/data/crops.data.js`, push, then run notebook 3.

## Open
- Import the three notebooks on Kaggle (`HF_TOKEN` in Secrets), run notebook 3, then set the schedules
- Advice screen not yet checked in a browser
- Soil "Not sure" skips the soil check
- Crop ranges and planting months need an extension officer
- Ask an expert: not implemented
