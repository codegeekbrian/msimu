# Kenya agricultural data staging

This folder documents how source data should be staged for the Kenya-focused modelling work.

## Initial focus
Meru County, Kenya, with a data model that can expand to all 47 counties.

## Suggested source folders
- `raw/kenya/chirps/` — rainfall source files or extracted time series
- `raw/kenya/soil/` — SoilGrids / Kenya SOTER products and metadata
- `raw/kenya/knbs/` — production and agricultural statistics
- `raw/kenya/market/` — market prices and market metadata
- `raw/kenya/boundaries/` — administrative boundaries and boundary metadata

## Rules
1. Keep original source files unchanged.
2. Do not commit large raw datasets to GitHub. Use Kaggle Datasets or an appropriate data store.
3. Keep a source manifest with publisher, dataset title, URL, access date, licence, coverage, units, resolution and limitations.
4. Do not merge datasets until geography, time, crop identity and units are compatible.
5. Distinguish direct observations from gridded/modelled estimates and annual aggregates.
6. Never treat annual national/county production totals as farm-level yield labels.

Run `backend/03_kenya_data_inventory.ipynb` in Kaggle after attaching the datasets. It inventories supported tabular files and writes structural profiles to `/kaggle/working/artifacts/`.
