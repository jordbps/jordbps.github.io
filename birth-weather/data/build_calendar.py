"""Builds ricecalendar.json from the Philippine rows of RiceAtlas (days are days of the year).

Each season is [name, planting starts, planting peak, harvest peak, harvest ends].
Run from this folder: python3 build_calendar.py
"""
import csv, json

RENAME = {'North Cotabato': 'Cotabato', 'Compostela Valley': 'Davao de Oro', 'Dinagat Island': 'Dinagat Islands', 'Western Samar': 'Samar'}
NEIGHBOUR = {'Metro Manila': 'Bulacan', 'Davao Occidental': 'Davao del Sur', 'Tawi-Tawi': 'Sulu'}  # not in RiceAtlas
SEASON = {'Wet': 'wet-season', 'Dry': 'dry-season', 'Third': 'third-season'}

out = {}
for r in csv.DictReader(open('riceatlas-philippines.csv')):
    out[RENAME.get(r['SUB_REGION'], r['SUB_REGION'])] = [
        [SEASON[r[f'NAME{s}']]] + [int(r[f'{k}{s}']) for k in ('PLANT_ST', 'PLANT_PK', 'HARV_PK', 'HARV_END')]
        for s in (1, 2, 3) if int(r[f'PLANT_PK{s}'])]
with open('ricecalendar.json', 'w') as f:
    f.write('{"neighbour":' + json.dumps(NEIGHBOUR) + ',"places":{\n' + ',\n'.join(json.dumps(k) + ':' + json.dumps(v, separators=(',', ':')) for k, v in sorted(out.items())) + '\n}}\n')
print(len(out), 'places')
