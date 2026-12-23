# Msimu dataset source and schema audit

**Branch:** `develop`  
**Purpose:** Freeze source selection and column contracts before further changes to Notebook 03 or model-training notebooks.  
**Status:** Research audit; not a claim that every listed source has already been downloaded or validated locally.

## 1. Geographic inclusion rule

Use the requested geography in this order:

1. Audit the complete source dataset (including partitioned files from the same recognized source) before exporting chunks. If it contains **Meru** records, retain only its Meru records.
2. If that complete source file contains no Meru records, use the **wider Eastern Region** records.
3. If neither geography has usable records, retain the source in the inventory with an exclusion reason; do not force it into a training export.

For this project, wider Eastern Region means the former Eastern Province counties: **Embu, Isiolo, Kitui, Machakos, Marsabit, Meru, Makueni and Tharaka-Nithi**. Preserve the original county and add `geography_tier` (`Meru` or `Eastern_fallback`). Missing county values are resolved row-by-row from valid coordinates only when the administrative boundary lookup is available. Never infer county from a loose bounding box. A source with no defensible Meru/Eastern geography remains inventory-only.

## 2. Verified source schemas and evidence

### 2.1 WFP Kenya food prices — market domain

**Source:** https://huggingface.co/datasets/electricsheepafrica/africa-wfp-food-prices-for-kenya  
**Underlying publisher/source:** World Food Programme dataset distributed via HDX.  
**Licence:** Dataset card says CC-BY-4.0; embedded metadata identifies the original WFP licence as CC-BY-IGO. Preserve the original attribution/licence in provenance and verify the applicable terms against the source record before redistribution.  
**Published viewer:** approximately 14.3k rows, 18 columns; observation dates displayed from 2006-01-15 to 2026-03-15. The repository metadata reports 17,814 source rows and 18 final columns. These figures must be rechecked against the downloaded version.

Exact published fields:
- `date` — timestamp
- `admin1` — administrative region
- `admin2` — county/district label
- `market` — market name
- `market_id` — market identifier
- `latitude`, `longitude` — market coordinates
- `category` — food category
- `commodity`, `commodity_id` — commodity and identifier
- `unit` — quoted unit
- `priceflag` — observation flag (examples include actual/aggregate)
- `pricetype` — retail/wholesale
- `currency` — currency
- `price` — observed price
- `usdprice` — converted price
- `esa_source` — source attribution in the processed dataset
- `esa_processed` — processing date

**Use:** historical market-price observations. Keep original price, currency, unit and price type. Do not treat `usdprice` as the original market quote. Check market rows, commodities, missing dates and price flags by county before export.

### 2.2 KCEP-CRAL / SoilHive — soil domain

**Source:** https://beta.soilhive.ag/datasets/kcep-cral  
**Publisher/citation:** ICRAF / World Agroforestry, LDSF baseline assessment, version 4.  
**Coverage:** five Kenyan LDSF sites; 787 LDSF plots; 1,500 topsoil/subsoil MIR predictions. Reference period 2018-11-22 to 2019-05-20. Point data; 0–50 cm depth coverage.  
**Licence:** CC BY 4.0.

Exact published MIR variable names and definitions:
- `predSOC` — predicted soil organic carbon, g/kg
- `predTN` — predicted total nitrogen, %
- `predpH` — predicted soil pH in water
- `predExBas` — predicted exchangeable bases (Mehlich-3 Ca, Mg, K, Na), cmolc/kg
- `predSand` — predicted sand content, %
- `predClay` — predicted clay content, %

**Critical distinction:** these six variables are MIR predictions. They are not laboratory observations. The dataset also contains LDSF field data. Before implementation, inspect the actual downloadable files for their exact coordinate, plot, sample, depth and field-measurement headers. Do not guess those names from the metadata.

### 2.3 Kenya Soil Health Data (2026) — candidate for soil and crop response

**Source:** https://doi.org/10.7910/DVN/OTFXKE  
**Publisher record:** CGIAR / Alliance Bioversity International and CIAT.  
**Licence:** AGRIS record identifies CC-BY-4.0; verify the Dataverse file-level terms.  
**Documented contents:** multiple Kenyan agronomic trials; soil health, crop yield responses, cropping systems, field management, fertilizer regimes, manure, crop residues, lime, agro-ecological conditions, seasons and years. Data combine peer-reviewed publications, on-farm trials and long-term research experiments.

**Schema status:** exact file names and column headers have not yet been verified from the downloadable Dataverse files. This is a high-priority candidate, not yet approved for import. Inspect file-level metadata, site/county, trial identifiers, crop, treatment, soil depth, sampling dates, yield units and whether soil and yield rows can be linked within the original trial.

