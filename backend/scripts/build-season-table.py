"""Maize season table (one row per season) and the hide-one-season test.

Reads backend/data (downloads are kept in data/sources), writes data/tables/maize-seasons.csv. Fails loudly.
"""
import json
from pathlib import Path
import numpy as np
import pandas as pd

DATA = Path(__file__).resolve().parents[1] / "data"
# Meru seasons as month numbers. Numbers above 12 fall in the following year.
SEASONS = {"long rains": {"plant": [3, 4], "grow": [5, 6, 7], "harvest": [8, 9]},
           "short rains": {"plant": [10, 11], "grow": [11, 12, 13], "harvest": [14, 15]}}
FIRST_YEAR, NEIGHBOURS, FIRST_PAST_TEST = 2006, 5, 12
# Only things known when planting. Nothing measured later may go in this list.
KNOWN = ["price_6m_pct", "price_vs_2yr_pct", "rain_before_pct", "green_before_pct", "diesel_12m_pct", "oni", "dmi"]

def month_no(year, month):
    return year * 12 + month - 1

def monthly(dates, values, how="median"):
    when = pd.to_datetime(pd.Series(list(dates)))
    keys = (when.dt.year * 12 + when.dt.month - 1).to_numpy()
    return pd.Series(values.to_numpy(), index=keys).groupby(level=0).agg(how)

def window(series, months):
    found = series.reindex(months).dropna()
    return found.mean() if len(found) else np.nan

def pct(new, old):
    return (new / old - 1) * 100

def against_usual(series, months):
    """This window as a percentage of the average for the same calendar months."""
    have = [m for m in months if m in series.index]
    if not have:
        return np.nan
    usual = series.groupby(series.index % 12).mean()
    return window(series, have) / usual.reindex([m % 12 for m in have]).mean() * 100

# ---------- sources ----------
wfp = pd.read_csv(DATA / "sources/wfp-kenya.csv", low_memory=False)
wfp = wfp[wfp["commodity"].astype(str).str.startswith("Maize") & wfp["pricetype"].eq("Wholesale")
          & wfp["priceflag"].astype(str).str.contains("actual")].copy()
kilos = pd.to_numeric(wfp["unit"].str.extract(r"^(\d*)\s*KG$")[0].replace("", "1"), errors="coerce")
wfp["kg_price"] = pd.to_numeric(wfp["price"], errors="coerce") / kilos
national = [monthly(g["date"], g["kg_price"]) for _, g in wfp.dropna(subset=["kg_price"]).groupby(["market", "commodity"])]

kamis = pd.read_csv(DATA / "prices/kenya/kenya-prices_2011-2026.csv.gz", low_memory=False)
maize = kamis[kamis["product"].eq("Dry Maize") & kamis["unit"].isin(["Kg", "Kgs"]) & kamis["county"].eq("Meru")
              & kamis["flag"].fillna("").eq("")]
meru = monthly(maize["date"], maize["wholesale"])
supply = monthly(maize["date"], pd.to_numeric(maize["supply_volume"], errors="coerce"), "sum")
dap = kamis[kamis["product"].eq("Fertilizer") & kamis["variety"].astype(str).str.contains("DAP") & kamis["unit"].eq("Kg")]
dap = monthly(dap["date"], dap["retail"])

rain = json.loads((DATA / "sources/rain-meru.json").read_text())["daily"]
rain = monthly(rain["time"], pd.Series(rain["precipitation_sum"]), "sum")
ndvi = pd.read_csv(DATA / "sources/ndvi-kenya.csv", low_memory=False)
ndvi = ndvi[ndvi["PCODE"].astype(str).str.startswith("KE012")]
if ndvi.empty:
    raise SystemExit("No Meru rows in the greenness file")
green = monthly(ndvi["date"], ndvi["vim"] / ndvi["vim_avg"] * 100, "mean")
fuel = pd.read_csv(DATA / "sources/fuel-knbs.csv")
diesel = monthly(fuel["month"], fuel["diesel"])
climate = pd.read_csv(DATA / "tables/season-signals.csv")
climate.index = climate["year"] * 12 + climate["month"] - 1

def price_change(series_list, start, end):
    """Median change across series that have both windows, so different markets are never mixed."""
    changes = [pct(window(s, end), window(s, start)) for s in series_list]
    changes = [c for c in changes if not np.isnan(c)]
    return np.median(changes) if len(changes) >= min(3, len(series_list)) else np.nan

