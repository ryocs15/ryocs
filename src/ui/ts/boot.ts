// Names of what the web view keeps (localStorage). They are on users' computers: the left side is the page's name, the right side never changes.
const STORAGE = {
  language: 'dil',
  theme: 'tema',
  palette: 'palet',
  animations: 'anim',
  skin: 'skin',
  sunTimes: 'gunes',
  settingsTab: 'ayKat',
  lastBackground: 'arkaSon',
  clipboardPaused: 'panoDur',
  rates: 'kur',
  focusRound: 'odakO',
  timer: 'sayac',
  timerName: 'sayacAd',
  timerMinutes: 'sayacDk',
  stopwatch: 'kronometre',
  look: 'look', // style, text size, corners and spacing
  ownTheme: 'ownTheme', // the colours of the own theme in use, so the first paint is right
  siteIcons: 'fav',
  newsTimes: 'hbT',
  readNews: 'hbOkundu',
  seenNews: 'hbGorulen',
  screenWarned: 'ekranUyar',
  updateChecked: 'gunT',
  updateShown: 'gunGoster',
  news: 'haber_', // + category
  // these two are in the session storage: kept over a page reload, gone when RYOCS closes
  alarmsChecked: 'alarmsChecked',
  announced: 'announced',
  // versions before 1.1 kept these here; they are moved to onbellek.json once (the same names there)
  old: ['ileri', 'tCache', 'bekleyen', 'hava', 'sp', 'ad'],
} as const;
// Language: Settings → Language and region (kept in localStorage so it is known before the data loads); otherwise the Windows language if it is one of these, English otherwise.
const LANG = (() => {
  const D = ['tr', 'en', 'pl', 'es'];
  try {
    const d = localStorage[STORAGE.language];
    if (D.includes(d)) return d;
  } catch {}
  const n = navigator.language.slice(0, 2).toLowerCase();
  return D.includes(n) ? n : 'en';
})();
// Country: Windows "Country or region" (filled in by the server); otherwise (opened as a file) Turkey in Turkish, the browser's region in English. The language only says which words to use,
// the country decides currency, °C/°F, holidays, 12/24 h clock and the first day of the week (an English user in Germany gets en-DE).
const REGION = (() => {
  const b = '__REGION__';
  return /^[A-Z]{2}$/.test(b) ? b : LANG === 'tr' ? 'TR' : (navigator.language.split('-')[1] || 'US').toUpperCase();
})();
// src/lang/<language>.json, keyed by the English text (the server fills in the placeholder below); English has none and a missing text shows in English
const DICT = (() => {
  try {
    return __DICT__[LANG] || {};
  } catch {
    return {};
  }
})();
// Ln: a text after the number n. en is the plural, en1 the English singular when it differs; the dictionaries keep
// the other forms as "<English>#one" (Spanish 1 tarea, Polish 1 zadanie) and "#few"/"#many" (Polish 2 zadania, 5 zadań); Turkish has one form.
const PLURALS = new Intl.PluralRules(LANG);
// "Clear@sky": two translations of one English text; the key keeps the context, the English shown does not
const lookup = (en: string): string => DICT[en] ?? en.replace(/@[a-z]+$/, '');
const L = lookup,
  Ln = (en: string, n: number, en1?: string): string => {
    const c = PLURALS.select(n);
    return DICT[en + '#' + c] || DICT[en] || (c === 'one' && en1) || lookup(en);
  },
  Lf = (en: string, ...a: (string | number | null | undefined)[]): string =>
    lookup(en).replace(/\{(\d)\}/g, (_: string, i: string) => a[i as unknown as number] as string),
  pct = (x: number | string): string => (LANG === 'tr' ? '%' + x : x + '%'),
  LOC = (() => {
    try {
      return new Intl.Locale(LANG + '-' + REGION).toString();
    } catch {
      return LANG === 'tr' ? 'tr-TR' : 'en-US';
    }
  })();
