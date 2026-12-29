# Data contract

The app reads these JSON files (`DATA_URLS` in `frontend/config/app.config.js`).

| File | Live source | Fallback |
|---|---|---|
| forecasts, history | Hugging Face `app/`, written by notebook 04c | `frontend/sample-data/` |
| prices | Hugging Face `app/`, written by notebook 04c | `frontend/prices.json` (`npm run prices`) |
| weather | Open-Meteo | none shown |
| news | `frontend/news.json` (`npm run news`) | none |

| File | Top level | Each item |
|---|---|---|
| forecasts | `as_of`, `market`, `unit`, `items` | `crop`, `now`, `baseline` (usual-pattern prices), `forecast` (list of `month`, `price`, `low`, `high`) |
| history | `as_of`, `market`, `unit`, `items` | `crop`, `months`, `prices` |
| prices | `as_of`, `market`, `unit`, `source`, `items` | `crop`, `price`, `date`, `place` |
| weather | `as_of`, `market`, `items` | `day`, `hi`, `lo`, `rain` |
| news | `as_of`, `items` | `tag`, `title`, `hours_ago` |

`as_of` is YYYY-MM-DD. `sample: true` is optional. `baseline` matches `forecast` in length, and `months` matches `prices`.

The app shows a note when a file is missing, malformed, older than `MAX_AGE_DAYS`, or marked sample.
Bad items are dropped, never shown.

`estimated: true` (prices and forecasts) means the wholesale price was worked out from the FEWS NET / NDMA shop price.
Notebook 04c does this only for crops whose estimate passes its test.

Live weather comes from Open-Meteo and replaces the weather file when it loads.

