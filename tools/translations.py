"""Turkish, Polish and Spanish texts: src/lang/tr.json, pl.json and es.json map each English text of the app to its translation.

The English texts are collected from src/ui/ (ts/*.ts: the first argument of L, Lf and Ln; index.html: its static texts)
and src/main.rs (the argument of l("en")). A text with two translations gets a context: L('Clear') and L('Clear@sky').

  python tools/translations.py            report missing and unused keys per language (exit 1 if any is missing)
  python tools/translations.py eksik pl   print the missing keys of pl as a JSON object with empty values, to translate
  python tools/translations.py temizle    drop unused keys from all files
"""
import json
import glob
import os
import re
import sys
from html.parser import HTMLParser

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DILLER = ('tr', 'pl', 'es')
# static texts of index.html that are the same in every language
SABIT = {'25:00', 'Aurora', 'Bokeh', 'Bundle', 'Dil / Language', 'English', 'Español', 'PIN', 'Polski', 'RYOCS', 'Spotify', 'Türkçe', 'Windows', 'uygulama yeniden yüklenir / the app reloads'}
JS = "'((?:[^'\\\\]|\\\\.)*)'"
RS = '"((?:[^"\\\\]|\\\\.)*)"'


def coz(s):
    """A JS or Rust string literal's body as the text it gives at runtime."""
    def kac(m):
        c = m.group(1)
        if c[0] == 'u':
            return chr(int(c[1:], 16)) if len(c) == 5 else chr(int(c[2:-1], 16))
        return {'n': '\n', 't': '\t', 'r': '\r', '0': '\0'}.get(c, c)
    return re.sub(r'\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|.)', kac, s)


class Statik(HTMLParser):
    """What translateStatic (boot.ts) looks up: whole text nodes and these attributes."""
    def __init__(self):
        super().__init__()
        self.k, self.kod = set(), False

    def handle_starttag(self, ad, oz):
        self.kod = ad in ('script', 'style')
        self.k |= {v.strip() for a, v in oz if v and a in ('title', 'aria-label', 'placeholder', 'alt')}

    def handle_endtag(self, ad):
        self.kod = False

    def handle_data(self, v):
        if not self.kod:
            self.k.add(v.strip())


def tara():
    """(texts, texts after a number, calls the dictionary cannot match)."""
    ui = ''.join(open(f, encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(KOK, 'src', 'ui', 'ts', '**', '*.ts'), recursive=True)))
    html = Statik()
    html.feed(open(os.path.join(KOK, 'src', 'ui', 'index.html'), encoding='utf-8').read())
    rs = open(os.path.join(KOK, 'src', 'main.rs'), encoding='utf-8').read()
    # L('en'), Lf('en',...) (fills {0}, {1}…) and Ln('en',n) (text after the number n), in '' or ""
    q = '(?:' + JS + '|' + RS + ')'
    ui_k = re.compile(r'\bL([fn]?)\(\s*' + q + r'\s*[,)]')
    rs_k = re.compile(r'\bl\(\s*' + RS + r'\s*\)')
    bul = list(ui_k.finditer(ui))
    k = {coz(m[2] or m[3]) for m in bul}
    sayili = {coz(m[2] or m[3]) for m in bul if m[1] == 'n'}
    k |= html.k - SABIT
    k |= {coz(m[1]) for m in rs_k.finditer(rs)}
    # a call whose text is not one plain literal (a variable, a template, a joined string, a raw string) never finds its translation
    def kacan(metin, desen, cagri):
        tamam = {m.start() for m in desen.finditer(metin)}
        return [metin[m.start():m.start() + 70] for m in re.finditer(cagri, metin) if m.start() not in tamam]
    kacak = kacan(ui, ui_k, r'\bL[fn]?\((?!\))') + kacan(rs, rs_k, r'(?<!fn )\bl\((?!\))')
    # @ and lower-case letters at the end are dropped on screen: only next to the plain text, so no text loses its end by accident
    kacak += sorted(x for x in k if re.search('@[a-z]+$', x) and re.sub('@[a-z]+$', '', x) not in k)
    return {x for x in k if x.strip() and re.search('[A-Za-z]', x)}, sayili, kacak


def metinler():
    return tara()[0]


PLURAL = {'pl': ('one', 'few', 'many'), 'es': ('one',)}  # Ln texts: the forms Intl.PluralRules gives for whole numbers


def oku(d):
    return json.load(open(os.path.join(KOK, 'src', 'lang', d + '.json'), encoding='utf-8'))


def yaz(d, v):
    with open(os.path.join(KOK, 'src', 'lang', d + '.json'), 'w', encoding='utf-8', newline='\n') as f:
        json.dump(dict(sorted(v.items(), key=lambda x: x[0].lower())), f, ensure_ascii=False, indent=0)
        f.write('\n')


def anahtarlar(d, k, sayili):
    """Every key the language needs: the texts, plus a form per plural category for each text after a number."""
    return k | {f'{x}#{c}' for x in sayili for c in PLURAL.get(d, ())}


def denetle():
    k, sayili, kacak = tara()
    ok = not kacak
    for x in kacak:
        print('FAIL translations: not a plain text, it never gets translated: ' + x.replace('\n', ' '))
    yer = lambda x: sorted(re.findall(r'\{\d\}', x))
    for d in DILLER:
        s, gerek = oku(d), anahtarlar(d, k, sayili)
        eksik = sorted(x for x in gerek if not s.get(x))
        fazla = sorted(x for x in s if x not in gerek)
        bozuk = sorted(x for x in gerek if s.get(x) and yer(x.split('#')[0]) != yer(s[x]))
        if bozuk:
            ok = False
            print(f'FAIL translations {d}: {{0}} placeholders differ in ' + ' | '.join(bozuk[:5]))
        if eksik:
            ok = False
            print(f'FAIL translations {d}: {len(eksik)} missing, e.g. ' + ' | '.join(eksik[:5]))
        if fazla:
            print(f'NOTE translations {d}: {len(fazla)} unused (python tools/translations.py temizle)')
    if ok:
        print(f'PASS translations ({len(k)} texts in {", ".join(DILLER)})')
    return ok


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['eksik']:
        s, (k, sayili, _) = oku(a[1]), tara()
        print(json.dumps({x: '' for x in sorted(anahtarlar(a[1], k, sayili)) if not s.get(x)}, ensure_ascii=False, indent=0))
    elif a[:1] == ['temizle']:
        k, sayili, _ = tara()
        for d in DILLER:
            g = anahtarlar(d, k, sayili)
            yaz(d, {x: y for x, y in oku(d).items() if x in g})
    else:
        sys.exit(0 if denetle() else 1)
