# Project

Version 1 is done. From here I only update, fix and upgrade. What I built is in [CHANGELOG.md](CHANGELOG.md).

## Folders
- `frontend/`: the app
- `backend/notebooks/`: my three Kaggle notebooks
- `backend/scripts/`: code the notebooks fetch from GitHub `develop`
- `backend/tests/`, `frontend/checks/`: my checks

## Branches
- `main`: the release
- `develop`: where I work. I never delete it, because the Kaggle notebooks fetch their scripts from it.

## Checks
- In `frontend/`: `node checks/<name>.check.mjs`
- `python backend/tests/notebooks-check.py` (fits small test models on made-up data)
- `python backend/tests/soil-check.py` (needs `rasterio`)

Passing checks do not prove the app works. The new server files and the phone behaviour are still untried.

## Before release
1. Run the new notebook 3 on Kaggle, then schedule all three notebooks
2. Remove the bundled data from the app once the server files exist (I keep the backup copies until then)
3. Test on a real phone (county picker, location, 3D field)
4. Publish the app: set Settings > Pages > Source to "GitHub Actions", then run "Publish app" once. Open the live link and check it loads data from Hugging Face (service worker and offline mode are untried on the live address)

## Later
5. Fix the failing style check (`initial-value: 0px` in `styles/theme.css`)
6. Forecasts and market comparison beyond Meru
7. Test whether the older price years hurt the forecast
8. KAMIS prices without manual work (no server route found, see `backend/README.md`)

Also open:
- News does not refresh by itself
- Ask an expert: not implemented
- Crop ranges and planting months need an extension officer
