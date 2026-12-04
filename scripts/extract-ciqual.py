"""Extract selected Anses-Ciqual 2025 values from the pinned English workbook."""
import hashlib
import json
from pathlib import Path
import re
import sys

import openpyxl

workbook_path = Path(sys.argv[1])
digest = hashlib.md5(workbook_path.read_bytes()).hexdigest()
if digest != 'a953e8c473d8cee24a32f89a48fbd54d':
    raise SystemExit('Ciqual workbook checksum does not match the publisher record.')

# Workbook columns and definitions are fixed by the checksum. Skip values that
# are absent, below a reporting limit or reported as traces.
columns = {
    9: 'energy_kj', 10: 'energy', 13: 'water', 14: 'protein', 16: 'carb_avail',
    17: 'fat', 18: 'sugars', 19: 'fructose', 21: 'glucose', 22: 'lactose',
    23: 'maltose', 24: 'sucrose', 25: 'starch', 26: 'fiber', 28: 'ash',
    29: 'alcohol', 31: 'sfa', 32: 'mufa', 33: 'pufa', 48: 'cholesterol',
    50: 'ca', 51: 'chloride', 52: 'cu', 53: 'fe', 54: 'iodine', 55: 'mg',
    56: 'mn', 57: 'p', 58: 'k', 59: 'se', 60: 'na', 61: 'zn',
    63: 'retinol', 64: 'bcarotene', 65: 'vitd', 66: 'd2', 67: 'd3',
    68: 'vite', 70: 'vitk', 71: 'k2', 72: 'vitc', 73: 'thiamin',
    74: 'riboflavin', 75: 'niacin', 76: 'panto', 77: 'b6', 78: 'folate_dfe',
    79: 'folate', 80: 'food_folate', 81: 'folic_acid', 82: 'b12',
}
profiles = {
    '9875': 'Pasta, dry, gluten-free (from rice and corn), cooked, no added salt',
    '9876': 'Pasta, dry, gluten-free (from red lentils), cooked, no added salt',
    '11069': 'Sage, fresh',
    '18316': 'Water kefir or Tibicos, prepacked',
    '19593': 'Yogurt or fermented milk, plain',
    '19594': 'Yogurt or fermented milk, plain, 0% fat',
    '12115': "Emmental cheese, from cow's milk",
    '12729': "Edam cheese, from cow's milk",
    '12060': 'Feta-type cheese, 100% from cow\'s milk',
    '19590': "Mozzarella cheese, from cow's milk",
    '20917': 'Tempeh',
    '20160': 'Cep or boletus mushroom, raw',
    '22010': 'Egg, hard-boiled',
    '22011': 'Egg, poached',
    '26065': 'European pilchard or sardine, raw',
    '26080': 'Gilthead seabream, wild, raw',
    '26088': 'Gilthead seabream, raw, farmed',
    '26101': 'Bonito, raw',
    '27031': 'Gilthead seabream, roasted/baked',
}
profile_species = {
    '20160': 'Boletus edulis',
    '26065': 'Sardina pichardus (Walbaum, 1792)',
    '26080': 'Sparus aurata',
    '26088': 'Sparus aurata',
    '26101': 'Sarda sarda (Bloch, 1793)',
    '27031': 'Sparus aurata',
}
# For these animal products the workbook explicitly reports total fiber as zero.
fiber_zero_profiles = {'22010', '22011', '26065', '26080', '26088', '26101', '27031'}
supplement_matches = {
    '20057': ('brokoli/cig', 'Broccoli, raw', ('chloride',)),
    '20059': ('ispanak/cig', 'Spinach, raw', ('chloride',)),
    '13007': ('frenk_uzumu/cig', 'Black currant, raw', ('iodine', 'fiber')),
    '13020': ('bektasi/cig', 'Gooseberry, raw', ('iodine',)),
    '13126': ('murver/cig', 'Elderberry, berries, raw', ('iodine',)),
    '53100': ('plantain/cig', 'Plantain banana, raw', ('iodine',)),
    '13054': ('karambola/cig', 'Carambola, flesh and skin, raw', ('iodine',)),
    '13056': ('cerimoya/cig', 'Cherimoya, flesh without skin, raw', ('iodine',)),
    '20116': ('lahana/cig', 'White cabbage, raw', ('chloride',)),
    '20052': ('enginar/cig', 'Artichoke, globe, raw', ('iodine',)),
    '20065': ('alabas/cig', 'Kohlrabi, raw', ('iodine',)),
    '20171': ('marul/cig', 'Cos or romaine lettuce, raw', ('chloride', 'iodine')),
    '20127': ('semizotu/cig', 'Purslane, leaf, raw', ('iodine',)),
    '20521': ('mercimek_filizi/filiz', 'Lentils seeds, sprouted, fresh, raw', ('fiber',)),
    '20199': ('tere/cig', 'Garden cress, raw', ('iodine',)),
    '20022': ('su_teresi/cig', 'Watercress, raw', ('iodine',)),
    '20038': ('karahindiba/cig', 'Dandelion, raw', ('iodine',)),
    '20196': ('yer_elmasi/cig', 'Jerusalem artichoke, raw', ('iodine',)),
    '20181': ('yaban_havucu/cig', 'Parsnip, raw', ('iodine',)),
    '20201': ('isvec_salgami/cig', 'Rutabaga or Swede, raw', ('iodine',)),
    '9690': ('bulgur/kuru', 'Wheat, bulgur, raw', ('iodine',)),
    '9610': ('irmik/toz', 'Durum wheat semolina, raw', ('iodine',)),
    '9322': ('arpa_inci/pismis', 'Pearled barley, boiled/cooked in water, no added salt', ('iodine',)),
    '9390': ('cavdar/kuru', 'Rye, wholegrain, raw', ('chloride', 'iodine')),
    '9380': ('karabugday/kuru', 'Buckwheat, wholegrain, raw', ('iodine',)),
    '9621': ('bugday_kepegi/kuru', 'Wheat bran', ('iodine',)),
    '9320': ('arpa/kuru', 'Barley, wholegrain, raw', ('chloride',)),
    '9360': ('sorgum/kuru', 'Sorghum, wholegrain, raw', ('chloride',)),
    '15026': ('pekan/cig', 'Pecan nut, no added salt', ('iodine',)),
    '15027': ('makadamya/cig', 'Macadamia nut, no added salt', ('iodine',)),
    '20105': ('kuzugobegi/cig', 'Morel, raw', ('chloride',)),
    '20103': ('horoz_mantari/cig', 'Chanterelle or girolle mushroom, raw', ('chloride', 'iodine')),
    '11014': ('maydanoz/taze', 'Parsley, fresh', ('chloride',)),
    '18073': ('hazir_kahve/icecek', 'Instant coffee, no added sugars, ready-to-drink', ('iodine',)),
    '19021': ('sut_tozu/toz', 'Milk powder, whole', ('iodine',)),
    '19250': ('koyun_sutu/icecek', 'Sheep milk, whole', ('chloride', 'iodine')),
    '22000': ('yumurta/cig', 'Egg, raw', ('k2',)),
    '22001': ('yumurta_aki/cig', 'Egg white, raw', ('iodine', 'k2')),
    '22002': ('yumurta_sarisi/cig', 'Egg yolk, raw', ('iodine', 'k2')),
    '16414': ('tereyagi/yag', 'Butter, unknown fat content, unsalted (average)', ('k2',)),
    '40052': ('dana_yurek/cig', 'Heart, beef, raw', ('iodine',)),
    '40111': ('tavuk_ciger/cig', 'Liver, chicken, raw', ('chloride', 'iodine')),
    '27009': ('alabalik/cig', 'Rainbow trout, raw, farmed', ('chloride', 'iodine', 'k2')),
}


