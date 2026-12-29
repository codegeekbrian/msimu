# Data sources

| Data | Source | How it arrives |
|---|---|---|
| Wholesale and retail prices | KAMIS | attached by hand as a Kaggle input |
| Meru shop (retail) prices, monthly | FEWS NET, collected by NDMA | notebook 03 downloads it |
| Monthly price history | WFP via HDX (CC BY-IGO) | notebook 03 downloads it |
| 10-day rainfall | HDX subnational rainfall (CC BY-IGO) | notebook 03 downloads it |
| Ocean index (El Nino) | NOAA CPC | notebook 03 downloads it |
| Crop needs | FAO ECOCROP | notebook 04a |

A price file needs these columns: date, county, market, commodity or product, wholesale, retail.

If HDX rainfall cannot be downloaded, attach `ken-rainfall-subnat-full.csv` as a Kaggle input.

Keep credentials in Kaggle Secrets. Do not commit large data files.