def local_change(start, end):
    """Meru's own change where its prices cover both windows, otherwise the national one."""
    own = price_change([meru], start, end)
    return own if not np.isnan(own) else price_change(national, start, end)

# ---------- one row per season ----------
last_price = max(max(s.index.max() for s in national), meru.index.max())
rows = []
for year in range(FIRST_YEAR, pd.Timestamp.now().year + 1):
    for season, parts in SEASONS.items():
        plant, grow, harvest = ([month_no(year, 1) + m - 1 for m in parts[k]] for k in ("plant", "grow", "harvest"))
        if plant[-1] > last_price:
            continue
        before = list(range(plant[-1] - 5, plant[-1] + 1))
        complete = harvest[-1] <= last_price
        rows.append({
            "year": year, "season": season,
            "harvest_change_pct": local_change(plant, harvest) if complete else np.nan,
            "national_change_pct": price_change(national, plant, harvest) if complete else np.nan,
            "meru_change_pct": price_change([meru], plant, harvest) if complete else np.nan,
            "meru_price_at_planting": window(meru, plant),
            "price_6m_pct": local_change([m - 6 for m in plant], plant),
            "price_vs_2yr_pct": local_change(list(range(plant[-1] - 23, plant[-1] + 1)), plant),
            "rain_before_pct": against_usual(rain, before),
            "green_before_pct": window(green, before),
            "diesel_12m_pct": pct(window(diesel, plant), window(diesel, [m - 12 for m in plant])),
            "oni": climate["oni"].get(plant[0], np.nan),
            "dmi": climate["dmi"].get(plant[0], np.nan),
            "dap_ksh_kg": window(dap, plant),
            "meru_supply_kg": window(supply, plant),
            # known only afterwards: for explaining a season, never for predicting it
            "rain_during_pct": against_usual(rain, grow),
            "green_during_pct": window(green, grow),
        })
table = pd.DataFrame(rows).round(2)
table.to_csv(DATA / "tables/maize-seasons.csv", index=False)
# the app's copy
table.to_json(DATA.parents[1] / "frontend/data/maize-seasons.json", orient="records")

# ---------- the test ----------
done = table.dropna(subset=["harvest_change_pct"]).reset_index(drop=True)
MEAN, SPREAD = done[KNOWN].mean(), done[KNOWN].std()

def similar(row, pool):
    target = (row[KNOWN].astype(float) - MEAN) / SPREAD
    distance = (((pool[KNOWN] - MEAN) / SPREAD - target) ** 2).mean(axis=1)  # skips signals a season lacks
    return pool.loc[distance.nsmallest(NEIGHBOURS).index]

def guess(row, pool):
    return {"same price": 0.0,
            "usual seasonal change": pool.loc[pool["season"] == row["season"], "harvest_change_pct"].median(),
            "similar seasons": similar(row, pool)["harvest_change_pct"].median()}

def score(first, pool_for):
    errors = {}
    for i, row in done.iloc[first:].iterrows():
        for name, change in guess(row, pool_for(i)).items():
            errors.setdefault(name, []).append(abs((100 + change) / (100 + row["harvest_change_pct"]) - 1) * 100)
    return {name: {"median": round(float(np.median(e)), 1), "mean": round(float(np.mean(e)), 1), "seasons": len(e)}
            for name, e in errors.items()}

print(f"{len(table)} seasons, {len(done)} with a harvest price, Meru price for {int(done['meru_change_pct'].notna().sum())}")
tests = (("hide one season", score(0, lambda i: done.drop(index=i))),
                      ("past seasons only", score(FIRST_PAST_TEST, lambda i: done.iloc[:i])))
(DATA / "tables/season-scores.json").write_text(json.dumps(dict(tests)))
for label, result in tests:
    print(f"\nprice error %, {label}\n{pd.DataFrame(result).T.to_string()}")
both = done.dropna(subset=["meru_change_pct", "national_change_pct"])
if len(both) > 3:
    print(f"\nMeru vs national change: correlation {both['national_change_pct'].corr(both['meru_change_pct']):.2f} over {len(both)} seasons")
print("usual change by season:", done.groupby("season")["harvest_change_pct"].median().round(1).to_dict())
current = table.iloc[-1]
if np.isnan(current["harvest_change_pct"]):
    print(f"\nthis season: {current['year']} {current['season']}\n{current[KNOWN + ['meru_price_at_planting']].to_string()}")
    print("most similar:\n" + similar(current, done)[["year", "season", "harvest_change_pct", "meru_change_pct"]].to_string(index=False))
