"""Aggregate the September spending workbook to the keys used by the area fiches.

Usage: python scripts/import-advance-detail-2026-3.py official.xlsx official.csv
The source files remain outside the repository.
"""
import argparse
import csv
import hashlib
import json
from collections import defaultdict
from decimal import Decimal
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parents[1]
SOURCE_URL = 'https://data.buenosaires.gob.ar/dataset/presupuesto-ejecutado/resource/638aff64-24fe-4ac8-9645-f55680ad9bbc'
CODES = ['Car', 'Jur', 'Sjur', 'Ent', 'UE', 'Prog', 'Fin', 'Fun', 'Inciso', 'Eco']
FIELDS = {'s': 'Sanción', 'v': 'Vigente', 'd': 'Devengado'}

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('workbook', type=Path)
parser.add_argument('csv', type=Path)
args = parser.parse_args()

book = openpyxl.load_workbook(args.workbook, read_only=True, data_only=True)
sheet = book.active
records = iter(sheet.values)
headers = next(records)
groups = {}
controls = defaultdict(lambda: dict.fromkeys(FIELDS, Decimal(0)))
source_rows = 0
for values in records:
    row = dict(zip(headers, values))
    if not row['Car']:
        continue
    source_rows += 1
    codes = tuple(str(int(row[k] or 0)) for k in CODES)
    fiscal = codes[-1].startswith(('21', '22'))
    names = [row['Desc_Inc' if k == 'Inciso' else 'Desc_' + k] for k in CODES]
    group = groups.setdefault(codes, {'codes': codes, 'names': names,
                                     'fiscal': fiscal, **dict.fromkeys(FIELDS, Decimal(0))})
    for key, field in FIELDS.items():
        value = Decimal(str(row[field] or 0))
        group[key] += value
        controls[fiscal][key] += value
book.close()

# The CSV rounds individual devengado cells to pesos. Credit amounts are exact in both formats.
csv_controls = defaultdict(lambda: dict.fromkeys(FIELDS, 0))
with args.csv.open(encoding='cp1252', newline='') as f:
    csv_rows = 0
    for row in csv.DictReader(f, delimiter=';'):
        csv_rows += 1
        for key, field in FIELDS.items():
            csv_controls[row['Eco'].startswith(('21', '22'))][key] += int(row[field].replace('.', ''))
assert csv_rows == source_rows
for fiscal in controls:
    for key in FIELDS:
        assert abs(controls[fiscal][key] - csv_controls[fiscal][key]) <= (source_rows / 2 if key == 'd' else 0)

report = json.loads((ROOT / 'data/budget/2026/2026-3.json').read_text(encoding='utf8'))
for key in FIELDS:
    assert abs(controls[True][key] - Decimal(str(report['fiscalTotals'][key]))) < Decimal('0.1'), key

def numbers(row):
    return {**row, **{k: int(row[k]) if row[k] == int(row[k]) else float(row[k]) for k in FIELDS}}

dataset = {'schemaVersion': 2, 'year': 2026, 'quarter': 3, 'date': report['date'],
           'sourceFile': args.workbook.name, 'sourceUrl': SOURCE_URL, 'sourceSheet': sheet.title,
           'sourceRows': source_rows, 'sha256': hashlib.sha256(args.workbook.read_bytes()).hexdigest(),
           'csvSha256': hashlib.sha256(args.csv.read_bytes()).hexdigest(),
           'fiscalTotals': numbers(controls[True]), 'financialTotals': numbers(controls[False]),
           'rows': [numbers(row) for _, row in sorted(groups.items())]}
(ROOT / 'data/budget/2026/detail-2026-3.json').write_bytes(
    (json.dumps(dataset, ensure_ascii=False, separators=(',', ':')) + '\n').encode('utf8'))
interest = numbers({k: sum(row[k] for row in groups.values() if row['codes'][-1] == '21410000') for k in FIELDS})
report['interest'] = {**interest, 'code': '21410000', 'sourceUrl': SOURCE_URL}
(ROOT / 'data/budget/2026/2026-3.json').write_bytes(
    (json.dumps(report, ensure_ascii=False, separators=(',', ':')) + '\n').encode('utf8'))
print(f'{source_rows} registros de origen, {len(groups)} combinaciones conciliadas con el expediente.')
