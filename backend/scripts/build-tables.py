"""Builds crop-needs, fertiliser-prices and season-signals into backend/data/tables. Fails loudly."""
import json
import os
from io import StringIO
from pathlib import Path
from urllib.request import Request, urlopen
import pandas as pd

DATA = Path(__file__).resolve().parents[1] / 'data'
SOURCES, TABLES = DATA / 'sources', DATA / 'tables'
URLS = {
    'ecocrop.csv': 'https://raw.githubusercontent.com/OpenCLIM/ecocrop/main/EcoCrop_DB.csv',
    'oni.txt': 'https://www.cpc.ncep.noaa.gov/data/indices/oni.ascii.txt',
    'dmi.txt': 'https://psl.noaa.gov/gcos_wgsp/Timeseries/Data/dmi.had.long.data',
}
# The crop list the app uses; read from the repository when this file runs on its own (notebook 04a).
listed = Path(__file__).resolve().parents[2] / 'frontend' / 'data' / 'crops.data.js'
LIST = os.environ.get('MSIMU_CROP_LIST') or (listed.as_uri() if listed.exists() else
        'https://raw.githubusercontent.com/codegeekbrian/msimu/develop/frontend/data/crops.data.js')
listing = urlopen(LIST, timeout=60).read().decode('utf-8')
CROPS = {crop: c['species'] for crop, c in json.loads(listing[listing.index('{'):listing.rindex('}') + 1]).items()}
NEEDS = ['TMIN', 'TOPMN', 'TOPMX', 'TMAX', 'RMIN', 'ROPMN', 'ROPMX', 'RMAX', 'PHMIN', 'PHOPMN',
         'PHOPMX', 'PHMAX', 'ALTMX', 'TEXT', 'TEXTR', 'DRA', 'DRAR', 'DEP', 'DEPR', 'FER', 'FERR', 'GMIN', 'GMAX']
NEARBY = ['Meru', 'Embu', 'Tharaka-Nithi', 'Kirinyaga', 'Nyeri', 'Laikipia', 'Isiolo']
NOT_LISTED = ['chia']


def fetch(name):
    path = SOURCES / name
    if not path.exists():
        request = Request(URLS[name], headers={'User-Agent': 'msimu'})
        path.write_bytes(urlopen(request, timeout=60).read())
    return path


def crop_needs():
    db = pd.read_csv(fetch('ecocrop.csv'), encoding='latin1')
    name = db['ScientificName'].str.strip()
    rows = []
    for crop, species in CROPS.items():
        found = db[name.str.startswith(species)]
        if found.empty:
            assert crop in NOT_LISTED, f'{species} missing from ECOCROP'
            print(f'WARNING: {crop} is not in ECOCROP, its needs are left blank')
            rows.append({'crop': crop, 'source_name': 'not in ECOCROP'})
            continue
        exact = found[name[found.index] == species]
        row = (exact if len(exact) else found).iloc[0]
        rows.append({'crop': crop, 'source_name': row['ScientificName'], **row[NEEDS].to_dict()})
    return pd.DataFrame(rows)


def fertiliser_prices():
    prices = pd.read_csv(next((DATA / 'prices' / 'kenya').glob('kenya-prices_*.csv.gz')), low_memory=False)
    rows = prices[prices['product'].eq('Fertilizer') & prices['unit'].eq('Kg')].copy()
    rows['date'] = pd.to_datetime(rows['date'])
    rows = rows[(rows['date'] >= rows['date'].max() - pd.Timedelta(days=180)) & rows['retail'].gt(0)]
    out = []
    for variety, group in rows.groupby('variety'):
        near = group[group['county'].isin(NEARBY)]
        used, area = (near, 'near Meru') if len(near) >= 10 else (group, 'all Kenya')
        out.append({'fertiliser': variety, 'retail_ksh_per_kg': round(used['retail'].median(), 1),
                    'records': len(used), 'area': area, 'latest': used['date'].max().date()})
    return pd.DataFrame(out).query('records >= 10')


def season_signals():
    oni = pd.read_csv(fetch('oni.txt'), sep=r'\s+')
    months = 'DJF JFM FMA MAM AMJ MJJ JJA JAS ASO SON OND NDJ'.split()
    oni['month'] = oni['SEAS'].map({s: i + 1 for i, s in enumerate(months)})
    oni = oni.rename(columns={'YR': 'year', 'ANOM': 'oni'})[['year', 'month', 'oni']]
    lines = [p for p in fetch('dmi.txt').read_text().splitlines()[1:] if len(p.split()) == 13]
    dmi = pd.read_csv(StringIO('\n'.join(lines)), sep=r'\s+', header=None)
    dmi = dmi.melt(id_vars=0, var_name='month', value_name='dmi').rename(columns={0: 'year'})
    dmi = dmi[dmi['dmi'] > -99]
    out = oni.merge(dmi, on=['year', 'month'], how='left')
    return out[out['year'] >= 1981].sort_values(['year', 'month'])


if __name__ == '__main__':
    SOURCES.mkdir(parents=True, exist_ok=True)
    TABLES.mkdir(parents=True, exist_ok=True)
    for file, build in [('crop-needs', crop_needs), ('fertiliser-prices', fertiliser_prices),
                        ('season-signals', season_signals)]:
        table = build()
        assert len(table), f'{file} is empty'
        table.to_csv(TABLES / f'{file}.csv', index=False)
        print(f'--- {file}: {len(table)} rows')
        print(table.tail(8).to_string(index=False, max_colwidth=28))
