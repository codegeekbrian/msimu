"""Full national KAMIS price history, one compressed file. Resumable. Run: python backend/scripts/backfill-prices.py"""
import csv, gzip, io, re, sys, time, zlib
from html.parser import HTMLParser
from pathlib import Path

import requests

URL = "https://kamis.kilimo.go.ke/site/market"
PAGE, MAX_MB = 3000, 60
OUT = Path(__file__).resolve().parents[1] / "data" / "prices" / "kenya"
PARTS = OUT / "raw" / "history"
COLUMNS = "Commodity,Classification,Grade,Sex,Market,Wholesale,Retail,Supply Volume,County,Date".split(",")
used = 0


class Table(HTMLParser):
    def __init__(self):
        super().__init__()
        self.rows, self.row, self.cell = [], None, None

    def handle_starttag(self, tag, attrs):
        if tag == "tr":
            self.row = []
        elif tag in ("td", "th") and self.row is not None:
            self.cell = ""

    def handle_data(self, data):
        if self.cell is not None:
            self.cell += data

    def handle_endtag(self, tag):
        if tag in ("td", "th") and self.cell is not None:
            self.row.append(self.cell.strip())
            self.cell = None
        elif tag == "tr" and self.row:
            self.rows.append(self.row)
            self.row = None


def fetch(url):
    """Page text, downloaded compressed. Three tries."""
    global used
    for attempt in range(3):
        try:
            reply = requests.get(url, headers={"Accept-Encoding": "gzip"}, timeout=120, stream=True)
            reply.raise_for_status()
            body = reply.raw.read(decode_content=False)
            used += len(body)
            if reply.headers.get("Content-Encoding") == "gzip":
                body = zlib.decompress(body, 31)
            return body.decode("utf-8", "replace")
        except Exception:
            if attempt == 2:
                raise
            time.sleep(10)


def product_rows(product):
    offset, rows = 0, []
    while True:
        table = Table()
        table.feed(fetch(f"{URL}{f'/{offset}' if offset else ''}?product={product}&per_page={PAGE}"))
        if table.rows and table.rows[0] != COLUMNS:
            raise ValueError(f"unexpected columns {table.rows[0]}")
        found = table.rows[1:]
        if found and rows[-len(found):] == found:
            raise ValueError(f"page at offset {offset} repeats the one before")
        rows += found
        if len(found) < PAGE:
            return rows
        offset += PAGE
        if used > MAX_MB * 1e6:
            raise SystemExit(f"STOPPED: more than {MAX_MB} MB downloaded")
        time.sleep(1)


def save(path, rows):
    buffer = io.StringIO()
    writer = csv.writer(buffer, lineterminator="\n")
    writer.writerows([COLUMNS, *rows])
    path.write_bytes(gzip.compress(buffer.getvalue().encode("utf-8"), 9))


def main():
    PARTS.mkdir(parents=True, exist_ok=True)
    listed = re.findall(r"<option[^>]*value=.(\d+).[^>]*>\s*([^<]+?)\s*</option>", fetch(f"{URL}?per_page=10"))
    products = {int(number): name for number, name in listed if number != name}  # leaves out the page-size choices
    if len(products) < 100:
        sys.exit(f"Only {len(products)} crops listed; the page has changed")
    failed = []
    for count, (number, name) in enumerate(sorted(products.items()), 1):
        part = PARTS / f"{number}.csv.gz"
        if part.exists():
            continue
        try:
            rows = product_rows(number)
        except Exception as error:
            failed.append(name)
            print(f"{count}/{len(products)} {name}: FAILED {type(error).__name__}: {error}", flush=True)
            continue
        save(part, rows)
        print(f"{count}/{len(products)} {name}: {len(rows):,} rows | {used / 1e6:.1f} MB used", flush=True)
    everything = {}
    for part in PARTS.glob("*.csv.gz"):
        with gzip.open(part, "rt", encoding="utf-8", newline="") as stream:
            everything.update(dict.fromkeys(map(tuple, list(csv.reader(stream))[1:])))  # drops repeats
    rows = sorted(everything, key=lambda r: (r[-1], r[0], r[4]))
    target = OUT / ("kenya-history-partial.csv.gz" if failed else "kenya-history.csv.gz")
    save(target, rows)
    print(f"{len(rows):,} rows, {rows[0][-1]} to {rows[-1][-1]}, {target.stat().st_size / 1e6:.1f} MB -> {target}")
    if failed:
        sys.exit(f"INCOMPLETE, run again. Failed: {', '.join(failed)}")


if __name__ == "__main__":
    main()
