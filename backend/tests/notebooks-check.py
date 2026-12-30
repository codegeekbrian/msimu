"""Guard for the training notebooks: runs them on made-up data, offline. Run: python backend/tests/notebooks-check.py"""
import ast, contextlib, io, json, os, sys, tempfile, types, warnings
from pathlib import Path

import numpy as np
import pandas as pd

BACKEND = Path(__file__).resolve().parents[1]
CROP_FILE = BACKEND.parent / "frontend" / "data" / "crops.data.js"
os.environ["MSIMU_CROP_LIST"] = CROP_FILE.as_uri()  # offline: read the list from this copy
listing = CROP_FILE.read_text(encoding="utf-8")
for crop, entry in json.loads(listing[listing.index("{"):listing.rindex("}") + 1]).items():
    assert {"species", "en", "sw"} <= set(entry), f"crop list: {crop} is missing a name or species"
rng = np.random.default_rng(1)


def fake(name, **members):
    """Stand in for a package the check does not need."""
    module = sys.modules[name] = types.ModuleType(name)
    module.__dict__.update(members)
    return module


UPLOADS = []


class Api:
    def __init__(self, token):
        assert token == "test-token"

    def upload_file(self, path_in_repo, **_):
        UPLOADS.append((path_in_repo, []))

    def upload_folder(self, folder_path, path_in_repo, **_):
        UPLOADS.append((path_in_repo, sorted(f.name for f in Path(folder_path).iterdir())))


fake("kaggle_secrets", UserSecretsClient=lambda: types.SimpleNamespace(get_secret=lambda name: "test-token"))
fake("huggingface_hub", HfApi=Api)
fake("IPython"), fake("IPython.display", HTML=str, display=lambda *a: None)


def cells(name):
    notebook = json.loads((BACKEND / "notebooks" / name).read_text(encoding="utf-8-sig"))
    for cell in notebook["cells"]:
        if cell["cell_type"] == "code":
            source = "".join(cell["source"])
            yield "\n".join(l for l in source.splitlines() if not l.lstrip().startswith(("!", "%")))


def run(name, folder, data_name, frame):
    """Run every cell except the upload, with Kaggle paths moved to a scratch folder."""
    frame.to_csv(folder / data_name, index=False)
    space = {"display": lambda *a: None}
    for source in cells(name):
        if "HF_REPO_ID" in source:
            continue
        source = source.replace("/kaggle/working/exports", folder.as_posix())
        source = source.replace("/kaggle/working", folder.as_posix()).replace("from __future__ import annotations", "")
        source = source.replace('device="cuda"', 'device="cpu"')  # no GPU needed here
        with contextlib.redirect_stdout(io.StringIO()):
            exec(source, space)
    return space


def market(until=pd.Timestamp.now().normalize()):
    rows = []
    for county in ("Meru", "Nairobi"):
        for product, base in (("Dry Maize", 50), ("Mixed Beans", 120)):
            for i, date in enumerate(pd.date_range("2023-01-07", until, freq="7D")):
                if i % 17:  # leave gaps
                    price = base * (1 + 0.2 * np.sin(date.month / 2)) * rng.uniform(0.9, 1.1)
                    rows.append([date.strftime("%Y-%m-%d"), county, "Town", product, "Kg", price, price * 1.2, 100, ""])
    columns = "date county market product unit wholesale retail supply_volume flag".split()
    return pd.DataFrame(rows, columns=columns)


warnings.filterwarnings("ignore")
for path in BACKEND.glob("notebooks/*.ipynb"):
    for source in cells(path.name):
        ast.parse(source)

with tempfile.TemporaryDirectory() as scratch:
    folder = Path(scratch)
    space = run("2-train-prices.ipynb", folder, "msimu_market_dataset.csv", market())
    train, test, rows, out = space["train"], space["test"], space["rows"], space["forecast"]
    assert (train["period"] + train["h"]).max() < space["VAL_START"] < space["TEST_START"] <= test["period"].min(), "date leak"
    price = space["monthly"].set_index(space["SERIES"] + ["period"])["price"]
    for row in rows.sample(50, random_state=1).itertuples():
        assert np.isclose(row.target_price, price[(row.county, row.product, row.unit, row.period + row.h)]), "target misaligned"
    assert "preprocess" in space["final"].named_steps, "server app.py needs a 'preprocess' step"
    assert len(out) and ((out["low"] <= out["likely"]) & (out["likely"] <= out["high"])).all(), "bad price range"
    assert out["month"].min() > f"{pd.Timestamp.now():%Y-%m}", "forecast is not in the future"
    assert out["start"].eq("recorded").all(), "estimated without shop prices"
    assert UPLOADS == [("app", ["forecasts.json", "history.json", "prices.json"])], "app files not uploaded"
    print("ok 2-train-prices.ipynb")