def positive_amount(cell):
    text = str(cell).strip().replace(',', '.')
    if re.fullmatch(r'\d+(?:\.\d+)?', text) and float(text) > 0:
        return float(text)
    return None


book = openpyxl.load_workbook(workbook_path, read_only=True, data_only=True)
records = {}
for row in book['food composition'].iter_rows(values_only=True):
    code = str(row[6])
    if code not in profiles and code not in supplement_matches:
        continue
    actual_name = ' '.join(row[7].split())
    expected_name = profiles[code] if code in profiles else supplement_matches[code][1]
    if actual_name != expected_name or code in records:
        raise SystemExit(f'Unexpected Ciqual food number or name: {code} ({actual_name})')
    if code in profile_species and ' '.join((row[8] or '').split()) != profile_species[code]:
        raise SystemExit(f'Unexpected Ciqual scientific name: {code} ({row[8]})')
    values = {}
    for index, key in columns.items():
        if code in supplement_matches and key not in {'water', 'protein', 'fat', 'na', *supplement_matches[code][2]}:
            continue
        amount = positive_amount(row[index])
        if amount is not None:
            values[key] = amount
        elif key == 'fiber' and code in fiber_zero_profiles:
            if str(row[index]).strip() != '0':
                raise SystemExit(f'Expected a numerical Ciqual fiber zero: {code}')
            values[key] = 0
    record = {'id': code, 'name': actual_name, 'values': values}
    if code in supplement_matches:
        record['form'] = supplement_matches[code][0]
        keys = supplement_matches[code][2]
        if not set(keys) <= values.keys():
            raise SystemExit(f'Missing selected Ciqual values: {code}')
        if keys != ('chloride',):
            record['nutrients'] = list(keys)
    records[code] = record
if set(records) != set(profiles) | set(supplement_matches):
    raise SystemExit('Missing Ciqual food record.')

output = {
    'source': {
        'publisher': 'Anses', 'edition': 'Ciqual 2025',
        'url': 'https://doi.org/10.57745/RDMHWY',
        'englishWorkbook': 'https://doi.org/10.5281/zenodo.17550133',
        'licence': 'CC BY 4.0', 'workbookMd5': digest,
    },
    'records': list(records.values()),
}
(Path(__file__).resolve().parents[1] / 'data/raw/CIQUAL_2025_SUBSET.json').write_text(
    json.dumps(output, ensure_ascii=False, indent=2) + '\n', encoding='utf-8',
)