### 2.4 Chuka smallholder cropping systems — soil/weather/yield trial candidate

**Source:** https://doi.org/10.1016/j.dib.2025.111955  
**Data description:** https://pmc.ncbi.nlm.nih.gov/articles/PMC12391264/  
**Location:** Chuka, Tharaka-Nithi County (Eastern fallback geography, not Meru).  
**Seasons:** Long Rains 2019 and Short Rains 2019.  
**Documented workbook structure:** six sheets:
- Metadata — site name, coordinates, duration and ownership
- GHG Fluxes — measured CH4, N2O and CO2 fluxes
- Rainfall — daily manual rain-gauge precipitation
- Soil Properties — bulk density, pH, total nitrogen, soil organic carbon and C:N ratio
- Soil Water Content — volumetric soil moisture
- Biomass/Yield Data — biomass yields for maize and beans

Records are organized by farm, cropping system, plot/replicate and season. Soil properties were sampled at two time points; crop biomass/yield was measured at season end; rainfall was daily.

**Schema status:** the sheet names and variables are documented, but exact workbook headers and units must be read from the supplementary workbook before coding. The data are valuable trial observations, but keep its actual Tharaka-Nithi geography and do not relabel it as Meru.

### 2.5 Central Highlands maize trial data — candidate

**Source:** https://data.mendeley.com/datasets/8bx88zpvdp/2  
**Licence:** CC BY 4.0.  
**Files documented:**
- `Maize yield_Dataset_Version 2.csv`
- `Plant height_Dataset_Version 2.csv`
- `Rainfall_Dataset_Version 2.csv`
- `Relative Chlorophyll content_Dataset_Version 2.csv`
- `Soil water content_Dataset_Version 2.csv`

**Documented variables:** rainfall by season and within season, relative chlorophyll, plant height at 6th/10th leaf stages, maize grain and stover yields, and soil moisture at crop phenology stages; four cropping seasons at two on-station Kenyan sites.

**Schema/geography status:** exact CSV headers and site names must be inspected. Do not assume Meru coverage. If both sites are outside Meru but within the defined Eastern Region, use only under the Eastern fallback rule; otherwise inventory-only.

### 2.6 CHIRPS rainfall — weather domain

**Source:** https://www.chc.ucsb.edu/data/chirps  
CHIRPS provides gridded rainfall estimates at 0.05-degree resolution from 1981 to near-present. Product variants differ in temporal resolution and processing. The selected collection and version must be recorded.

For the chosen Earth Engine CHIRPS daily/pentad product, verify the actual band/property names from the selected product before extraction. Do not mix pentad totals with daily values as if they had the same temporal meaning. CHIRPS is satellite/gauge-derived rainfall estimation, not an individual farm rain-gauge measurement.

### 2.7 ERA5-Land — weather feature source

**Documentation:** https://confluence.ecmwf.int/pages/viewpage.action?pageId=462911184  
Potential variables include:
- `2m_temperature` (K)
- `2m_dewpoint_temperature` (K)
- `total_precipitation` (m)
- `surface_pressure` (Pa)
- `10m_u_component_of_wind` and `10m_v_component_of_wind` (m/s)
- `surface_solar_radiation_downwards` (J/m²)
- `volumetric_soil_water_layer_1` and other soil-water layers (m³/m³)

Select only required variables and convert units explicitly. ERA5-Land is reanalysis/model output, not station observation. Keep source evidence type and aggregation interval.

### 2.8 KAMIS — scrape candidate for market domain

**Official portal:** https://kamis.kilimo.go.ke/  
A published KAMIS market page uses a query form such as `/index.php/site/market?product=249&per_page=3000`. The published table headers are:

- Commodity
- Description / Variety
- Grade
- Sex
- Market
- Wholesale
- Retail
- Supply Volume
- County
- Date

Values show that price strings can include units (for example, KSh per Kg); some wholesale/retail/supply fields are blank. Parse value and unit separately, retain the raw text, and never assume that supply volume is a standard demand measure—the official table does not provide a consistent unit definition.

**Collector implemented in Notebook 03:** a best-effort request to the public Ministry market page with `per_page=3000`, followed by HTML-table parsing. It accepts a table only when all ten expected columns are present, saves the raw table plus source URL/retrieval time under the temporary Kaggle cache, and logs failures/schema changes rather than guessing product IDs or bypassing access controls. The public page's pagination completeness, current response and Ministry reuse terms still require verification in a Kaggle run. A third-party dashboard reports use of `/api/farmer_daily_market_data`; this remains an unverified third-party discovery lead, not an official API contract.

