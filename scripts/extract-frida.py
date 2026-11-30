"""Extract reviewed DTU Frida 5.5 matches from the pinned public workbook."""
import hashlib
import json
from pathlib import Path
import sys

import openpyxl

source = {
    'publisher': 'DTU National Food Institute',
    'edition': 'Frida 5.5',
    'url': 'https://doi.org/10.11583/DTU.29500682',
    'license': 'CC BY 4.0',
    'workbookMd5': 'b553eed6805e3cd8856663421de0f1fe',
}
matches = {
    1851: ('kayisi/cig', 'Apricot, raw', ('mo', 'iodine')),
    1852: ('erik/cig', 'Plum, raw', ('mo',)),
    1853: ('seftali/cig', 'Peach, raw', ('mo',)),
    21: ('limon/cig', 'Lemon, raw', ('iodine',)),
    1858: ('kivi/cig', 'Kiwi fruit, raw', ('biotin', 'mo')),
    1850: ('ahududu/cig', 'Raspberry, raw', ('mo',)),
    364: ('ayva/cig', 'Quinces, raw', ('iodine',)),
    559: ('havuc/cig', 'Carrot, raw', ('mo',)),
    740: ('taze_sogan/cig', 'Onions, spring, raw', ('iodine',)),
    17: ('brokoli/cig', 'Broccoli, raw', ('biotin',)),
    14: ('karnabahar/cig', 'Cauliflower, all varieties, raw', ('iodine',)),
    8: ('maydanoz/taze', 'Parsley, raw', ('mo',)),
    23: ('karalahana/cig', 'Kale, raw', ('iodine',)),
    480: ('yulaf/kuru', 'Oats, rolled, not enriched', ('mo', 'iodine')),
    1252: ('pirinc_beyaz/kuru', 'Rice, polished, raw', ('iodine',)),
    1799: ('kirmizi_mercimek/kuru', 'Lentils, red, dried, raw', ('mo',)),
    1800: ('yesil_mercimek/kuru', 'Lentils, green, dried, raw', ('biotin', 'mo')),
    1803: ('nohut/kuru', 'Chickpeas, dry, raw', ('biotin', 'mo')),
    302: ('findik/cig', 'Hazelnut, dried', ('mo',)),
    370: ('susam/kuru', 'Sesame seeds, whole', ('biotin', 'mo')),
    1507: ('kabak_cekirdegi/kuru', 'Pumpkin seed, dried', ('biotin', 'mo')),
    12: ('yogurt/cig', 'Yogurt plain, whole milk', ('biotin', 'chloride')),
    194: ('elma_suyu/icecek', 'Apple juice, canned or bottled', ('iodine',)),
    1868: ('havuc_suyu/icecek', 'Carrot juice', ('iodine',)),
    1815: ('kuru_fasulye/haslanmis', 'White beans, dried and boiled', ('biotin', 'mo')),
    34: ('uskumru/cig', 'Mackerel, raw', ('biotin', 'iodine')),
    72: ('morina/cig', 'Cod, fillet, raw', ('biotin', 'iodine')),
    1121: ('sardalya/konserve', 'Sardine, in oil, canned', ('iodine',)),
}
parameters = {
    'Water': ('water', 'g'), 'Protein': ('protein', 'g'), 'Fat': ('fat', 'g'), 'Sodium': ('na', 'mg'),
    'Biotin': ('biotin', 'µg'), 'Molybdenum': ('mo', 'µg'), 'Iodine': ('iodine', 'µg'), 'Chloride': ('chloride', 'mg'),
}

input_path = Path(sys.argv[1])
if hashlib.md5(input_path.read_bytes()).hexdigest() != source['workbookMd5']:
    raise SystemExit('Frida workbook checksum does not match the publisher record.')
workbook = openpyxl.load_workbook(input_path, read_only=True, data_only=True)
units = {row[1]: row[2] for row in workbook['Parameter'].iter_rows(min_row=2, max_col=3, values_only=True)}
for name, (_, unit) in parameters.items():
    if units[name] != f'{unit}/100g':
        raise SystemExit(f'Frida unit changed: {name}: {units[name]}')

records = {
    code: {'id': code, 'name': name, 'form': form, 'comparison': {}, 'values': {}}
    for code, (form, name, _) in matches.items()
}
for row in workbook['Data_Normalised'].iter_rows(min_row=2, values_only=True):
    code, name, nutrient_name, amount, count, reference, borrowed = (row[i] for i in (0, 2, 5, 7, 11, 12, 13))
    if code not in records or nutrient_name not in parameters:
        continue
    record = records[code]
    key, unit = parameters[nutrient_name]
    if name != record['name'] or not isinstance(amount, (int, float)) or amount < 0:
        raise SystemExit(f'Frida record mismatch: {code}/{nutrient_name}')
    if key in ('water', 'protein', 'fat', 'na'):
        record['comparison'][key] = amount
    if key in matches[code][2]:
        if not isinstance(count, int) or count < 1 or not reference or borrowed != 'NULL' or amount <= 0:
            raise SystemExit(f'Unsupported Frida cell: {code}/{nutrient_name}')
        record['values'][key] = {'amount': round(amount, 6), 'unit': unit, 'references': str(reference), 'analyses': count}
for code, record in records.items():
    if set(record['values']) != set(matches[code][2]) or not {'water', 'protein', 'fat'} <= record['comparison'].keys():
        raise SystemExit(f'Incomplete Frida record: {code}')

output = Path(__file__).resolve().parents[1] / 'data/raw/FRIDA_55_SUBSET.json'
output.write_text(json.dumps({'source': source, 'records': list(records.values())}, ensure_ascii=False, indent=2) + '\n')
