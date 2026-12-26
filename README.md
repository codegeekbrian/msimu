# Msimu 🌱

Msimu is a machine-learning decision-support project for Kenyan farmers. It is being developed around three independent data and modelling tracks:

- **Soil:** soil properties and soil response.
- **Weather:** rainfall and other weather conditions.
- **Market:** historical prices and related agricultural market signals.

The three datasets remain separate. Models are trained and evaluated independently; a later recommendation layer can combine their predictions without merging the source datasets.

## Application

The frontend uses vanilla JavaScript, Tailwind CSS 4 and three.js.
- **Crop suitability:** assess which crops may be suitable under observed soil, weather and agronomic conditions.
- **Market analysis:** study historical market prices and related information to estimate possible price trends and returns, with uncertainty clearly communicated.
## What works
- **Home:** season ring, what to plant, your crops and weather
- **Forecast:** sample price forecasts and history, with search, filter and sort
- **Feed:** weather and news
- **Farm (Shamba):** 3D field plan, calendar, earnings and records
- **Weather:** live from Open-Meteo (free tier is non-commercial), says unavailable if it fails

\`\`\`bash
cd frontend
npm install
npm start
\`\`\`

Open \`http://localhost:8000\`.

## Backend workflow

| Path | Purpose |
|---|---|
| \`backend/01_crop_suitability_baseline.ipynb\` | Initial crop-classification benchmark |
| \`backend/02_crop_suitability_validation.ipynb\` | Benchmark validation and testing |
| \`backend/03_kenya_dataset_preparation.ipynb\` | Prepare the three independent Kenya datasets |
| \`backend/04a_train_soil_model.ipynb\` | Soil model training |
| \`backend/04b_train_weather_model.ipynb\` | Weather model training with baseline-gated evaluation |
| \`backend/04c_train_market_model.ipynb\` | Market price forecasting with source/currency-aware evaluation |
| \`backend/data/\` | Data source and staging notes |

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

The weather and market training notebooks save validation/test score tables, test breakdowns, warning JSON, feature schemas, model metadata and latest input rows under \`/kaggle/working/models/\`. They upload a model only when it beats the simple baselines on validation and held-out test; rejected candidates still leave downloadable reports.

Files are written to \`/kaggle/working/exports/\`. The notebook does not join the three domains or train models. iSDAsoil uses `ISDASOIL_USERNAME` and `ISDASOIL_PASSWORD` when coordinate columns are available. NASA POWER uses bounded coordinates supplied by selected weather inputs and records when no usable coordinates are available.

Use \`develop\` as the working branch. Save the executed Kaggle notebook version with outputs, then push the executed notebook back to \`develop\` for review.

## Status

Msimu is under development. The initial crop benchmark is not field validation. Soil suitability, weather response and market forecasts require independent evaluation on appropriate Kenyan data before their outputs are used for farm decisions.

## Data and licensing

Keep source provenance, geography, dates, units and licensing information. Do not treat county production as farm yield, trade as local demand, or indexed prices as observed transactions. Review each source's licence before redistribution.