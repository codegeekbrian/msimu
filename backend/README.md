# Backend

On Kaggle I build, Hugging Face holds the files, and the app reads them.

| Order | Notebook | What it makes | What it needs |
|---|---|---|---|
| 1 | `1-prepare-data` | price, shop price and rainfall datasets | my KAMIS price file attached |
| 2 | `2-train-prices` | price model and forecasts | notebook 1 output (not the old `msimu-soil` copy), `HF_TOKEN` |
| 3 | `3-build-tables` | crop needs, rain, soil tiles, shop prices, market, season and score files | notebook 1 output, `HF_TOKEN` |

I schedule them weekly in that order, with internet on. I space the start times so each one finishes before the next begins. After the first scheduled week I check the dates in notebook 2's output, because I have not confirmed that Kaggle passes notebook 1's newest output along by itself.

When I change a notebook, I re-import it into Kaggle from GitHub. The scripts in `scripts/` are fetched from `develop` on each run.

## Updating wholesale prices

No server can reach KAMIS, so I do this by hand:

1. Download a new export from KAMIS.
2. Attach it to notebook 1, keeping the older files.
3. Run notebooks 1, 2 and 3.

When KAMIS is older than the monthly shop prices, notebook 2 estimates maize wholesale and labels it. The other crops cannot be estimated.

## Routes to KAMIS I tried

Fetching one row at a time does not help: the connection fails before any data is asked for.

| Route | Result |
|---|---|
| Kaggle, direct | timed out |
| GitHub Actions, direct | timed out |
| Google Apps Script | failed |
| Three relay services (jina, allorigins, codetabs) | failed |
| Google Translate proxy (from GitHub) | timed out |
| Wayback Machine (from GitHub) | errors |
| Mkulima Bora (similar columns) | address not found |
| amis.co.ke | redirects to a gambling site, never use |

Not tried: a small Kenyan web host running a scheduled fetch. It costs money and needs one-time setup.

## Add a crop

I add one entry in `frontend/data/crops.data.js`, push, then run notebook 3.

## Rules

- Keep sources, dates, units and licences.
- Forecasts are tested by date and used only if they beat the simple guesses.
- Credentials stay in Kaggle Secrets.
