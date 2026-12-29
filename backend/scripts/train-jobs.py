"""Scoreboard: each model against the simple guess, tested on weeks it never saw.

Writes frontend/data/scores.json. A model's answers are written only if it wins. Run after build-season-table.py and build-markets.py.
"""
import json
from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor as Boost

ROOT = Path(__file__).resolve().parents[2]
SPLIT = pd.Timestamp("2025-07-01")
markets = json.loads((ROOT / "frontend/data/markets.json").read_text(encoding="utf-8"))["markets"]
crops_text = (ROOT / "frontend/data/crops.data.js").read_text(encoding="utf-8")
crops = json.loads(crops_text[crops_text.index("{"):crops_text.rindex("}") + 1])
products = {name: crop for crop, c in crops.items() for name in c.get("kamis", [])}

k = pd.read_csv(ROOT / "backend/data/prices/kenya/kenya-prices_2011-2026.csv.gz", low_memory=False)
k = k[k["product"].isin(products) & k["unit"].isin(["Kg", "Kgs"]) & k["flag"].fillna("").eq("") & k["wholesale"].gt(0)].copy()
k = k[k["date"] >= "2021-01-01"]
k["crop"] = k["product"].map(products)
# an entry 3x away from that crop's usual price that month is a typing or unit mistake
ratio = k["wholesale"] / k.groupby(["crop", k["date"].str[:7]])["wholesale"].transform("median")
odd = int((~ratio.between(1 / 3, 3)).sum())
share = odd / len(k) * 100
k = k[ratio.between(1 / 3, 3)].copy()
k["week"] = pd.to_datetime(k["date"]).dt.to_period("W").dt.start_time
w = k.groupby(["crop", "market", "week"])["wholesale"].median().reset_index()
w["log"] = np.log(w["wholesale"])
w["national"] = w.groupby(["crop", "week"])["log"].transform("median")

def lookup(frame, weeks):
    """The same series' log price a number of weeks away; missing weeks stay missing."""
    other = frame[["crop", "market", "week", "log"]].copy()
    other["week"] -= pd.Timedelta(weeks=weeks)
    return frame[["crop", "market", "week"]].merge(other, how="left", on=["crop", "market", "week"])["log"].to_numpy()

for lag in (1, 4, 12):
    w[f"back{lag}"] = w["log"] - lookup(w, -lag)
w["gap"] = w["log"] - w["national"]
w["month"] = w["week"].dt.month
w["code"] = w["crop"].astype("category").cat.codes
FEATURES = ["log", "gap", "back1", "back4", "back12", "month", "code"]

def split(horizon):
    d = w.assign(move=lookup(w, horizon) - w["log"])
    known = d.dropna(subset=["move"])
    # training answers must all be known before the test period starts
    return d, known[known["week"] < SPLIT - pd.Timedelta(weeks=horizon)], known[known["week"] >= SPLIT]

def model(train, **kw):
    return Boost(max_depth=3, learning_rate=0.03, max_iter=300, min_samples_leaf=100, **kw).fit(train[FEATURES], train["move"])

def error(move, guess):
    return float(np.mean(np.abs(np.exp(guess - move) - 1)) * 100)

jobs = []
def add(job, unit, ours, simple, higher_is_better, tests, simple_name):
    ours, simple = round(ours, 1), round(simple, 1)  # a gap too small to show is not a win
    wins = bool(ours > simple if higher_is_better else ours < simple)
    jobs.append({"job": job, "unit": unit, "model": ours, "simple": simple, "simple_name": simple_name,
                 "tests": int(tests), "wins": wins})
    return wins

# 1. next week's price, and from it which market pays most
d, train, test = split(1)
next_week = model(train, loss="absolute_error")
pred = next_week.predict(test[FEATURES])
add("week", "error", error(test["move"], pred), error(test["move"], 0), False, len(test), "same price")
t = test.assign(ours=test["log"] + pred, truth=test["log"] + test["move"])
t = t[t["market"].isin(markets)]
hits = []
for _, g in t.groupby(["crop", "week"]):
    if len(g) > 2:
        best = g["truth"].max()
        hits.append((g.loc[g["ours"].idxmax(), "truth"] >= best - 1e-9, g.loc[g["log"].idxmax(), "truth"] >= best - 1e-9))
ours, simple = (np.mean(hits, axis=0) * 100).tolist()
market_wins = add("market", "right", ours, simple, True, len(hits), "this week's best")

# 2. price range four weeks ahead: pinball loss, lower is better
d4, train4, test4 = split(4)
def pinball(move, guess, q):
    gap = np.asarray(move - guess)
    return np.mean(np.maximum(q * gap, (q - 1) * gap))
ours = simple = 0
inside = []
bounds = {}
for q in (0.1, 0.9):
    bounds[q] = model(train4, loss="quantile", quantile=q).predict(test4[FEATURES])
    usual = test4["crop"].map(train4.groupby("crop")["move"].quantile(q))
    ours += pinball(test4["move"], bounds[q], q) * 100
    simple += pinball(test4["move"], usual, q) * 100
inside = float(np.mean((test4["move"] >= bounds[0.1]) & (test4["move"] <= bounds[0.9])) * 100)
add("range", "loss", ours, simple, False, len(test4), "usual past swing")
jobs[-1]["inside"] = round(inside)

season = json.loads((ROOT / "backend/data/tables/season-scores.json").read_text())["past seasons only"]
add("season", "error", season["similar seasons"]["median"], season["same price"]["median"], False,
    season["similar seasons"]["seasons"], "same price")

best = {}
if market_wins:
    latest = d[d["market"].isin(markets) & (d["week"] >= d["week"].max() - pd.Timedelta(weeks=2))]
    latest = latest.sort_values("week").groupby(["crop", "market"]).tail(1)
    latest = latest.assign(ours=latest["log"] + next_week.predict(latest[FEATURES]))
    best = {crop: g.loc[g["ours"].idxmax(), "market"] for crop, g in latest.groupby("crop")}

out = {"from": str(SPLIT.date()), "to": str(k["date"].max()), "jobs": jobs, "odd": {"left_out": odd, "percent": round(share, 2)}, "best_next_week": best}
(ROOT / "frontend/data/scores.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
print(json.dumps(out, indent=1))

# latest four-week range per crop, from Meru markets, only because the range beat the simple guess
rng = {}
if next(j for j in jobs if j["job"] == "range")["wins"]:
    meru = k[k["county"].eq("Meru")]["market"].unique()
    now = d4[d4["market"].isin(meru) & (d4["week"] >= d4["week"].max() - pd.Timedelta(weeks=2))]
    now = now.sort_values("week").groupby(["crop", "market"]).tail(1)
    for q, key in ((0.1, "low"), (0.9, "high")):
        price = now["wholesale"] * np.exp(model(train4, loss="quantile", quantile=q).predict(now[FEATURES]))
        for crop, value in price.groupby(now["crop"]).median().items():
            rng.setdefault(crop, {})[key] = round(float(value))
out["range_4_weeks"] = rng
(ROOT / "frontend/data/scores.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
print(rng)
