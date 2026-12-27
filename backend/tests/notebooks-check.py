"""Guard for the training notebooks: runs them on made-up data, offline. Run: python backend/tests/notebooks-check.py"""
import ast, contextlib, io, json, sys, tempfile, types, warnings
from pathlib import Path

import numpy as np
import pandas as pd

BACKEND = Path(__file__).resolve().parents[1]
rng = np.random.default_rng(1)


def fake(name, **members):
    """Stand in for a package the check does not need."""
    module = sys.modules[name] = types.ModuleType(name)
    module.__dict__.update(members)
    return module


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


def weather():
    dates = [f"{y}-{m:02d}-{d:02d}" for y in range(2005, 2025) for m in range(1, 13) for d in (1, 11, 21)]
    rows = []
    for adm in range(6):
        for date, rain in zip(dates, rng.gamma(2, 20, len(dates))):
            rows.append([date, adm, rain, rain * 3, rain * 9, rain, "x/africa-ken-rainfall-subnational/f.csv"])
    return pd.DataFrame(rows, columns=["date", "adm_id", "rfh", "r1h", "r3h", "rfq", "_source_path"])


def market():
    rows = []
    for county in ("Meru", "Nairobi"):
        for product, base in (("Maize", 50), ("Beans", 120)):
            for i, date in enumerate(pd.date_range("2023-01-07", "2026-12-20", freq="7D")):
                if i % 17:  # leave gaps
                    price = base * (1 + 0.2 * np.sin(date.month / 2)) * rng.uniform(0.9, 1.1)
                    rows.append([date.strftime("%Y-%m-%d"), county, "Town", product, "kg", price, price * 1.2, 100, ""])
    columns = "date county market product unit wholesale retail supply_volume flag".split()
    return pd.DataFrame(rows, columns=columns)


def soil():
    measured = pd.DataFrame({"_source_file": "kenya_long_term_soil_trials.xlsx",
                             "site": np.repeat(["A", "B", "C", "D"], 30), "nh4": rng.random(120), "no3": rng.random(120)})
    estimates = pd.DataFrame({"_source_file": "stdfine_mir_soil_predictions", "predph": rng.random(50) + 5})
    for target in ("ph", "toc", "tn", "clay", "silt", "sand", "bd"):
        measured[target] = measured["nh4"] * 3 + rng.random(120)
    return pd.concat([measured, estimates], ignore_index=True)


def check_weather(space, ocean):
    assert not [f for f in space["FEATURES"] if f.endswith("q")], "answer-revealing column used"
    assert space["history"]["period"].max() < space["TEST_START"] <= space["test"]["period"].min(), "date leak"
    tried = set(space["selection_df"]["candidate"])
    assert any(n.endswith("+ocean") for n in tried) == ocean, "ocean signal not tried as expected"
    assert_server_reads(space)


def assert_server_reads(space):
    """server/app.py must give the same forecasts as the notebook, from the saved file."""
    import joblib
    fake("gradio", Blocks=None), fake("spaces", GPU=lambda f: f)
    fake("huggingface_hub", hf_hub_download=None, list_repo_files=lambda repo: [])
    source = (BACKEND / "server" / "app.py").read_text(encoding="utf-8").split("with gr.Blocks()")[0]
    server = {}
    with contextlib.redirect_stdout(io.StringIO()):
        exec(source, server)
    bundle = joblib.load(space["MODEL_PATH"])
    inputs = server["list_inputs"](bundle)
    latest = space["latest"].iloc[0]
    out = server["predict"](bundle, inputs, [latest[f] for f in inputs])
    saved = space["latest_forecasts_df"]
    for target, value in out["predictions"].items():
        want = saved[(saved["target"] == target) & (saved["adm_id"] == latest["adm_id"])]["prediction"].iloc[0]
        assert not isinstance(value, str) and np.isclose(value, want, atol=1e-3), (target, value, want)
    # the models themselves must be readable too, even when "usual" wins on made-up data
    for names in (["fast_model"], ["direct_model+ocean", "residual_model+ocean"] if space["OCEAN"] else ["residual_model"]):
        column, step = space["TARGETS"]["next_3_months"]
        rows = space["rows"]
        part = space["seasonal_features"](rows, rows, column, step)
        entry = dict(bundle["targets"]["next_3_months"], method=names[0],
                     models={n: space["use_cpu"](space["fit_candidate"](n, part)) for n in names},
                     features=space["list_features"](names[0]))
        row = space["add_lookup_features"](space["latest"].head(1), entry["seasonal_lookup"], column, step)
        want = space["predict_target"](entry, row)[0]
        got = server["predict_seasonal"](bundle, entry, {f: latest[f] for f in inputs})
        assert np.isclose(got, want, atol=1e-3), (names, got, want)


warnings.filterwarnings("ignore")
for path in BACKEND.glob("notebooks/*.ipynb"):
    for source in cells(path.name):
        ast.parse(source)