# shop prices: a steady crop is estimated, a noisy one is not, and old wholesale data still gives forecasts
with tempfile.TemporaryDirectory() as scratch:
    folder = Path(scratch)
    now = pd.Timestamp.now().normalize()
    old = market(until=now - pd.DateOffset(months=5))
    months = pd.date_range("2023-01-31", now - pd.DateOffset(months=1), freq="ME")
    local = old[old["county"] == "Meru"].assign(month=lambda f: f["date"].str[:7]).groupby(["product", "month"])["wholesale"].median()
    shop = []
    for product, noise in (("Dry Maize", 0.02), ("Mixed Beans", 0.6)):
        for month in months:
            base = local.get((product, f"{month:%Y-%m}"), local[product].iloc[-1])
            shop.append([f"{month:%Y-%m-%d}", "Meru", product, base / 0.9 * rng.uniform(1 - noise, 1 + noise)])
    pd.DataFrame(shop, columns=["date", "county", "product", "retail"]).to_csv(folder / "msimu_retail_dataset.csv", index=False)
    newer_wfp = market().assign(county="WFP Meru South")
    UPLOADS.clear()
    space = run("2-train-prices.ipynb", folder, "msimu_market_dataset.csv", pd.concat([old, newer_wfp]))
    assert set(space["estimates"]) == {"Dry Maize"}, f"wrong crops estimated: {set(space['estimates'])}"
    out = space["forecast"]
    assert set(out.loc[out["start"] == "estimated", "product"]) == {"Dry Maize"}
    assert "Mixed Beans" in set(out["product"]), "a crop with no estimate lost its forecast"
    assert out["month"].min() >= f"{now:%Y-%m}", "past month in the forecast"
    assert space["monthly"].query("county == 'Meru'")["period"].max() == space["HOME_LAST"], "estimate saved as a real price"
    items = {i["crop"]: i for i in json.loads((folder / "app" / "prices.json").read_text())["items"]}
    assert items["maize"]["estimated"] and items["maize"]["shop"]["price"] > 0
    assert "estimated" not in items["beans"] and items["beans"]["shop"]["price"] > 0
print("ok shop price estimate")

print("All training checks passed")

# extra sources: good files pass, wrong files fail loudly; the training notebooks use them
source = next(s for s in cells("1-prepare-data.ipynb") if "def prepare_wfp" in s)
names = {"FEWS_COUNTY_FIX", "FEWS_PRODUCTS", "MAX_RETAIL_AGE_DAYS", "prepare_retail", "WFP_PRODUCTS", "prepare_wfp", "prepare_ocean", "prepare_rainfall", "add_ocean", "MAX_RAIN_AGE_DAYS"}
helpers = [n for s in cells("1-prepare-data.ipynb") for n in ast.parse(s.replace("from __future__ import annotations", "")).body
           if getattr(n, "name", "") in {"clean_col_name", "normalize_headers"}]
picked = helpers + [n for n in ast.parse(source).body
                    if (getattr(n, "name", None) or getattr(getattr(n, "targets", [None])[0], "id", None)) in names]
import io, re
from typing import Any
space = {"pd": pd, "io": io, "re": re, "Any": Any}
exec(compile(ast.Module(picked, []), "extra", "exec"), space)
space_03 = space
months = pd.date_range("2006-01-15", "2026-10-15", freq="MS")
wfp = pd.DataFrame({"date": months.strftime("%Y-%m-%d"), "admin2": "Meru South", "market": "Town", "commodity": "Maize (white)",
                    "unit": "90 KG", "priceflag": "actual", "pricetype": "Wholesale", "currency": "KES",
                    "price": 4500 * rng.uniform(0.9, 1.1, len(months))})
good = space["prepare_wfp"](wfp.to_csv(index=False))
assert good["product"].eq("Dry Maize").all() and good["wholesale"].between(44, 56).all(), "bag price not turned into kg"
oni = "SEAS YR TOTAL ANOM\n" + "".join(f"{s} {y} 27.0 0.5\n" for y in range(1960, 2027)
                                       for s in "DJF JFM FMA MAM AMJ MJJ JJA JAS ASO SON OND NDJ".split())
