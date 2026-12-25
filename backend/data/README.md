# Dataset sources

Notebook 03 prepares three independent datasets:

- \`msimu_soil_dataset.csv\`
- \`msimu_weather_dataset.csv\`
- \`msimu_market_dataset.csv\`

It scans supported tabular files attached to Kaggle and downloads the configured public Hugging Face datasets. Source rows are preserved and appended only within their assigned domain. No cross-domain joins or county-only row filters are applied.

## Configured Hugging Face sources

| Source | Dataset |
|---|---|
| Subnational rainfall | \`electricsheepafrica/africa-ken-rainfall-subnational\` |
| WFP Kenya food prices | \`electricsheepafrica/africa-wfp-food-prices-for-kenya\` |
| FEWS NET Kenya staple prices | \`electricsheepafrica/africa-fewsnet-staple-food-price-data-for-kenya-monthly-125\` |
| Kenya real-time price index | \`electricsheepafrica/africa-kenya-real-time-prices\` |
| HarvestStat Africa crop yield | \`CircuitNotion/africa-crop-yield\` |
| Kisumu crop production | \`electricsheepafrica/africa-kenya-kisumu-county-crop-production-data-2014-2016\` |
| Kenya imports / trade | \`electricsheepafrica/africa-comtrade-kenya-imports-by-commodity\` |

## iSDAsoil

When source tables contain latitude/longitude columns and Kaggle Secrets contain \`ISDASOIL_USERNAME\` and \`ISDASOIL_PASSWORD\`, notebook 03 authenticates, reads the available layer metadata and queries iSDAsoil for each unique coordinate. Requests include retry handling for expired tokens, rate limits and transient server errors. If coordinates or credentials are unavailable, the notebook records the reason and continues without fabricating soil rows.

## Other sources

CHIRPS, ERA5-Land, NASA POWER, AfSIS and restricted SoilHive files can be attached as Kaggle inputs. The notebook scans supported local tables, queries iSDAsoil at unique coordinates found in those tables, and retrieves ERA5-Land monthly data in annual chunks when CDS API credentials are available. ERA5-Land requests cover Kenya from 1981 through the previous full year and are cached so completed years are not downloaded again.

Keep credentials in Kaggle Secrets. Never commit credentials or raw large datasets to GitHub.

## Run and inspect

1. Pull the latest \`develop\` branch into Kaggle.
2. Enable Internet and attach any additional source datasets.
3. Run all cells.
4. Inspect the three CSVs and \`manifest.json\` under \`/kaggle/working/exports/\`.
5. Save a Kaggle Version with outputs retained, then push the executed notebook to \`develop\`.

The manifest records each discovered file, its assigned domain, row and column counts, read errors, download logs and output checksums. Unclassified files are reported rather than silently discarded.

## Data handling

- Keep soil, weather and market outputs independent.
- Preserve source columns and all available rows.
- Retain source file/path provenance.
- Do not infer missing observations or labels.
- Keep county aggregates, gridded estimates, modelled soil layers, indexed prices and observed market prices distinguishable.
- Meru is the initial geographic focus; retain wider regional or national coverage when a source does not provide Meru-specific records.