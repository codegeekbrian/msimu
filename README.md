# Msimu 🌱

Msimu helps Kenyan farmers, starting with Meru: price estimates, crop water advice and weather.

## Application

The frontend uses vanilla JavaScript, Tailwind CSS 4 and three.js.
- **Crop water and soil advice:** what a crop needs against the usual rain, from data tables.
- **Price estimates:** from one model on historical market prices. They do not predict sharp swings.
## What works
- **Home:** season ring, what to plant, your crops and weather
- **Forecast:** price estimates and history (samples until notebook 04c has run), with search, filter and sort
- **Feed:** weather and news
- **Farm (Shamba):** 3D field plan, calendar, earnings and records
- **Weather:** live from Open-Meteo (free tier is non-commercial), says unavailable if it fails

\`\`\`bash
cd frontend
npm install
npm start
\`\`\`

Open \`http://localhost:8000\`.

## How data reaches the app

Kaggle builds, Hugging Face holds, the app reads. GitHub is for code history only.

| Notebook | Makes | Run |
|---|---|---|
| `03_kenya_dataset_preparation` | datasets and new KAMIS prices | weekly |
| `04a_build_crop_table` | crop needs table | when crops change |
| `04b_build_rain_table` | usual rain per county | monthly |
| `04c_train_market_model` | price forecast, the only model | weekly, after 03 |

## Dataset preparation

Run notebook 03 on Kaggle with Internet enabled. It downloads only the configured public Hugging Face sources and reads only Kaggle datasets explicitly listed in `KAGGLE_DATASET_ALLOWLIST`. Other attached datasets are skipped without opening their tables. It preserves source columns and provenance and exports:

- \`msimu_soil_dataset.csv\`
- \`msimu_weather_dataset.csv\`
- \`msimu_market_dataset.csv\`
- \`manifest.json\` with source inventory, row counts, errors and checksums
- \`source_inventory.csv\` and \`source_inventory.json\`
- \`domain_column_inventory.csv\` and \`dataset_schema.json\`
- \`selected_inputs.json\` and \`collection_warnings.json\`

The version-controlled source and schema reference is \`backend/data/msimu_source_catalog.json\`. Runtime inventories, schemas, row counts and warnings are generated in Kaggle outputs; large raw datasets are not committed to GitHub.

Notebook 04c saves score tables and warnings under `/kaggle/working/models/`.

Files are written to \`/kaggle/working/exports/\`. The notebook does not join the three domains or train models. iSDAsoil uses `ISDASOIL_USERNAME` and `ISDASOIL_PASSWORD` when coordinate columns are available. NASA POWER uses bounded coordinates supplied by selected weather inputs and records when no usable coordinates are available.

Use \`develop\` as the working branch. Save the executed Kaggle notebook version with outputs, then push the executed notebook back to \`develop\` for review.

## Status

Msimu is under development. Treat advice as a guide until an extension officer has checked it.

## Data and licensing

Keep source provenance, geography, dates, units and licensing information. Do not treat county production as farm yield, trade as local demand, or indexed prices as observed transactions. Review each source's licence before redistribution.