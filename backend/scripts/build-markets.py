"""Compass data: latest wholesale price per market, and road km from each Meru town (OpenStreetMap, worked out once).

Writes frontend/data/markets.json. Run again for newer prices; distances are kept. Fails loudly.
"""
import json, re, time, urllib.parse, urllib.request
from pathlib import Path
import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "frontend/data/markets.json"
MARKETS = {"Gakoromone": "Meru town", "Kangeta": "Kangeta, Meru", "Maua": "Maua, Meru", "Nkubu": "Nkubu, Meru",
           "Embu Town": "Embu", "Kutus": "Kutus", "Kerugoya": "Kerugoya", "Ngurubani Market": "Wanguru",
           "Chaka": "Chaka, Nyeri", "Karatina": "Karatina", "Nyeri open air": "Nyeri", "Kawangware": "Kawangware, Nairobi"}
MAX_DAYS = 45

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "msimu-student-project/0.1"})
    with urllib.request.urlopen(req, timeout=60) as res:
        time.sleep(1.1)  # both public servers ask for at most one request a second
        return json.load(res)

def locate(query):
    q = urllib.parse.urlencode({"q": query + ", Kenya", "format": "json", "limit": 1})
    found = get("https://nominatim.openstreetmap.org/search?" + q)
    return (float(found[0]["lat"]), float(found[0]["lon"])) if found else None

def road_km(a, b):
    res = get(f"https://router.project-osrm.org/route/v1/driving/{a[1]},{a[0]};{b[1]},{b[0]}?overview=false")
    return round(res["routes"][0]["distance"] / 1000, 1)

text = (ROOT / "frontend/data/places.data.js").read_text(encoding="utf-8")
towns = {k: (float(a), float(o)) for k, a, o in re.findall(r"(\w+): \{ name: '[^']+', lat: (-?[\d.]+), lon: (-?[\d.]+)", text)}
crops_text = (ROOT / "frontend/data/crops.data.js").read_text(encoding="utf-8")
crops = json.loads(crops_text[crops_text.index("{"):crops_text.rindex("}") + 1])
products = {name: crop for crop, c in crops.items() for name in c.get("kamis", [])}

k = pd.read_csv(ROOT / "backend/data/prices/kenya/kenya-prices_2011-2026.csv.gz", low_memory=False)
k = k[k["market"].isin(MARKETS) & k["product"].isin(products) & k["unit"].isin(["Kg", "Kgs"])
      & k["flag"].fillna("").eq("") & k["wholesale"].gt(0)].copy()
k["date"] = pd.to_datetime(k["date"])
k["crop"] = k["product"].map(products)
k = k[k["date"] >= k["date"].max() - pd.Timedelta(days=MAX_DAYS)]

old = json.loads(OUT.read_text(encoding="utf-8"))["markets"] if OUT.exists() else {}
markets = {}
for name, query in MARKETS.items():
    rows = k[k["market"].eq(name)]
    if rows.empty:
        print("no recent price:", name)
        continue
    km = old.get(name, {}).get("km")
    if not km or set(km) != set(towns):
        spot = locate(query)
        if not spot:
            print("NOT FOUND on the map, left out:", name)
            continue
        km = {town: road_km(at, spot) for town, at in towns.items()}
    prices = {}
    for crop, g in rows.groupby("crop"):
        last = g["date"].max()
        prices[crop] = {"price": round(float(g.loc[g["date"].eq(last), "wholesale"].median())), "date": str(last.date())}
    markets[name] = {"km": km, "prices": prices}
    print(name, km, sorted(prices))

fuel = pd.read_csv(ROOT / "backend/data/sources/fuel-knbs.csv").dropna(subset=["diesel"]).iloc[-1]
if not markets:
    raise SystemExit("No markets built")
OUT.write_text(json.dumps({"diesel": round(float(fuel["diesel"]), 1), "diesel_month": str(fuel["month"])[:7],
                           "markets": markets}, indent=1), encoding="utf-8")