with tempfile.TemporaryDirectory() as scratch:
    folder = Path(scratch)
    space = run("04b_train_weather_model.ipynb", folder, "msimu_weather_dataset.csv", weather())
    check_weather(space, ocean=False)
    space = run("04c_train_market_model.ipynb", folder, "msimu_market_dataset.csv", market())
    train, test, rows, out = space["train"], space["test"], space["rows"], space["forecast"]
    assert (train["period"] + train["h"]).max() < space["VAL_START"] < space["TEST_START"] <= test["period"].min(), "date leak"
    price = space["monthly"].set_index(space["SERIES"] + ["period"])["price"]
    for row in rows.sample(50, random_state=1).itertuples():
        assert np.isclose(row.target_price, price[(row.county, row.product, row.unit, row.period + row.h)]), "target misaligned"
    assert "preprocess" in space["final"].named_steps, "server app.py needs a 'preprocess' step"
    assert len(out) and ((out["low"] <= out["likely"]) & (out["likely"] <= out["high"])).all(), "bad price range"
    assert out["month"].min() > "2026-12", "forecast is not in the future"
    print("ok 04c_train_market_model.ipynb")

    space = run("04a_train_soil_model.ipynb", folder, "msimu_soil_dataset.csv", soil())
    assert "context_frame" not in space, "self-training is back"
    for item in space["trained"].values():
        assert item["metrics"]["split"].startswith("site holdout") and "site" not in item["features"]
    print("ok 04a_train_soil_model.ipynb")

space = {}
tree = ast.parse(next(s for s in cells("03_kenya_dataset_preparation.ipynb") if "def isda_value" in s))
exec(compile(ast.Module([n for n in tree.body if getattr(n, "name", "") == "isda_value"], []), "isda", "exec"), space)
assert space["isda_value"]([{"value": {"value": 6.2}}]) == 6.2 and space["isda_value"](3) == 3
print("ok 03 iSDA unpack\nAll notebook checks passed")

# extra sources: good files pass, wrong files fail loudly; the training notebooks use them
source = next(s for s in cells("03_kenya_dataset_preparation.ipynb") if "def prepare_wfp" in s)
names = {"WFP_PRODUCTS", "prepare_wfp", "prepare_ocean", "prepare_rainfall", "add_ocean", "MAX_RAIN_AGE_DAYS"}
helpers = [n for s in cells("03_kenya_dataset_preparation.ipynb") for n in ast.parse(s.replace("from __future__ import annotations", "")).body
           if getattr(n, "name", "") in {"clean_col_name", "normalize_headers"}]
picked = helpers + [n for n in ast.parse(source).body
                    if (getattr(n, "name", None) or getattr(getattr(n, "targets", [None])[0], "id", None)) in names]
import io, re
from typing import Any
space = {"pd": pd, "io": io, "re": re, "Any": Any}
exec(compile(ast.Module(picked, []), "extra", "exec"), space)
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
tag = "#date,#adm,#r,#r,#r,#v\n"
head = "date,adm_id,rfh,r1h,r3h,version\n"
body = "2026-12-01,1,5,9,20,final\n2026-12-11,1,6,10,21,prelim\n2026-12-21,1,7,11,22,forecast\n"
rain = space["prepare_rainfall"](head + tag + body, today)
assert rain["date"].tolist() == ["2026-12-01", "2026-12-11"], "forecast or tag row kept"
assert space["add_ocean"](rain, ocean)["oni"].notna().all(), "ocean signal not joined"
for bad in (head + "2026-04-01,1,5,9,20,final\n", head + "2026-12-21,1,7,11,22,forecast\n", "a,b\n1,2\n"):
    try:
        space["prepare_rainfall"](bad, today)
        raise AssertionError("bad rainfall file accepted")
    except ValueError:
        pass

with tempfile.TemporaryDirectory() as scratch:
    folder = Path(scratch)
    history = market().head(150).assign(county="WFP Meru South", product="Maize")
    run_market = run("04c_train_market_model.ipynb", folder, "msimu_market_dataset.csv", pd.concat([market(), history]))
    assert any(n.endswith("+wfp") for n in run_market["fitted"]), "WFP history not tried"
    assert not run_market["forecast"]["county"].str.startswith("WFP").any()
    data = weather().assign(oni=lambda f: rng.normal(0, 1, len(f)))
    data = data.drop(data[data["adm_id"] == 0].index[-1:])  # one area a period behind
    run_weather = run("04b_train_weather_model.ipynb", folder, "msimu_weather_dataset.csv", data)
    assert run_weather["TARGETS"]["next_10_days"][1] == 2, "target starts before the reading is published"
    assert "0" not in set(run_weather["latest"]["adm_id"]), "old reading used for a forecast"
    assert run_weather["OCEAN"] == ["oni"] and run_weather["frame"]["oni"].notna().mean() > 0.9, "ocean signal not joined"
    check_weather(run_weather, ocean=True)
print("ok extra sources")

# notebook 03 must read the combined .csv.gz and raw export columns
import gzip, re
from datetime import datetime, timezone
from typing import Any
space = {"Any": Any, "pd": pd, "re": re, "Path": Path, "datetime": datetime, "timezone": timezone}
wanted = {"clean_col_name", "normalize_headers", "parse_observation_dates", "parse_market_price", "build_market_frame",
          "_read_market_file", "_has_market_schema", "MARKET_COLUMNS", "MARKET_HEADER_ALIASES", "MARKET_ACTIVE_SOURCE"}
for source in cells("03_kenya_dataset_preparation.ipynb"):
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
