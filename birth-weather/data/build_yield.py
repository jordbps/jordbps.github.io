"""Builds yield.json from the two PSA tables in this folder.

Yield (tonnes per hectare) = palay production / area harvested, by province and half-year.
Half-years with under 100 hectares harvested are left out because their yields are too erratic.
Run from this folder: python3 build_yield.py
"""
import csv, json, re

FIRST, LAST = 1987, 2026
# Places whose name here differs from PSA's, or that PSA has since split.
RENAME = {
    'Davao de Oro': ['Davao de Oro (Compostela Valley)'],
    'Cotabato': ['Cotabato (North Cotabato)'],
    'Maguindanao': ['Maguindanao del Sur', 'Maguindanao del Norte'],  # old Maguindanao is filed under del Sur
    'Tawi-Tawi': ['Tawi-tawi'],
    'Davao City': ['City of Davao'],
    'Philippines': ['PHILIPPINES'],
}

def load(path):
    rows = list(csv.reader(open(path, encoding='utf-8-sig')))
    head = rows[0][2:]
    num = lambda c: float(c) if re.fullmatch(r'-?[\d.]*\d[\d.]*', c) else 0
    return [(r[1].strip('. '), dict(zip(head, map(num, r[2:])))) for r in rows[1:] if len(r) > 5]

prod, area = load('psa-palay-production-tonnes.csv'), load('psa-palay-area-harvested-ha.csv')
assert [p[0] for p in prod] == [a[0] for a in area]
clean = [re.sub(r'\s*[a-d]/$', '', p[0]) for p in prod]  # drop footnote marks such as "a/"
names = sorted({n for n in clean if 'REGION' not in n and n != 'PHILIPPINES'} - {x for v in RENAME.values() for x in v} | set(RENAME))

out = {}
for name in names:
    idx = [i for i, n in enumerate(clean) if n in RENAME.get(name, [name])]
    series = []
    for year in range(FIRST, LAST + 1):
        for half in (1, 2):
            key = f'{year} Semester {half}'
            pairs = [(prod[i][1][key], area[i][1][key]) for i in idx if prod[i][1][key] and area[i][1][key]]
            p, a = sum(x[0] for x in pairs), sum(x[1] for x in pairs)
            series.append(round(p / a, 2) if a >= 100 else None)
    if sum(v is not None for v in series) >= 10:
        out[name] = series
with open('yield.json', 'w') as f:
    f.write('{"first":%d,"places":{\n' % FIRST + ',\n'.join(json.dumps(k) + ':' + json.dumps(v, separators=(',', ':')) for k, v in out.items()) + '\n}}\n')
print(len(out), 'places')
