# Saves the latest KAMIS wholesale prices (KSh per kg) to prices.json. Old file is kept if nothing is fetched.
import json, re, sys, html, statistics, urllib.request
from pathlib import Path

listing = (Path(__file__).resolve().parent.parent / 'data' / 'crops.data.js').read_text(encoding='utf-8')
CROP_LIST = json.loads(listing[listing.index('{'):listing.rindex('}') + 1])
PRODUCTS = {crop: c['kamis_id'] for crop, c in CROP_LIST.items() if c.get('kamis_id')}
URL = 'https://kamis.kilimo.go.ke/site/market?product={}&per_page=3000'

def read(pid):
    req = urllib.request.Request(URL.format(pid), headers={'User-Agent': 'Mozilla/5.0'})
    page = urllib.request.urlopen(req, timeout=90).read().decode('utf-8', 'replace')
    for tr in re.findall(r'<tr[^>]*>(.*?)</tr>', page, re.S):
        c = [html.unescape(re.sub(r'<[^>]+>', '', x)).strip() for x in re.findall(r'<td[^>]*>(.*?)</td>', tr, re.S)]
        price = re.match(r'([\d.]+)/Kg', c[5], re.I) if len(c) >= 10 else None
        if price:
            yield {'market': c[4], 'county': c[8], 'date': c[9][:10], 'price': float(price[1])}

def pick(rows):
    meru = [r for r in rows if r['county'].lower() == 'meru']
    pool = meru or rows
    date = max(r['date'] for r in pool)
    day = [r for r in pool if r['date'] == date]
    return {'price': round(statistics.median(r['price'] for r in day)), 'date': date,
            'place': ', '.join(sorted({r['market'] for r in day})[:2]) if meru else 'Kenya'}

items = []
for crop, pid in PRODUCTS.items():
    try:
        items.append({'crop': crop, **pick(list(read(pid)))})
        print(items[-1])
    except Exception as err:
        print('FAILED', crop, err, file=sys.stderr)
if not items:
    sys.exit('No prices fetched; prices.json left as it was.')
(Path(__file__).resolve().parent.parent / 'prices.json').write_text(json.dumps({'source': 'KAMIS', 'items': items}, indent=1), encoding='utf-8')