### 2.9 KIAMIS third-party dashboard — discovery lead, not primary dataset

**Source:** https://dashboard.kadic.co.ke/markets/prices?county=Meru  
Its public page reports Meru market coverage including Maua, Kangeta, Ngundune and Nkubu, and describes a sampled KIAMIS daily market series. It reports a long overall observation window, but the county page is a secondary dashboard, not the official publisher.

**Use:** market and commodity discovery; cross-check candidate market names and availability. Prefer original Ministry data for the actual training records. Do not treat dashboard summaries or averaged quotes as raw observations.

### 2.10 Lacuna Fund — Eyes on the Ground

**Source:** https://source.coop/lacuna/eyes-on-the-ground  
**Documented data properties:** `farmer_unique_id`, `site_id`, `crop_name`, `sowing_date`, `expected_yield` (farmer-estimated, kg). The documentation also describes crop phenology and disturbance labels. The data is large and field locations are privacy-protected / generalized.

**Use:** possible crop-management, phenology and farmer-estimated-yield evidence. Do not treat `expected_yield` as observed harvested yield. Inspect county list, exact files, licence and privacy-safe geographic resolution before use.

## 3. Data collection / scraping priorities

1. **KAMIS official market page:** a best-effort HTML table collector is now in Notebook 03. Verify that it returns the expected table, determine whether pagination is complete, and confirm reuse terms before production use. Cache responses and use polite rate limits.
2. **WFP/HDX prices:** download the published tabular source rather than scrape its viewer. Use the exact schema above and preserve WFP attribution.
3. **SoilHive KCEP-CRAL:** download the source package and inspect actual file headers. No scraping is needed if direct download is available.
4. **Kenya Soil Health Data 2026 and Chuka trial workbook:** use their original repository downloads and inspect the actual files. Do not scrape article text as a substitute for data.
5. **KAOP / SAFIC:** investigate documented exports or APIs. No collector until endpoint, field schema, permissions and provenance are verified.

## 4. Training readiness rules

A dataset may contribute model features without being a valid supervised training dataset. Do not invent targets or join unrelated rows to manufacture labels.

- **Soil model:** soil variables plus defensible crop-response/yield outcomes linked within the same original plot/trial and season. Preserve depth, analytical method and treatment.
- **Weather model:** time/location-aligned weather features plus crop outcome labels for the same growing season/location. Rainfall-only datasets are feature sources, not standalone supervised targets.
- **Market model:** commodity, market, dated price, unit, currency and price type; future observed price is the target for a defined forecast horizon. Supply volume is not automatically demand.
- **Aggregated county crop production:** retain as contextual/county-level evidence; never represent it as farm-level yield.
- **Modelled soil/weather layers:** retain evidence type and spatial resolution; do not relabel as observed field measurements.

## 5. Required file-level audit after the first consolidated importer pass

For every downloaded file, record:
- publisher, canonical URL, version/retrieval date and licence;
- exact file name, sheet/split, row count and exact original column names;
- data types, units, missingness, duplicate keys and date coverage;
- county/market/site coverage and geographic resolution;
- measurement method / evidence type (observed, farmer-reported, modelled, satellite-derived, aggregated);
- target variable definition and whether it links to features at the same plot/location/season;
- decision: approved, feature-only, context-only, access request, or excluded.

The consolidated importer pass is now committed on `develop`. The next gate is a fresh Kaggle execution and review of the actual download logs, exact headers, geography-tier decisions, row counts, units and source-level diagnostics. Fix any defects found in one follow-up pass. Keep the three CSVs separate; no cross-domain join.


## 6. Current Notebook 03 implementation notes

- WFP's source-specific administrative mapping is corrected: `admin1` is the region/province and `admin2` is the county. Both original columns remain in the `source__` fields.
- Geographic tier is audited across the complete source dataset, including recognized partitions, before chunked writing. This avoids selecting Eastern fallback from an early chunk when Meru appears in a later chunk of the same file.
- `geography_tier` is preserved in each output row.
- The KAMIS collector is best-effort only. A successful HTTP response is not proof that all pages or historical records were collected.
- The KAMIS numeric parser prefers retail where present, otherwise wholesale, extracts the displayed numeric value and unit, and preserves the original raw fields. Supply volume remains an unstandardized source field until its unit is established.
- The code has not yet been run in Kaggle after these edits. Do not report new dataset row counts or scraper success until the saved Kaggle execution is inspected.
