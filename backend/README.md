# Backend

This folder contains the data-preparation and model-training notebooks for Msimu.

## Workflow

Kaggle builds, Hugging Face holds, the app reads. GitHub is for code history only.

| Notebook | Does | Output on Hugging Face | Run |
|---|---|---|---|
| 03 | reads your price files, downloads rainfall, ocean data and Meru shop prices | none (three datasets) | weekly |
| 04a | crop needs table | `tables/crops.json` | when crops change |
| 04b | usual rain per county | `tables/rain.json` | monthly |
| 04c | price forecast | `market/` model, `app/` files | weekly |

An area missing from a table falls back to its county, then the national average.

## Updating prices

KAMIS cannot be reached from Kaggle or GitHub, and no other source has current Meru wholesale prices.

1. Download a new export from KAMIS.
2. Attach it to notebook 03 as a Kaggle input. Keep the older files attached.
3. Run 03, then 04c.

If the KAMIS export is older than the FEWS NET shop prices (monthly), 04c estimates the wholesale price for crops
that pass its test (today: maize only) and labels it as estimated.

## Running on Kaggle

1. Re-import the notebook from GitHub `develop`.
2. Turn internet on; add the `HF_TOKEN` secret (04a, 04b, 04c).
3. Save & Run All.

## Checks

`python backend/tests/notebooks-check.py` runs notebooks 03, 04b and 04c on made-up data.

## Rules

- Keep sources, dates, units and licences. WFP and HDX data is CC BY-IGO.
- Price forecasts are tested by date, and used only if they beat the simple guesses.
- Credentials stay in Kaggle Secrets, never in GitHub.
