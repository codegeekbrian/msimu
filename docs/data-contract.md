# Data contract

The app reads four JSON files (`DATA_URLS` in `frontend/config/app.config.js`), currently from `frontend/sample-data/`. The backend (Kaggle) will write them later.

| File | Top level | Each item |
|---|---|---|
| forecasts | `as_of`, `market`, `unit`, `items` | `crop`, `now`, `baseline` (usual-pattern prices), `forecast` (list of `month`, `price`, `low`, `high`) |
| history | `as_of`, `market`, `unit`, `items` | `crop`, `months`, `prices` |
| weather | `as_of`, `market`, `items` | `day`, `hi`, `lo`, `rain` |
| news | `as_of`, `items` | `tag`, `title`, `hours_ago` |

`as_of` is YYYY-MM-DD. `sample: true` is optional. `baseline` matches `forecast` in length, and `months` matches `prices`.

The app shows a note when a file is missing, malformed, older than `MAX_AGE_DAYS`, or marked sample.
Bad items are dropped, never shown.

Live weather comes from Open-Meteo and replaces the weather file when it loads.

Not implemented: buyers list, offline mode, automatic land allocation (the planner is manual), real data, backend.
