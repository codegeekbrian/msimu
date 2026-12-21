# Data contract

The app reads one JSON file (`DATA_URL` in `frontend/config/app.config.js`). The backend (Kaggle) will write it later.

Top level: `as_of` (YYYY-MM-DD), `market`, `unit`, `horizon_months`, `items`, optional `sample: true`.
Each item: `crop`, `now`, `baseline` (usual-pattern prices), `forecast` (list of `month`, `price`, `low`, `high`).

The app shows a note when the file is missing, malformed, older than `MAX_AGE_DAYS`, or marked sample.
Bad items are dropped, never shown.

Not implemented: live weather, buyers list, offline mode, land allocation, real data, backend.