document.documentElement.lang = LANG;
// The text written in index.html (and its title/aria-label/placeholder/alt) is English: the whole text is the key
function translateStatic(root: Element) {
  const c = (v: string) => {
    const t = v.trim();
    return t && DICT[t] ? v.replace(t, () => DICT[t]) : v;
  };
  for (const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); w.nextNode();)
    w.currentNode.nodeValue = c(w.currentNode.nodeValue!);
  for (const e of [root, ...root.querySelectorAll('[title],[aria-label],[placeholder],[alt]')])
    for (const k of ['title', 'aria-label', 'placeholder', 'alt'])
      if (e.hasAttribute(k)) e.setAttribute(k, c(e.getAttribute(k)!));
}
// Themes in one place: r = [background, light shadow, dark shadow, text, muted text, line, accent]; k: dark; glass: glass background; vars: extra variables.
// '' (Light) and dark (Dark) are the base themes and come from the :root rules in CSS; the rules of the others are generated here.
// Contrast (tests/ui/accessibility.test.ts): text ≥ 7:1, muted text ≥ 4.5:1 on the background and the glass background, focus ring ≥ 3:1.
interface Theme {
  stored?: string; // the name in saved files, when it differs
  name: string;
  k?: number;
  r: string[];
  glass?: string;
  vars?: string;
}
var THEMES: Record<string, Theme> = {
  '': { name: L('Light@theme'), r: ['#e9eaec', '#fff', '#c5c7cc', '#4a4d55', '#65686f', '#dcdde1', '#8fb996'] },
  dark: {
    name: L('Dark'),
    k: 1,
    r: ['#2a2d32', '#363a41', '#1c1e22', '#d9dbe0', '#959aa3', '#3a3e45', '#8fb996'],
  },
  sand: {
    stored: 'kum',
    name: L('Sand'),
    r: ['#ece6dc', '#fffaf2', '#cfc6b6', '#4d463c', '#6d6355', '#ddd5c7', '#c98b55'],
    glass: '#ebe4d8',
  },
  ice: {
    stored: 'buz',
    name: L('Ice'),
    r: ['#e4ebf2', '#fbfdff', '#c3ccd8', '#3f4a57', '#5d6978', '#d3dce6', '#5f95c9'],
    glass: '#e3eaf3',
  },
  sage: {
    stored: 'adacayi',
    name: L('Sage'),
    r: ['#e3e9e2', '#fafdf9', '#c3cdc2', '#3f4a40', '#5d695d', '#d3dbd2', '#5e9468'],
    glass: '#e2e9e1',
  },
  lavender: {
    stored: 'lavanta',
    name: L('Lavender'),
    r: ['#e8e5ef', '#fdfcff', '#c9c4d6', '#49445a', '#686279', '#dad6e4', '#9a85c9'],
    glass: '#e7e3ef',
  },
  rose: {
    stored: 'gul',
    name: L('Rose'),
    r: ['#efe4e4', '#fffafa', '#d2c3c3', '#574547', '#736062', '#e1d3d3', '#c27b88'],
    glass: '#eee2e3',
  },
  mint: {
    stored: 'nane',
    name: L('Mint'),
    r: ['#e2eeea', '#fafffd', '#c1d2cc', '#38494a', '#576a68', '#d0e0da', '#3f9d8a'],
    glass: '#e1ede9',
  },
  peach: {
    stored: 'seftali',
    name: L('Peach'),
    r: ['#f1e6df', '#fffaf6', '#d6c5ba', '#54453c', '#725f53', '#e4d5cb', '#e08e6d'],
    glass: '#f0e4dc',
  },
  contrast: {
    stored: 'kontrast',
    name: L('High contrast'),
    r: ['#eceef1', '#fff', '#a9aeb8', '#15171b', '#383c44', '#9aa0aa', '#2f6fb3'],
    vars: '--red:#a8392f;--blue:#2f6fb3',
  },
  midnight: {
    stored: 'gece',
    name: L('Midnight blue'),
    k: 1,
    r: ['#252b38', '#2f3646', '#1a1f29', '#d8deea', '#9aa4b8', '#343c4d', '#7fb0e6'],
  },
  forest: {
    stored: 'orman',
    name: L('Forest'),
    k: 1,
    r: ['#232a26', '#2c3530', '#19201c', '#d6e0d9', '#96a59c', '#313b35', '#8fb996'],
  },
  coffee: {
    stored: 'kahve',
    name: L('Coffee'),
    k: 1,
    r: ['#2d2723', '#38302b', '#211c19', '#e6dcd3', '#ab9c8f', '#3d342e', '#d08c5e'],
  },
  graphite: {
    stored: 'grafit',
    name: L('Graphite'),
    k: 1,
    r: ['#1c1d20', '#25272b', '#121315', '#e4e5e8', '#9a9da5', '#2a2c31', '#d6d8dd'],
  },
  ocean: {
    stored: 'okyanus',
    name: L('Ocean'),
    k: 1,
    r: ['#1f2b31', '#29373e', '#151e22', '#d5e3e8', '#93a9b1', '#2c3a41', '#5cc0c7'],
  },
  plum: {
    stored: 'erik',
    name: L('Plum'),
    k: 1,
    r: ['#2b2330', '#362c3c', '#1e1822', '#e6dbe9', '#ab9cb1', '#3a3040', '#c58fd6'],
  },
};
// The own theme in use: its 7 colours are kept in the browser storage and checked here, as they go into a stylesheet
try {
  const o = JSON.parse(localStorage[STORAGE.ownTheme]);
  if (
    /^own-[a-z0-9]{1,12}$/.test(o.id) &&
    o.r.length === 7 &&
    o.r.every((c: unknown) => /^#[0-9a-f]{6}$/i.test(c as string))
  )
    THEMES[o.id] = { name: '', k: o.k ? 1 : 0, r: o.r, glass: o.r[0] };
} catch {}
// :root:root → beats the dark theme's :root[data-theme=dark] rule; the glass rule (same specificity, comes later) wins for glass variables.
// Own themes rewrite the text of this same <style> (a later one would beat the glass rules).
function themeRules() {
  return Object.entries(THEMES)
    .filter(([v]) => v && v !== 'dark')
    .map(([v, t]) => {
      const [bg, light, dark, textColor, muted, line, accent] = t.r,
        accentRgb = [1, 3, 5].map((i) => parseInt(accent.slice(i, i + 2), 16)).join(' ');
      return `:root:root[data-palette=${v}]{--bg:${bg};--hi:${light};--lo:${dark};--tx:${textColor};--mu:${muted};--ln:${line};--accent:${accent};--accentTheme:${accent};--themeRgb:${accentRgb}${t.glass ? ';--glassBase:' + t.glass : ''}${t.vars ? ';' + t.vars : ''}}`;
    })
    .join('');
}
document.head.insertAdjacentHTML('beforeend', '<style id="themeRules">' + themeRules() + '</style>');
// The values these settings can have; the first paint and the check of the saved data (state.ts) use them
const LOOK_VALUES = {
  style: ['soft', 'flat', 'line', 'glass', 'paper', 'terminal', 'comic'],
  textSize: ['small', 'large'],
  corners: ['sharp', 'round'],
  spacing: ['tight', 'airy'],
};
// Apply the theme and animation preference before the data loads, so the splash screen does not flash in the wrong colour
try {
  const t = localStorage[STORAGE.theme];
  document.documentElement.dataset.theme = (t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches)
    ? 'dark'
    : '';
  const palette = localStorage[STORAGE.palette] || ''; // kept in the saved words
  document.documentElement.dataset.palette = Object.keys(THEMES).find((v) => THEMES[v].stored === palette) ?? palette;
  document.documentElement.dataset.anim = localStorage[STORAGE.animations] || '';
  document.documentElement.dataset.skin = localStorage[STORAGE.skin] === 'cam' ? 'glass' : '';
  const saved = JSON.parse(localStorage[STORAGE.look] || '{}');
  for (const [k, values] of Object.entries(LOOK_VALUES)) {
    const v = saved?.[k];
    document.documentElement.dataset[k] = values.includes(v) ? v : k === 'style' ? 'soft' : '';
  }
} catch {}
