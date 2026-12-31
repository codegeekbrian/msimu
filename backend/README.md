# Backend

Kaggle builds, Hugging Face holds, the app reads.

| Order | Notebook | Makes | Needs |
|---|---|---|---|
| 1 | `1-prepare-data` | price, shop price and rainfall datasets | your KAMIS price file |
| 2 | `2-train-prices` | price model and forecasts | notebook 1 output, `HF_TOKEN` |
| 3 | `3-build-tables` | crop needs, rain, soil tiles, shop prices, market, season and score files | notebook 1 output, `HF_TOKEN` |

Schedule them weekly in that order, with internet on.

A changed notebook must be re-imported into Kaggle from GitHub. Scripts in `scripts/` are fetched from `develop` on each run.

## Updating wholesale prices

KAMIS cannot be reached from a server, so this is by hand:

1. Download a new export from KAMIS.
2. Attach it to notebook 1, keeping the older files.
3. Run notebooks 1, 2 and 3.

When KAMIS is older than the monthly shop prices, notebook 2 estimates maize wholesale and labels it.

## Add a crop

One entry in `frontend/data/crops.data.js`, push, then run notebook 3.

## Rules

- Keep sources, dates, units and licences.
- Forecasts are tested by date and used only if they beat the simple guesses.
- Credentials stay in Kaggle Secrets.
