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
| `03_kenya_dataset_preparation` | price, shop price and rainfall datasets | weekly |
| `04a_build_crop_table` | crop needs table | when crops change |
| `04b_build_rain_table` | usual rain per county | monthly |
| `04c_train_market_model` | price forecast, the only model | weekly, after 03 |

## Data preparation

Notebook 03 builds price, shop price and rainfall datasets. To update prices, attach a new KAMIS export on Kaggle. Steps are in [backend/README.md](backend/README.md).

## Status

Msimu is under development. Treat advice as a guide until an extension officer has checked it.

## Data and licensing

Keep source provenance, geography, dates, units and licensing information. Do not treat county production as farm yield, trade as local demand, or indexed prices as observed transactions. Review each source's licence before redistribution.