ocean = space["prepare_ocean"](oni)
for bad in ("a,b\n1,2\n", wfp.head(5).to_csv(index=False)):
    try:
        space["prepare_wfp"](bad)
        raise AssertionError("bad price file accepted")
    except ValueError:
        pass

# rainfall: forecasts and the tag row are left out, old files are refused
today = pd.Timestamp("2026-12-28")
tag = "#date,#adm,#p,#r,#r,#r,#r,#v\n"
head = "date,adm_id,PCODE,rfh,rfh_avg,r1h,r3h,version\n"
body = "2026-12-01,1,KE012057,5,8,9,20,final\n2026-12-11,1,KE012057,6,8,10,21,prelim\n2026-12-21,1,KE012057,7,8,11,22,forecast\n"
rain = space["prepare_rainfall"](head + tag + body, today)
assert rain["date"].tolist() == ["2026-12-01", "2026-12-11"], "forecast or tag row kept"
assert space["add_ocean"](rain, ocean)["oni"].notna().all(), "ocean signal not joined"
for bad in (head + "2026-04-01,1,KE012057,5,8,9,20,final\n", head + "2026-12-21,1,KE012057,7,8,11,22,forecast\n", "a,b\n1,2\n"):
    try:
        space["prepare_rainfall"](bad, today)
        raise AssertionError("bad rainfall file accepted")
    except ValueError:
        pass

with tempfile.TemporaryDirectory() as scratch:
    folder = Path(scratch)
    history = market().head(150).assign(county="WFP Meru South", product="Dry Maize")
    run_market = run("2-train-prices.ipynb", folder, "msimu_market_dataset.csv", pd.concat([market(), history]))
    assert any(n.endswith("+wfp") for n in run_market["fitted"]), "WFP history not tried"
    assert not run_market["forecast"]["county"].str.startswith("WFP").any()
# shop prices: retail rows for every county are kept, and an old Meru file is refused
fews = pd.DataFrame({"admin_1": ["Meru", "Meru", "Nairobi", None], "market": ["Meru", "Meru", "Toi", "Kilifi"], "product": "Maize Grain (White)",
                     "price_type": ["Retail", "Wholesale", "Retail", "Retail"],
                     "unit": "kg", "currency": "KES", "period_date": "2026-11-30", "value": [60, 50, 70, 80]}).to_csv(index=False)
kept = space_03["prepare_retail"](fews, today)
assert sorted(zip(kept["county"], kept["retail"])) == [("Kilifi", 80), ("Meru", 60), ("Nairobi", 70)], "wrong shop rows kept"
assert set(kept["product"]) == {"Dry Maize"}
for bad, when in ((fews, today + pd.Timedelta(days=120)), ("a,b\n1,2\n", today)):
    try:
        space_03["prepare_retail"](bad, when)
        raise AssertionError("bad shop price file accepted")
    except ValueError:
        pass
print("ok extra sources")

# notebook 1 must read the combined .csv.gz and raw export columns
import gzip, re
from datetime import datetime, timezone
from typing import Any
space = {"Any": Any, "pd": pd, "re": re, "Path": Path, "datetime": datetime, "timezone": timezone}
wanted = {"clean_col_name", "normalize_headers", "parse_observation_dates", "parse_market_price", "build_market_frame",
          "_read_market_file", "_has_market_schema", "MARKET_COLUMNS", "MARKET_HEADER_ALIASES", "MARKET_ACTIVE_SOURCE"}
for source in cells("1-prepare-data.ipynb"):
    for node in ast.parse(source.replace("from __future__ import annotations", "")).body:
        name = getattr(node, "name", None) or getattr(getattr(node, "targets", [None])[0], "id", None)
        if name in wanted:
            exec(compile(ast.Module([node], []), name, "exec"), space)
with tempfile.TemporaryDirectory() as scratch:
    path = Path(scratch) / "prices.csv.gz"
    with gzip.open(path, "wt") as stream:
        stream.write("date,county,market,product,variety,unit,wholesale,retail,flag\n2026-01-05,Meru,Town,Maize,,Kg,45,55,\n")
    raw = space["_read_market_file"](path)[0][1]
    assert space["_has_market_schema"](raw.columns), "combined file rejected"
    row = space["build_market_frame"](raw, "f", "f", "h").iloc[0]
    assert (row["product"], row["unit"], row["wholesale"], row["flag"]) == ("Maize", "Kg", 45, "")
