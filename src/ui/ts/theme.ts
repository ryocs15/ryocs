import { sendTitleColor } from './titlebar';
import { K, dayStr } from './core';
import { saatYuz } from './clock';
import { havaV } from './weather';
import { setting, S } from './state';
import { arkaRastgele } from './background';
import { kartAyarUygula } from './cards';
import { setters } from './test';

// Ayarlar
// S.tema: one of THEMES (<head>) or 'auto' (follows Windows) / 'gunes' (follows sunrise–sunset)
export const geceMi = () => {
  const n = new Date(),
    d = havaV?.daily;
  if (d?.sunrise?.[0] && dayStr(new Date(d.sunrise[0])) === dayStr(n))
    return n < new Date(d.sunrise[0]) || n >= new Date(d.sunset![0]);
  const s = n.getHours();
  return s < 7 || s >= 19;
}; // without weather data, day is 07–19
export function temaHedef() {
  const t = S?.tema || '';
  if (t !== 'auto' && t !== 'gunes') return THEMES[t] ? t : '';
  const gece = t === 'auto' ? matchMedia('(prefers-color-scheme: dark)').matches : geceMi(),
    v = gece ? (setting('temaGece') ?? 'dark') : (setting('temaGunduz') ?? '');
  return THEMES[v] ? v : gece ? 'dark' : '';
}
// Primary button text: whether white or dark reads better on the accent (custom colours included)
export function yaziRengi() {
  const h = getComputedStyle(K).getPropertyValue('--ye').trim(),
    m = /^#?([\da-f]{6})$/i.exec(h);
  if (!m) return K.style.removeProperty('--yeYazi');
  const c = [0, 2, 4]
      .map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255)
      .map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)),
    L = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  K.style.setProperty(
    '--yeYazi',
    1.05 / (L + 0.05) >= 4.5 ? '#fff' : `color-mix(in srgb,${h},#000 ${L > 0.35 ? 72 : 85}%)`,
  );
}
export function ayarUygula() {
  const T = temaHedef(),
    koyu = !!THEMES[T].k;
  K.dataset.theme = koyu ? 'dark' : '';
  K.dataset.palet = T;
  K.dataset.anim = (setting('anim') ?? !matchMedia('(prefers-reduced-motion: reduce)').matches) ? '' : 'off';
  K.dataset.skin = setting('cam') ? 'cam' : '';
  K.dataset.uyg = setting('uygBoyut') || '';
  K.dataset.arka = setting('arka') === 'rastgele' ? arkaRastgele() : setting('arka') || 'isik';
  if (setting('vurgu')) K.style.setProperty('--ye', setting('vurgu')!);
  else K.style.removeProperty('--ye');
  yaziRengi();
  kartAyarUygula();
  try {
    localStorage.tema = koyu ? 'dark' : 'light';
    localStorage.palet = T;
    localStorage.anim = K.dataset.anim;
    localStorage.skin = K.dataset.skin;
  } catch {}
  saatYuz();
  sendTitleColor(); // the window's title bar follows the theme too
}
// Applies a theme/glass change with a circular reveal (x,y: centre of the reveal, usually the clicked button)
export function temaGecis(x = innerWidth / 2, y = innerHeight / 2) {
  const gor = () => K.dataset.theme + '|' + K.dataset.skin + '|' + K.dataset.palet,
    once = gor();
  if (!document.startViewTransition || K.dataset.anim === 'off') return ayarUygula();
  K.classList.add('temaGec');
  const t = document.startViewTransition(ayarUygula);
  t.ready
    .then(() => {
      if (once === gor()) return; // the look did not change (e.g. System = Light)
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      K.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.45,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
      );
    })
    .catch(() => {});
  t.finished.finally(() => K.classList.remove('temaGec'));
}
// wiring, run once by main.ts at startup
export function initTheme() {
  matchMedia('(prefers-color-scheme: dark)').onchange = () => S && temaGecis();
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  // @ts-expect-error -- test-only rebinding of a function declaration
  temaGecis: (v: typeof temaGecis) => (temaGecis = v),
});
