"""Guard for the training notebooks: runs them on made-up data, offline. Run: python backend/checks/notebooks-check.py"""
import ast, contextlib, io, json, tempfile, warnings
from pathlib import Path

import numpy as np
import pandas as pd

BACKEND = Path(__file__).resolve().parents[1]
rng = np.random.default_rng(1)


def cells(name):
    notebook = json.loads((BACKEND / name).read_text(encoding="utf-8-sig"))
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
    dates = pd.date_range("2008-01-31", periods=200, freq="ME")
    rows = []
    for place in ("Meru", "Nairobi"):
        for product, base in (("Maize", 50), ("Beans", 120), ("Diesel", 100)):
            for i, date in enumerate(dates):
                if i % 17:  # leave gaps
                    price = base * (1 + i / 300) * rng.uniform(0.9, 1.1)
                    rows.append([place, product, "Local", "Retail", "kg", "KES", date, price, "x/fewsnet/f.csv"])
    columns = "market product product_source price_type unit currency period_date value _source_path".split()
    return pd.DataFrame(rows, columns=columns)


def soil():
    measured = pd.DataFrame({"_source_file": "kenya_long_term_soil_trials.xlsx",
                             "site": np.repeat(["A", "B", "C", "D"], 30), "nh4": rng.random(120), "no3": rng.random(120)})
    estimates = pd.DataFrame({"_source_file": "stdfine_mir_soil_predictions", "predph": rng.random(50) + 5})
    for target in ("ph", "toc", "tn", "clay", "silt", "sand", "bd"):
        measured[target] = measured["nh4"] * 3 + rng.random(120)
    return pd.concat([measured, estimates], ignore_index=True)


warnings.filterwarnings("ignore")
for path in BACKEND.glob("*.ipynb"):
    for source in cells(path.name):
        ast.parse(source)

with tempfile.TemporaryDirectory() as scratch:
    folder = Path(scratch)
    for notebook, data_name, make in (
        ("04b_train_weather_model.ipynb", "msimu_weather_dataset.csv", weather),
        ("04c_train_market_model.ipynb", "msimu_market_dataset.csv", market),
    ):
        space = run(notebook, folder, data_name, make())
        assert not [f for f in space["FEATURES"] if f.endswith("q")], "answer-revealing column used"
        train, test = space["train"], space["test"]
        step = space["step"]
        assert (train["period"] + step).max() < space["VAL_START"] < space["TEST_START"] <= test["period"].min(), "date leak"
        rows = space["rows"]
        expected = space["lookup"](space["frame"], space["column"], step)[rows.index]
        assert np.allclose(rows["y"], expected), "target misaligned"
        assert "preprocess" in space["final"].named_steps, "Space app.py needs a 'preprocess' step"
        if "market" in notebook:
            assert "Diesel" not in set(space["frame"]["product"]), "fuel not removed"
        print("ok", notebook)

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
