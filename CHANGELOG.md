# Changelog

What I built and when, from 21 to 31 December 2026. Open work is in [PROJECT.md](PROJECT.md).

## 1.0: 31 Dec 2026

First complete version. Open work and untried parts are in PROJECT.md.

### Added
- County picker and "use my location": soil and shop prices for the chosen place, in any county
- National soil tiles from iSDAsoil, and shop prices for all counties
- Diesel price from the public EPRA archive, with no upload needed
- Notebook 3 builds the market, season and score files; the app reads them from Hugging Face
- Workflow that publishes the app to GitHub Pages when `main` changes
- Docs written in first person, with the weekly schedule and the KAMIS routes I tried

### Removed
- Local data folder, old server and old data notes
- `backfill-prices.py`, `fetch-prices.py` and the `prices` and `refresh` npm commands

## 30 Dec 2026: Redesign

### Added
- Three tabs (Today, Market, Farm), one price source, portal transitions
- Season simulator, crescent cards, ripple transition
- 3D season time-lapse, moving sky and harvest pile
- Living sky with the 3D field as the Today hero
- Soko compass, farm diary, shamba game and scoreboard

### Changed
- One farm diary under Records and Shamba
- Notebooks grouped by run schedule: prepare data, train prices, build tables

### Removed
- Old weather training notebook and the low-poly background

## 29 Dec 2026: Prices and almanac

### Added
- Meru shop prices from FEWS NET, with a tested maize wholesale estimate
- Almanac: season wheel and maize time machine
- Maize season table and a hide-one-season test (it did not beat "same price", so it gives no forecast)

### Changed
- Notebook 3 now builds the price and rain datasets only

### Removed
- Direct KAMIS fetch, soil and point weather from notebook 3

## 28 Dec 2026: Hugging Face flow

### Added
- App reads forecasts, history and prices from Hugging Face; notebook 4c uploads them
- Crop and county rain table notebooks
- Soil and water settings, irrigation advice
- One crop list read by the app, notebooks and price script

### Changed
- Notebook 3 warns instead of failing when KAMIS cannot be reached
- Rain forecast and ocean signal checked: nothing beat the usual season, so rain is not forecast

### Removed
- Soil and rainfall training notebooks; the `app-data` GitHub branch

## 26 to 27 Dec 2026: Models and prices

### Added
- Soil, weather and market model notebooks, with Hugging Face upload
- KAMIS Meru market dataset and a national price file
- Baseline checks, so a model is used only if it beats the simple guesses
- Backend folders reorganised into numbered notebooks, scripts and tests

### Removed
- Soil test screen (farmers could not use the values); the model stays on Hugging Face

## 21 to 25 Dec 2026: App and data

### Added
- New interface: Msimu name, Home, Forecast and planner with a 3D field
- Settings and About pages, 3D planner field, rain alert, offline mode
- Farm page: calendar, earnings, records, what-if
- Season and weather theme, real crop photos, light and dark themes
- Real KAMIS prices and real news
- Crop suitability baseline and Kenya data inventory notebooks
- Dataset preparation for soil, weather and market, from approved sources

### Changed
- Weather and day or night now come from live data, not samples
- Early overhaul: one Shamba page, honest numbers, interactive season ring
- Living almanac style, then clean-up of backups and unused files
