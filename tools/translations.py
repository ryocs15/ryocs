"""Turkish, Polish and Spanish texts: src/lang/tr.json, pl.json and es.json map each English text of the app to its translation.

The English texts are collected from src/ui/ (ts/*.ts: the first argument of L, Lf and Ln; index.html: its static texts)
and src/*.rs (the argument of l("en")). A text with two translations gets a context: L('Clear') and L('Clear@sky').

  python tools/translations.py            report missing and unused keys per language (exit 1 if any is missing)
  python tools/translations.py missing pl   print the missing keys of pl as a JSON object with empty values, to translate
  python tools/translations.py clean    drop unused keys from all files
"""
import json
import glob
import os
import re
import sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGS = ('tr', 'pl', 'es')
# static texts of index.html that are the same in every language
SAME = {'25:00', 'Aurora', 'Bokeh', 'Bundle', 'Dil / Language', 'English', 'Español', 'PIN', 'Polski', 'RYOCS', 'Spotify', 'Türkçe', 'Windows', 'uygulama yeniden yüklenir / the app reloads'}
JS = "'((?:[^'\\\\]|\\\\.)*)'"
RS = '"((?:[^"\\\\]|\\\\.)*)"'


def decode(s):
    """A JS or Rust string literal's body as the text it gives at runtime."""
    def escape(m):
        c = m.group(1)
        if c[0] == 'u':
            return chr(int(c[1:], 16)) if len(c) == 5 else chr(int(c[2:-1], 16))
        return {'n': '\n', 't': '\t', 'r': '\r', '0': '\0'}.get(c, c)
    return re.sub(r'\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|.)', escape, s)


class StaticTexts(HTMLParser):
    """What translateStatic (boot.ts) looks up: whole text nodes and these attributes."""
    def __init__(self):
        super().__init__()
        self.k, self.code = set(), False

    def handle_starttag(self, tag, attrs):
        self.code = tag in ('script', 'style')
        self.k |= {v.strip() for a, v in attrs if v and a in ('title', 'aria-label', 'placeholder', 'alt')}

    def handle_endtag(self, tag):
        self.code = False

    def handle_data(self, v):
        if not self.code:
            self.k.add(v.strip())


def scan():
    """(texts, texts after a number, calls the dictionary cannot match)."""
    ui = ''.join(open(f, encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(ROOT, 'src', 'ui', 'ts', '**', '*.ts'), recursive=True)))
    html = StaticTexts()
    html.feed(open(os.path.join(ROOT, 'src', 'ui', 'index.html'), encoding='utf-8').read())
    rs = ''.join(open(f, encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(ROOT, 'src', '*.rs'))))
    # L('en'), Lf('en',...) (fills {0}, {1}…) and Ln('en',n) (text after the number n), in '' or ""
    q = '(?:' + JS + '|' + RS + ')'
    ui_k = re.compile(r'\bL([fn]?)\(\s*' + q + r'\s*[,)]')
    rs_k = re.compile(r'\bl\(\s*' + RS + r'\s*\)')
    found = list(ui_k.finditer(ui))
    k = {decode(m[2] or m[3]) for m in found}
    counted = {decode(m[2] or m[3]) for m in found if m[1] == 'n'}
    k |= html.k - SAME
    k |= {decode(m[1]) for m in rs_k.finditer(rs)}
    # a call whose text is not one plain literal (a variable, a template, a joined string, a raw string) never finds its translation
    def misses(text, pattern, call):
        good = {m.start() for m in pattern.finditer(text)}
        return [text[m.start():m.start() + 70] for m in re.finditer(call, text) if m.start() not in good]
    missed = misses(ui, ui_k, r'\bL[fn]?\((?!\))') + misses(rs, rs_k, r'(?<!fn )\bl\((?!\))')
    # @ and lower-case letters at the end are dropped on screen: only next to the plain text, so no text loses its end by accident
    missed += sorted(x for x in k if re.search('@[a-z]+$', x) and re.sub('@[a-z]+$', '', x) not in k)
    return {x for x in k if x.strip() and re.search('[A-Za-z]', x)}, counted, missed


def texts():
    return scan()[0]


PLURAL = {'pl': ('one', 'few', 'many'), 'es': ('one',)}  # Ln texts: the forms Intl.PluralRules gives for whole numbers


def read(d):
    return json.load(open(os.path.join(ROOT, 'src', 'lang', d + '.json'), encoding='utf-8'))


def write(d, v):
    with open(os.path.join(ROOT, 'src', 'lang', d + '.json'), 'w', encoding='utf-8', newline='\n') as f:
        json.dump(dict(sorted(v.items(), key=lambda x: x[0].lower())), f, ensure_ascii=False, indent=0)
        f.write('\n')


def keys(d, k, counted):
    """Every key the language needs: the texts, plus a form per plural category for each text after a number."""
    return k | {f'{x}#{c}' for x in counted for c in PLURAL.get(d, ())}


def report():
    k, counted, missed = scan()
    ok = not missed
    for x in missed:
        print('FAIL translations: not a plain text, it never gets translated: ' + x.replace('\n', ' '))
    places = lambda x: sorted(re.findall(r'\{\d\}', x))
    for d in LANGS:
        s, needed = read(d), keys(d, k, counted)
        missing = sorted(x for x in needed if not s.get(x))
        unused = sorted(x for x in s if x not in needed)
        broken = sorted(x for x in needed if s.get(x) and places(x.split('#')[0]) != places(s[x]))
        if broken:
            ok = False
            print(f'FAIL translations {d}: {{0}} placeholders differ in ' + ' | '.join(broken[:5]))
        # a translation keeps the markup of its English text (tags, quotes, attribute names): a stray quote breaks the button it is in
        markup = lambda x: re.findall(r'[<>"]|\b[a-z-]+=', x)
        # a text cut inside a tag (it starts with '"' or ends with '="') keeps the punctuation that closes or opens that tag
        first = lambda x: (re.search(r'[\'"()>]+', x) or [''])[0]
        last = lambda x: (re.findall(r'[\'"()=]+', x) or [''])[-1]
        edges = lambda x, v: (x[:1] != '"' or first(x) == first(v)) and (not x.endswith('="') or last(x) == last(v))
        torn = sorted(x for x in needed if s.get(x) and (markup(x.split('@')[0]) != markup(s[x]) or not edges(x.split('@')[0], s[x])))
        if torn:
            ok = False
            print(f'FAIL translations {d}: markup differs in ' + ' | '.join(torn[:5]))
        if missing:
            ok = False
            print(f'FAIL translations {d}: {len(missing)} missing, e.g. ' + ' | '.join(missing[:5]))
        if unused:
            print(f'NOTE translations {d}: {len(unused)} unused (python tools/translations.py clean)')
    if ok:
        print(f'PASS translations ({len(k)} texts in {", ".join(LANGS)})')
    return ok


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')  # GitHub's Windows has another default
    a = sys.argv[1:]
    if a[:1] == ['missing']:
        s, (k, counted, _) = read(a[1]), scan()
        print(json.dumps({x: '' for x in sorted(keys(a[1], k, counted)) if not s.get(x)}, ensure_ascii=False, indent=0))
    elif a[:1] == ['clean']:
        k, counted, _ = scan()
        for d in LANGS:
            g = keys(d, k, counted)
            write(d, {x: y for x, y in read(d).items() if x in g})
    else:
        sys.exit(0 if report() else 1)