export = pd.DataFrame([{"Market": "Town", "Commodity": "Maize", "Classification": "-", "Grade": "-", "Sex": "-",
                        "Wholesale": "45.00/Kg", "Retail": "55.00/Kg", "Supply Volume": "1,200", "County": "Meru", "Date": "2026-01-05"}])
row = space["build_market_frame"](export, "f", "f", "h").iloc[0]
assert (row["unit"], row["wholesale"], row["supply_volume"]) == ("Kg", 45, 1200)
print("ok 1 price file reader")

# notebook 1 runs from start to finish on made-up downloads, and notebook 3 reads what it wrote
def shop_text():
    month = pd.Timestamp.now() - pd.Timedelta(days=30)
    return f"market,product,price_type,unit,currency,period_date,value\nMeru,Maize Grain (White),Retail,kg,KES,{month:%Y-%m-%d},60\n"

def downloads(space, broken=()):
    days = [pd.Timestamp(y, m, d) for y in (2024, 2025, 2026, 2027) for m in range(1, 13) for d in (1, 11, 21)]
    days = [d for d in days if d <= pd.Timestamp.now() - pd.Timedelta(days=10)]
    rain_text = "date,adm_id,PCODE,rfh,rfh_avg,r1h,r3h,version\n" + "".join(
        f"{d:%Y-%m-%d},1,KE012057,5,8,9,20,final\n" for d in days)
    replies = {space["HDX_API"]: json.dumps({"result": {"resources": [{"name": "a-subnat-full.csv", "url": "rain"}]}}),
               "rain": rain_text, space["ONI_URL"]: oni, space["FEWS_URL"]: shop_text(), space["WFP_URL"]: wfp.to_csv(index=False)}

    def fetch(url):
        if url in broken:
            raise OSError("offline")
        return replies[url]
    return fetch

def prepare(folder, broken=()):
    space = {"__name__": "nb1"}
    for source in cells("1-prepare-data.ipynb"):
        with contextlib.redirect_stdout(io.StringIO()):
            exec(source.replace("/kaggle/working", folder.as_posix()), space)
        if "def fetch_text" in source:
            space["fetch_text"] = downloads(space, [space[name] for name in broken])
    return folder / "exports"

with tempfile.TemporaryDirectory() as scratch:
    folder = Path(scratch)
    market().to_csv(folder / "prices.csv", index=False)
    os.environ["MSIMU_MARKET_MANUAL_FILE"] = str(folder / "prices.csv")
    out = prepare(folder)
    written = pd.read_csv(out / "msimu_market_dataset.csv")
    assert written["county"].str.startswith("WFP ").any() and written["county"].eq("Meru").any(), "a price source is missing"
    # tables: the crop part cannot run offline, and that must not stop the rain table
    os.environ["MSIMU_TABLES_SCRIPT"] = (folder / "missing.py").as_uri()
    UPLOADS.clear()
    try:
        run("3-build-tables.ipynb", folder, "msimu_weather_dataset.csv", pd.read_csv(out / "msimu_weather_dataset.csv"))
        raise AssertionError("a failed table did not fail the run")
    except RuntimeError as error:
        assert "crop" in str(error) and "rain" not in str(error), f"wrong table failed: {error}"
    assert UPLOADS == [("tables/rain.json", [])], "rain table not uploaded"
    assert json.loads((folder / "rain.json").read_text())["areas"]["KE012"], "rain table empty"
    out = prepare(folder, broken=("HDX_API", "WFP_URL", "FEWS_URL"))
    assert not (out / "msimu_weather_dataset.csv").exists(), "a stale rain file was left behind"
    assert len(pd.read_csv(out / "msimu_market_dataset.csv")), "prices lost when a download failed"
    report = json.loads((out / "msimu_run_report.json").read_text())
    assert {e["source"] for e in report["sources"] if e["status"] == "failed"} == {"hdx rainfall", "wfp prices", "fews shop prices"}
    assert not (out / "msimu_retail_dataset.csv").exists(), "a stale shop price file was left behind"
    del os.environ["MSIMU_MARKET_MANUAL_FILE"]
print("ok 1 end to end, then 3\nAll notebook checks passed")
