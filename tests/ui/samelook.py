"""Compares how two test builds look: every element's computed style and position, not pixels.

Usage:  python tests/ui/samelook.py <old ui.test.html> <new ui.test.html>
Exit code 1 and the first differences when anything looks different. Both pages get the same data, clock and random numbers.
"""
import datetime as dt
import json
import os
import re
import sys
import tempfile
from concurrent.futures import ProcessPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import run

THEMES = {'light': ('', False), 'dark': ('dark', False), 'glass': ('', True)}
WINDOWS = ('1456,819', '1076,772')

DUMP = r"""
// time: 60000
// window: %s
const { wait } = RT;
document.querySelectorAll('dialog[open]').forEach((d) => d.close());
R.S.theme = '%s';
R.S.settings.glass = %s;
R.S.settings.animations = false;
R.applySettings();
for (const k of Object.keys(R.CARD_NAMES)) R.setCardOpen(k, true);
await wait(1200);
const SHOWN = ['font-size', 'font-family', 'border-top-left-radius', 'padding', 'gap', 'box-shadow', 'background-color', 'color', 'opacity'];
// margins are left out: an automatic one is reported before or after layout by chance, and any change moves the element anyway
const SKIP = /^(--|margin|transform|translate|rotate|scale$|perspective|animation|transition|will-change|view-transition|-webkit-locale)/;
const out = {};
const short = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
const nameOf = (e) => {
  const own = (x) => x.tagName.toLowerCase() + (x.id ? '#' + x.id : '') + (x.dataset.card ? '@' + x.dataset.card : '') +
    [...x.classList].filter((c) => !/^(rowIn|fading|placed|sliding)$/.test(c)).map((c) => '.' + c).join('');
  let s = own(e);
  for (let p = e.parentElement, n = 0; p && n < 5; p = p.parentElement, n++) { s = own(p) + '>' + s; if (p.id || p.dataset.card) break; }
  return s;
};
const dump = (where, root) => {
  // the sliding highlight is placed by timers: compare the plain selected button instead
  document.querySelectorAll('.sliding').forEach((e) => e.classList.remove('sliding', 'placed'));
  document.querySelectorAll('.seg,#noteTabs').forEach((e) => ['X', 'Y', 'W', 'H'].forEach((k) => e.style.removeProperty('--slide' + k)));
  const seen = {};
  for (const e of [root, ...root.querySelectorAll('*')]) {
    if (e.closest('#backdrop,script,style,#RESULT') || (e !== root && !e.checkVisibility())) continue;
    let n = where + ' ' + nameOf(e);
    seen[n] = (seen[n] ?? 0) + 1;
    if (seen[n] > 1) n += ' (' + seen[n] + ')';
    const r = e.getBoundingClientRect(), round = (x) => Math.round(x * 2) / 2;
    for (const part of [null, '::before', '::after']) {
      const c = getComputedStyle(e, part);
      if (part && c.content === 'none') continue;
      let all = '';
      for (const p of c) if (!SKIP.test(p)) all += p + ':' + c.getPropertyValue(p) + ';';
      out[n + (part ?? '')] = [short(all), ...SHOWN.map((p) => c.getPropertyValue(p)),
        part || e.closest('.dial,.hands') ? '' : [r.left, r.top, r.width, r.height].map(round).join(' ')];
    }
  }
};
dump('dashboard', document.body);
document.querySelector('main [data-card=saat]').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 60, clientY: 90 }));
dump('menu', R.$('#menu'));
R.$('#menu').hidePopover();
R.cardSettings('hava');
await wait(100);
dump('card settings', document.querySelector('dialog[open]'));
document.querySelectorAll('dialog[open]').forEach((d) => d.close());
R.openSettings();
await wait(300);
for (const b of document.querySelectorAll('.settingsNav [data-b]')) {
  b.click();
  await wait(60);
  dump('settings ' + b.dataset.b, R.$('#settings'));
}
RT.fail.push('DUMP' + JSON.stringify(out));
"""

# the same clock and the same random numbers in every page
FIXED = ("<script nonce=\"test\">{const D=Date,start=D.now(),real=D.now;const now=()=>%d+real()-start;"
         "window.Date=class extends D{constructor(...a){a.length?super(...a):super(now())}static now(){return now()}};"
         "let r=7;Math.random=()=>(r=r*16807%%2147483647)/2147483647}</script>")


def look(job):
    page, theme, window, demo, base = job
    run.TEST_BUILD, run.demo = page, lambda: demo
    build = run.page_html
    run.page_html = lambda test, lang: re.sub('<script', lambda m: FIXED % base + '<script', build(test, lang), count=1)
    v, glass = THEMES[theme]
    with tempfile.NamedTemporaryFile('w', suffix='.test.ts', delete=False, encoding='utf-8') as f:
        f.write(DUMP % (window, v, 'true' if glass else 'false'))
    try:
        _, fail = run.run_test(f.name, 'en')
    finally:
        os.remove(f.name)
    found = [x for x in fail if x.startswith('DUMP')]
    if not found or len(fail) > 1:
        raise RuntimeError('\n'.join(x[:300] for x in fail if not x.startswith('DUMP')))
    return json.loads(found[0][4:])


FIELDS = ['other style', 'font-size', 'font-family', 'corner', 'padding', 'gap', 'box-shadow', 'background', 'color', 'opacity', 'position']


def differences(a, b):
    out = []
    for k in {**a, **b}:
        x, y = a.get(k), b.get(k)
        if x == y:
            continue
        if x is None or y is None:
            out.append(f'{k}: ' + ('new' if x is None else 'gone'))
        else:
            d = [f'{n} {p} -> {q}' for n, p, q in zip(FIELDS, x, y) if p != q]
            out.append(f'{k}: ' + '; '.join(d[1:] if len(d) > 1 and d[0].startswith('other') else d))
    return out


def main():
    old, new = (os.path.abspath(p) for p in sys.argv[1:3])
    now = dt.datetime.now().replace(second=5, microsecond=0)
    demo, base = run.demo(), int(now.timestamp() * 1000)
    cases = [(t, w) for t in THEMES for w in WINDOWS]
    with ProcessPoolExecutor(4) as pool:
        r = list(pool.map(look, [(p, t, w, demo, base) for t, w in cases for p in (old, new)]))
    total = 0
    for i, (t, w) in enumerate(cases):
        skip = os.environ.get('SKIP')  # e.g. 'settings gorunum': a place that is meant to differ
        d = [x for x in differences(r[2 * i], r[2 * i + 1]) if not (skip and x.startswith(skip))]
        total += len(d)
        print(f'{t} {w}: {len(r[2 * i])} parts, {len(d)} differences')
        for x in d[:int(os.environ.get('SHOW', 40))]:
            print('   ' + x)
    print('no differences' if not total else f'{total} differences')
    return 1 if total else 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main())
