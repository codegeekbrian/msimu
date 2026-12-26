"""Guard for the KAMIS section of notebook 03. Offline: python backend/checks/market-check.py
Add --live to also request one real page from KAMIS."""
import ast, contextlib, io, json, re, sys, time
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd

NOTEBOOK = Path(__file__).resolve().parents[1] / "03_kenya_dataset_preparation.ipynb"
cells = ["".join(c["source"]) for c in json.loads(NOTEBOOK.read_text(encoding="utf-8"))["cells"] if c["cell_type"] == "code"]
for source in cells:
    ast.parse(source)

space = {"re": re, "time": time, "pd": pd, "ACTIVE_DOMAINS": set(), "DOMAIN_FRAMES": {"market": []},
         "KAMIS_COUNTY": "Meru", "KAMIS_START_DATE": "2000-01-01", "KAMIS_ENTRIES": 2, "KAMIS_PAUSE_SECONDS": 0,
         "KAMIS_END_DATE": datetime.now(timezone.utc).strftime("%Y-%m-%d")}
exec(next(s for s in cells if "def kamis_fetch_all" in s), space)


def page(rows, last):
    table = [space["KAMIS_HEADER"]] + rows
    body = "".join("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in table)
    return f'<table>{body}</table><a href="x/market_search/{last}?a=1">Last</a>'


def row(day, wholesale="45.00/Kg", retail="50.00/Kg", county="Meru"):
    return ["Maua", "Dry Maize", "White Maize", "-", "-", wholesale, retail, "10", county, f"2026-01-{day:02d}"]


def fetch(pages):
    space["kamis_download"] = lambda url: pages.pop(0) if pages else page([], 0)
    with contextlib.redirect_stdout(io.StringIO()):
        return space["kamis_fetch_all"]()


assert len(fetch([page([row(1), row(2)], 4), page([row(3), row(4)], 4), page([row(5)], 2)])) == 5, "paging lost rows"
for bad, reason in (([page([row(1), row(2)], 4)], "partial dataset accepted"),
                    ([page([row(1, county="Embu")], 0)], "county filter not checked"),
                    (["<p>error</p>"], "broken page accepted")):
    try:
        fetch(bad)
    except (RuntimeError, ValueError):
        continue
    raise AssertionError(reason)

frame = space["build_market_frame"]([row(1), row(1), row(2), row(3, "60.00/Kg"), row(4, "-", "5.00/Kg"), row(5, "-", "-")])
assert list(frame.columns) == ["date", "market", "product", "variety", "unit", "wholesale", "retail", "flag"]
assert len(frame) == 5, "identical rows not merged"
assert list(frame["flag"]) == ["", "", "wholesale_above_retail", "unusual_price", "no_price"], list(frame["flag"])
print("ok offline")

if "--live" in sys.argv:
    real = dict(space)
    exec(next(s for s in cells if "def kamis_fetch_all" in s), real)
    real["KAMIS_ENTRIES"] = 3000
    query = f"county%5B%5D=Meru&start=2000-01-01&end={real['KAMIS_END_DATE']}&per_page=3000"
    rows, last = real["kamis_page"](real["kamis_download"](f"{real['KAMIS_URL']}?{query}"))
    sample = real["build_market_frame"](rows)
    print(f"ok live: {len(rows)} rows on page 1, last page starts at {last}, counties {sorted({r[8] for r in rows})}")
    print(f"{sample['date'].min()} to {sample['date'].max()} | {sample['product'].nunique()} products")
    print(sample["flag"].value_counts().to_dict())
    print(sample.head(3).to_string(index=False))
