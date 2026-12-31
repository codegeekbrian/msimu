"""Runs the season, market and scoreboard scripts in the cloud (notebook 3) and returns the app files.

It lays the inputs out in a work folder the way the scripts expect, so the scripts themselves are unchanged.
"""
import io
import json
from datetime import date, timedelta
from pathlib import Path
import pandas as pd

REPO = "https://raw.githubusercontent.com/codegeekbrian/msimu/develop/"
HDX = "https://data.humdata.org/dataset/"
SOURCES = {
    "wfp-kenya.csv": HDX + "e0d3fba6-f9a2-45d7-b949-140c455197ff/resource/517ee1bf-2437-4f8c-aa1b-cb9925b9d437/download/wfp_food_prices_ken.csv",
    "ndvi-kenya.csv": HDX + "2d8dac3c-e418-46e4-a4ed-0ca86f51d728/resource/5cd68a63-e317-456f-8388-2012978e26f4/download/ken-ndvi-subnat-full.csv",
    "rain-meru.json": "https://archive-api.open-meteo.com/v1/archive?latitude=0.05&longitude=37.65&start_date=2005-01-01"
                      f"&end_date={date.today() - timedelta(days=7)}&daily=precipitation_sum&timezone=Africa%2FNairobi",
}
INPUTS = ["frontend/data/places.data.js", "frontend/data/crops.data.js", "backend/scripts/build-tables.py"]
# Regulator (EPRA) pump prices, collected daily by a public MIT-licensed project
PUMP_PRICES = "https://raw.githubusercontent.com/LEONARD-CCNA/kenya-fuel-tracker/HEAD/data/pump_prices.csv"
DIESEL_HISTORY = "backend/scripts/diesel-history.csv"  # months before that project starts
MAX_FUEL_AGE_DAYS = 45


def read_diesel(fetch, today=None):
    """Monthly Nairobi diesel price: the kept history, with newer months from the collected pump prices."""
    pumps = pd.read_csv(io.BytesIO(fetch(PUMP_PRICES)))
    pumps = pumps[pumps["town"].eq("Nairobi")].dropna(subset=["diesel"]).sort_values("start")
    if pumps.empty or ((today or date.today()) - date.fromisoformat(pumps["end"].max())).days > MAX_FUEL_AGE_DAYS:
        raise ValueError("The pump price source is empty or out of date")
    new = pd.DataFrame({"month": pumps["start"].str[:7], "diesel": pumps["diesel"]})
    old = pd.read_csv(io.BytesIO(fetch(REPO + DIESEL_HISTORY)))
    return pd.concat([old, new]).drop_duplicates("month", keep="last").sort_values("month")


JOBS = ["build-season-table.py", "build-markets.py", "train-jobs.py"]
RESULTS = ["maize-seasons.json", "markets.json", "scores.json"]


def build(work, prices_csv, fetch, get_server_file):
    """fetch(url) returns bytes; get_server_file(path) returns bytes of a file on Hugging Face, or None."""
    work = Path(work)
    data = work / "backend/data"
    app = work / "frontend/data"
    for folder in (data / "sources", data / "tables", data / "prices/kenya", app, work / "backend/scripts"):
        folder.mkdir(parents=True, exist_ok=True)
    for path in INPUTS + ["backend/scripts/" + job for job in JOBS]:
        (work / path).write_bytes(fetch(REPO + path))
    for name, url in SOURCES.items():
        print("Downloading", name, flush=True)
        (data / "sources" / name).write_bytes(fetch(url))
    read_diesel(fetch).to_csv(data / "sources/fuel-knbs.csv", index=False)
    # road distances already worked out are kept, so the map servers are not asked again
    old = get_server_file("tables/markets.json") or fetch(REPO + "frontend/data/markets.json")
    (app / "markets.json").write_bytes(old)

    prices = pd.read_csv(prices_csv, low_memory=False)
    prices = prices[~prices["county"].astype(str).str.startswith("WFP ")]
    prices.to_csv(data / "prices/kenya/kenya-prices_2011-2026.csv.gz", index=False)

    def run(script, name):
        space = {"__name__": name, "__file__": str(work / "backend/scripts" / script)}
        exec((work / "backend/scripts" / script).read_text(encoding="utf-8"), space)
        return space

    signals = run("build-tables.py", "tables")["season_signals"]()
    signals.to_csv(data / "tables/season-signals.csv", index=False)
    for job in JOBS:
        print("Running", job, flush=True)
        run(job, "__main__")
    for name in RESULTS:
        json.loads((app / name).read_text(encoding="utf-8"))  # a half-written file must not be uploaded
    return [app / name for name in RESULTS]
