# Project

Version 1 is complete on `develop`. Work from here is updates, fixes and upgrades.

## Folders
- `frontend/`: the app
- `backend/notebooks/`: the three Kaggle notebooks
- `backend/scripts/`: code the notebooks fetch from GitHub `develop`
- `backend/tests/`, `frontend/checks/`: checks

## Checks
- In `frontend/`: `node checks/<name>.check.mjs`
- `python backend/tests/notebooks-check.py`
- `python backend/tests/soil-check.py` (needs `rasterio`)

## Before release
- Run the new notebook 3 on Kaggle, then schedule all three notebooks
- Remove the bundled data copies once the server files exist
- Test on a real phone (county picker, location, 3D field)

## Later
- Fix the failing style check (`initial-value: 0px` in `styles/theme.css`)
- Forecasts and market comparison beyond Meru
- Test whether the older price years hurt the forecast
- KAMIS prices without manual work (no server route found)
- News does not refresh by itself
- Ask an expert: not implemented
- Crop ranges and planting months need an extension officer
