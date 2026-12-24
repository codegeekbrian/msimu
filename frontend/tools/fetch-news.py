# Saves farm headlines to news.json. On failure the old file is kept and the exit code is 1.
import json, re, sys, html, datetime as dt, urllib.request, xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from pathlib import Path

SOURCES = {'Kilimo News': 'https://kilimonews.co.ke/feed/'}
TAGS = {'prices': r'price|market|export|auction|sale', 'weather': r'rain|drought|weather|climate',
        'policy': r'government|bill|ministry|county|policy|budget', 'crops': r'maize|bean|potato|coffee|tea|avocado|crop|seed'}

def read(name, url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    for i in ET.fromstring(urllib.request.urlopen(req, timeout=30).read()).iter('item'):
        title, link = i.findtext('title', '').strip(), i.findtext('link', '').strip()
        words = html.unescape(re.sub(r'<[^>]+>', ' ', i.findtext('description', ''))).split()
        tag = next((t for t, p in TAGS.items() if re.search(r'\b(' + p + r')', title, re.I)), 'tips')
        if title and link.startswith('https://'):
            yield {'tag': tag, 'title': title, 'link': link, 'source': name, 'excerpt': ' '.join(words[:14]),
                   'date': parsedate_to_datetime(i.findtext('pubDate')).date().isoformat()}

items = []
for name, url in SOURCES.items():
    try:
        items += read(name, url)
    except Exception as err:
        print('FAILED', name, err, file=sys.stderr)
if not items:
    sys.exit('No news fetched; news.json left as it was.')
items.sort(key=lambda i: i['date'], reverse=True)
out = Path(__file__).resolve().parent.parent / 'news.json'
out.write_text(json.dumps({'as_of': dt.date.today().isoformat(), 'items': items[:25]}, ensure_ascii=False, indent=1), encoding='utf-8')
print('Saved', len(items[:25]), 'stories')
