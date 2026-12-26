"""Build the price dataset from KAMIS for model training. The app never runs this.

Run: python backend/kamis/fetch-kamis.py      (settings: kamis.settings.json)
"""
import csv, gzip, html, json, re, statistics, sys, time, urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUTPUT = HERE.parent / "data" / "kamis"
URL = "https://kamis.kilimo.go.ke/site/market{offset}?product={product}&per_page={size}"
HEADER = ["Commodity", "Classification", "Grade", "Sex", "Market", "Wholesale", "Retail", "Supply Volume", "County", "Date"]
COLUMNS = ["date", "county", "market", "commodity", "classification", "grade", "unit", "wholesale", "retail", "supply", "flag"]


def download(url):
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Accept-Encoding": "gzip"})
    for attempt in (1, 2, 3):
        try:
            with urllib.request.urlopen(request, timeout=180) as response:
                body = response.read()
                if response.headers.get("Content-Encoding") == "gzip":
                    body = gzip.decompress(body)
                return body.decode("utf-8", "replace")
        except OSError as error:
            if attempt == 3:
                raise
            print(f"  retry {attempt}: {error}")
            time.sleep(10 * attempt)


def parse(page):
    """Table rows as lists. Stops loudly if KAMIS changes its columns."""
    rows = [
        [html.unescape(re.sub(r"<[^>]+>", "", c)).strip() for c in re.findall(r"<t[hd][^>]*>(.*?)</t[hd]>", tr, re.S)]
        for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", page, re.S)
    ]
    if not rows or rows[0] != HEADER:
        raise ValueError(f"Unexpected table columns: {rows[0] if rows else 'no table'}")
    return [r for r in rows[1:] if len(r) == len(HEADER)]


def price(text):
    found = re.match(r"([\d.]+)/(.+)", text)
    return (float(found[1]), found[2]) if found else (None, "")


def tidy(row):
    commodity, classification, grade, _sex, market, wholesale, retail, supply, county, date = row
    (low, unit_low), (high, unit_high) = price(wholesale), price(retail)
    return {"date": date[:10], "county": county, "market": market, "commodity": commodity,
            "classification": classification, "grade": grade, "unit": unit_high or unit_low,
            "wholesale": low, "retail": high, "supply": supply, "flag": ""}


def flag(rows):
    """Mark doubtful rows; training decides what to do with them. Nothing is changed or invented."""
    typical = {}
    for r in rows:
        if r["retail"]:
            typical.setdefault((r["classification"], r["unit"]), []).append(r["retail"])
    typical = {key: statistics.median(values) for key, values in typical.items()}
    for r in rows:
        middle, retail = typical.get((r["classification"], r["unit"])), r["retail"]
        if retail and r["wholesale"] and r["wholesale"] > retail:
            r["flag"] = "wholesale_above_retail"
        elif retail and not middle / 3 <= retail <= middle * 3:
            r["flag"] = "unusual_price"
    return rows


def fetch(product, settings):
    size, offset, kept, last_page = settings["per_page"], 0, {}, None
    wanted = {c.lower() for c in settings["counties"]}
    while True:
        page = parse(download(URL.format(offset=f"/{offset}" if offset else "", product=product, size=size)))
        if not page or page == last_page:
            break
        for row in map(tidy, page):
            if row["date"] >= settings["since"] and (not wanted or row["county"].lower() in wanted):
                kept[tuple(row.values())] = row  # identical rows collapse into one
        oldest = min(r[9][:10] for r in page)
        print(f"  offset {offset}: {len(page)} rows back to {oldest}, kept {len(kept)}", flush=True)
        if len(page) < size or max(r[9][:10] for r in page) < settings["since"]:
            break
        offset, last_page = offset + size, page
        time.sleep(settings["pause_seconds"])
    return sorted(kept.values(), key=lambda r: (r["date"], r["market"], r["classification"]))


def save(name, rows):
    OUTPUT.mkdir(parents=True, exist_ok=True)
    part = OUTPUT / f"{name}.part"
    with part.open("w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, COLUMNS)
        writer.writeheader()
        writer.writerows(rows)
    part.replace(OUTPUT / f"{name}.csv")


def main():
    settings = json.loads((HERE / "kamis.settings.json").read_text(encoding="utf-8"))
    failed = []
    for name, product in settings["products"].items():
        print(name)
        try:
            rows = flag(fetch(product, settings))
            if not rows:
                raise ValueError("no rows matched the settings")
            save(name, rows)
            flagged = sum(bool(r["flag"]) for r in rows)
            print(f"  saved {len(rows)} rows, {rows[0]['date']} to {rows[-1]['date']}, {flagged} flagged")
        except (OSError, ValueError) as error:
            failed.append(name)
            print(f"  FAILED: {error}. Any old file is left as it was.", file=sys.stderr)
    if failed:
        sys.exit(f"Not updated: {', '.join(failed)}")


if __name__ == "__main__":
    main()
