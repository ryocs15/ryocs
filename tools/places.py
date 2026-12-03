"""Builds data/places.tsv (country -> province -> district list for the place picker) from GeoNames dumps.

Usage:  python tools/places.py <folder with admin1CodesASCII.txt and admin2Codes.txt>
        (https://download.geonames.org/export/dump/, CC BY 4.0)
Row:    country<TAB>province code<TAB>district code (empty for a province)<TAB>geonameid<TAB>name
Coordinates are not stored: the app looks the chosen place up by its geonameid.
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SUFFIXES = (' İlçesi', ' District')


def clean(s):
    s = s.strip()
    for e in SUFFIXES:
        if s.endswith(e):
            s = s[:-len(e)]
    return s.replace('\t', ' ')


def main(folder):
    rows = []
    for file, parts in (('admin1CodesASCII.txt', 2), ('admin2Codes.txt', 3)):
        for l in open(os.path.join(folder, file), encoding='utf-8'):
            k = l.rstrip('\n').split('\t')
            if len(k) < 4 or not k[3].isdigit():
                continue
            codes = k[0].split('.')
            if len(codes) != parts or not clean(k[1]):
                continue
            rows.append((codes[0], codes[1], codes[2] if parts == 3 else '', k[3], clean(k[1])))
    rows.sort()
    target = os.path.join(ROOT, 'data', 'places.tsv')
    os.makedirs(os.path.dirname(target), exist_ok=True)
    with open(target, 'w', encoding='utf-8', newline='\n') as f:
        f.writelines('\t'.join(r) + '\n' for r in rows)
    # self-check: the case that started this (Köyceğiz in Muğla, not the village in Şırnak)
    assert ('TR', '48', '', '304183', 'Muğla') in rows
    assert ('TR', '48', '8631961', '8631961', 'Köyceğiz') in rows
    assert not any(r[4].endswith(SUFFIXES) for r in rows)
    print('OK', len(rows), os.path.getsize(target), 'bytes')


if __name__ == '__main__':
    main(sys.argv[1])
