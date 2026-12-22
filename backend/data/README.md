# Kenya agricultural data staging

I am building a multi-source data foundation for Msimu. The first geographical focus is **Meru County, Kenya**, while the structure should allow me to add other counties without redesigning the workflow.

The aim is to bring together complementary information for crop suitability and market analysis. I will not assume that every source can be joined directly to every other source.

## Suggested directory structure

Keep source files grouped by source and preserve the original files:

```text
backend/data/
  README.md
  raw/
    kenya/
      chirps/
      weather/
      soil/
      production/
      knbs/
      market/
      boundaries/
      other/
  interim/
  processed/
  metadata/
```

The raw, interim and processed directories are staging conventions. Large datasets should normally live in Kaggle Datasets or another suitable storage location, not in Git.

## Candidate source families

| Data family | What I need it for | Examples to investigate |
|---|---|---|
| Rainfall and weather | Seasonal and growing-condition features | CHIRPS, Kenya Meteorological Department products, Kenya Agricultural Observatory Platform |
| Soil | Soil characteristics relevant to crop suitability | SoilGrids, Kenya SOTER/KENSOTER, locally measured soil data |
| Production and agriculture | Crop area, production and agricultural context | KNBS, Ministry of Agriculture and KALRO publications or datasets |
| Market | Historical prices by crop, market and date | Kenya Agri Atlas, market information systems and KNBS tables |
| Geography | Consistent county and sub-county references | Official administrative boundary datasets |

These are candidate sources, not a statement that all required records are already downloaded, accessible or suitable. I need to verify the actual files, coverage, licence and definitions before using them.

## Source manifest

For every dataset, I should record at least:

- Dataset ID and file name.
- Publisher, dataset title and source URL.
- Date accessed and version or publication date.
- Licence and redistribution conditions.
- Geographic coverage and spatial resolution.
- Time coverage, time zone and temporal resolution.
- Crop names or commodity definitions.
- Measurement units and collection method.
- Whether values are direct observations, administrative aggregates, interpolations or modelled estimates.
- Known limitations, missingness and quality flags.

A source manifest can be maintained as CSV or JSON under `metadata/`. I should preserve source identifiers through every transformation so that a processed feature can be traced back to its source.

## Data integration rules

Before joining datasets, I check:

1. **Geography:** county, sub-county, ward, market or grid-cell coverage must be understood. Similar place names do not guarantee matching boundaries.
2. **Time:** observation dates, reporting periods and seasonal definitions must align with the modelling target.
3. **Units:** rainfall, soil properties, production, yield and prices must use documented compatible units.
4. **Crop identity:** crop and commodity names, varieties, grades and market definitions must be mapped explicitly.
5. **Provenance and licence:** I must be able to identify where a value came from and whether I may use and redistribute it.
6. **Quality and uncertainty:** missing values, measurement methods, spatial resolution and uncertainty must be retained and assessed.

I will not treat gridded rainfall or soil estimates as direct farm measurements. I will not treat annual county or national production totals as farm-level yield labels. I will not infer farm profitability from crop prices alone; costs, yields, losses, transport and market access may also matter.

## Kaggle inventory notebook

I use [`03_kenya_data_inventory.ipynb`](../03_kenya_data_inventory.ipynb) to discover and profile supported tabular files attached to a Kaggle session. It currently checks CSV, Parquet, Excel and related tabular files in its configured input and staging locations.

The notebook creates:

- `kenya_dataset_inventory.json`
- `kenya_dataset_file_profiles.csv`

Both are written to `/kaggle/working/artifacts/`. The inventory reports file-level structure such as columns, data types, row counts, missingness and duplicate counts where readable. It is a first-pass structural audit, not a complete data-quality assessment. It does not automatically download external sources, decide whether datasets are compatible, merge data or train a model.

## Working process

I pull the latest `develop` branch into Kaggle, attach the source datasets, run the inventory notebook, inspect the resulting profiles and then push the executed notebook back to `develop`. I keep large raw files in Kaggle or an appropriate data store and commit documentation, code and manageable metadata to GitHub.

## Dataset collection for Notebook 03

Notebook 03 is designed to inspect multiple Kaggle inputs in one run. Attach the datasets together through Kaggle's **Add Input** panel; Kaggle exposes them under `/kaggle/input/<dataset-slug>/`. The notebook currently profiles CSV, Parquet and Excel tables, and inventories common geospatial formats (GeoTIFF, NetCDF, GeoJSON, Shapefile, GeoPackage and KML) for a later spatial-processing stage.

Prioritise these source families:

1. Rainfall: CHIRPS and, where available, Kenya Meteorological Department observations.
2. Climate: ERA5-Land or KMD temperature, humidity and related variables.
3. Soil: SoilGrids, ISRIC/Kenya SOTER or KALRO soil observations.
4. Crop production: KNBS/KALRO crop area, production and yield statistics.
5. Market prices: Kenya Agri Atlas, AgData Hub or KNBS market/farm-gate price series.
6. Farm input costs: seed, fertiliser, crop protection, labour, irrigation and transport costs.
7. Geography: official county, sub-county and ward boundaries.

Start with Meru County coverage, but retain Kenya-wide datasets where available. Keep every source file unchanged and document its publisher, source URL, download date, licence, geographic and temporal coverage, units, resolution, and whether values are observed, modelled or aggregated.

### Notebook 03 outputs

After running the notebook in Kaggle, review the generated files in `/kaggle/working/artifacts/`:

- `kenya_dataset_inventory.json` — full file inventory and provenance placeholders.
- `kenya_dataset_file_profiles.csv` — dimensions, missingness, duplicates, types and hashes.
- `kenya_dataset_role_summary.csv` — heuristic dataset-family suggestions and possible date/location/crop columns.
- `kenya_data_readiness.csv` — detected versus not-detected dataset families.
- `kenya_source_metadata_template.csv` — metadata register to complete for every source.

The role detector is only a starting point and must be reviewed. Notebook 03 does not automatically download from external portals, perform spatial extraction, merge datasets or train models. Those steps follow only after coverage, units, provenance and join compatibility have been checked.
