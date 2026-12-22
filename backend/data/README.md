# Multi-source data workflow

I build Msimu's data foundation from multiple relevant sources and run the collection notebooks in Kaggle. The first geographic priority is **Meru County, Kenya**, followed by the rest of Kenya and relevant East African data where appropriate.

## Required data families

I only collect data that contributes to:
- Weather
- Soil
- Location and administrative boundaries
- Crop history
- Agricultural production and yield
- Market prices
- Market demand and supply signals

## Current and newly added sources

| Source | Data contribution | Important limitation |
|---|---|---|
| [WFP Kenya food prices](https://huggingface.co/datasets/electricsheepafrica/africa-wfp-food-prices-for-kenya) | Market, commodity, date, price type, currency and price observations | Filter actual Meru markets and retain observed/aggregate flags |
| [FEWS NET Kenya monthly staple prices](https://huggingface.co/datasets/electricsheepafrica/africa-fewsnet-staple-food-price-data-for-kenya-monthly-125) | Additional historical monthly price observations | Verify latest observation dates and market coverage |
| [Kenya real-time price index](https://huggingface.co/datasets/electricsheepafrica/africa-kenya-real-time-prices) | Market-level indexed price signals | Derived/indexed data, not observed transaction prices |
| [Kenya subnational CHIRPS](https://huggingface.co/datasets/electricsheepafrica/africa-ken-rainfall-subnational) | Historical and recent subnational rainfall indicators | Existing notebook role detection is updated for fields such as rfh, r1h and r3h |
| [CHIRPS v3](https://www.chc.ucsb.edu/data/chirps3) | 1981–near-present rainfall at 0.05-degree resolution | Register source and extract only the Kenya/Meru subset; do not download the global archive |
| [KNBS National Agriculture Production Report 2025](https://repository.knbs.or.ke/entities/publication/91c19a3d-3d5d-48ab-8726-97607c7453e4) | County-level crop production annexes for 2020–2024 | County aggregates, not farm-level yield labels; PDF cached for extraction/review |
| [HarvestStat Africa](https://huggingface.co/datasets/CircuitNotion/africa-crop-yield) | Crop, season, area, production and yield records | Unified data restricted to East African Community countries; filter KE for Kenya-only modelling |
| [Kisumu crop production](https://huggingface.co/datasets/electricsheepafrica/africa-kenya-kisumu-county-crop-production-data-2014-2016) | Monthly production estimates, stocks and crop conditions | Kisumu-only; not Meru ground truth |
| [UN Comtrade Kenya imports](https://huggingface.co/datasets/electricsheepafrica/africa-comtrade-kenya-imports-by-commodity) | National commodity import/trade signals | Trade is a proxy, not direct county demand |
| [SoilHive OCP Kenya Cluster 1](https://soilhive.ag/datasets/48) | 5,107 soil samples from 2024–2025; pH, N, P, K, SOC, CEC and texture | Access-restricted; request permission |
| [SoilHive OCP Kenya Cluster 2](https://soilhive.ag/datasets/51) | 8,616 soil samples from 2024–2025; pH, N, K, organic matter and texture | Access-restricted; request permission |
| [SoilHive Yara Kenya](https://soilhive.ag/datasets/40) | 2023 Kenya H3 soil polygons; pH, N, K, organic matter, Ca and Mg | Access-restricted; request permission |
| [SoilHive AfSIS](https://soilhive.ag/datasets/) | Africa-wide modelled soil layers | Verify depth, resolution, uncertainty and Meru coverage |
| [ISRIC SoilGrids](https://docs.isric.org/globaldata/soilgrids/) | Global 250 m modelled pH, SOC, N, CEC and texture layers | REST API currently paused; use stable bulk/WMS products |

The SoilHive sample counts are catalogue counts, not downloaded records. Access restrictions are respected. I distinguish measured soil samples from modelled raster predictions.

## Kaggle workflow and outputs

I use **only the `develop` branch**.

1. Pull the latest `develop` notebook into Kaggle.
2. Enable Internet for configured public dataset retrieval.
3. Run all cells.
4. Notebook 03 writes `msimu_kenya_unified_dataset.csv` and `kenya_dataset_inventory.json` into `/kaggle/working/`.
5. Select **Save Version** and retain the run outputs. Kaggle attaches files written under `/kaggle/working/` to that saved notebook version, where they appear in the Output section.
6. Push the executed notebook back to `develop` for inspection.

GitHub's editor changes the notebook source; it cannot write into Kaggle's live runtime or publish files into Kaggle's Output dashboard. The notebook must execute in Kaggle to create those output files.

Raw downloads and intermediate cache files stay under `/kaggle/temp/msimu_cache/`. I do not need to download every source folder or intermediate report to my computer.

## Interpretation and modelling rules

- The unified CSV is an auditable source-row collection, not a fully joined training matrix.
- HarvestStat is restricted to East African Community countries; use `country_code == 'KE'` for Kenya-only training.
- The derived `crop_yield_ml.csv` export is excluded from the unified file to avoid double-counting the underlying HarvestStat records.
- Kisumu records are labelled as Kisumu-only and are not Meru observations.
- County/national production totals are not farm-level yield labels.
- A price index is not an observed transaction price.
- Imports and production totals are not direct measures of local market demand.
- Weather, soil, crop and price records must be aligned using verified geography, date/season and crop keys before modelling.

I train and evaluate crop suitability, yield and market price/demand as distinct tasks. I keep the same training/validation/test split logic across candidate models and use temporal or geographic separation where supported. Future predictions should load the saved compact model and required features, not repeat the full data discovery and download process.
