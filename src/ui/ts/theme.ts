import type { DateN } from './types';
import { sendTitleColor } from './titlebar';
import { K, toast } from './core';
import { drawDial } from './clock';
import { picture } from './picture';
import { pictureSurface } from './colors';
import { weatherData } from './weather';
import { placeInstant, placeToday } from './extras';
import { setting, S, isOwnId, save } from './state';
import { pickBackground } from './background';
import { applyCardSettings } from './cards';
import { applyStyle } from './styles';
import { setters } from './test';
import { PREVIEW, preview, useOwnThemes } from './ownthemes';

// Theme
// S.theme: one of THEMES (<head>) or 'auto' (follows Windows) / 'sun' (follows sunrise–sunset)
export const isNight = () => {
  const n = new Date() as DateN,
    w = weatherData,
    [rise] = w?.daily?.sunrise || [],
    [set] = w?.daily?.sunset || [];
  if (w && rise && set && rise.slice(0, 10) === placeToday(w))
    return n < placeInstant(w, rise) || n >= placeInstant(w, set);
  const s = n.getHours();
  return s < 7 || s >= 19;
}; // without weather data, day is 07–19
export function targetTheme() {
  if (preview) return PREVIEW;
  const t = S?.theme || '';
  if (t !== 'auto' && t !== 'sun') return THEMES[t] ? t : '';
  const night = t === 'auto' ? matchMedia('(prefers-color-scheme: dark)').matches : isNight(),
    v = night ? (setting('nightTheme') ?? 'dark') : (setting('dayTheme') ?? '');
  return THEMES[v] ? v : night ? 'dark' : '';
}
// Primary button text: whether white or dark reads better on the accent (custom colours included)
export function accentTextColor() {
  const h = getComputedStyle(K).getPropertyValue('--accent').trim(),
    m = /^#?([\da-f]{6})$/i.exec(h);
  if (!m) return K.style.removeProperty('--accentText');
  const c = [0, 2, 4]
      .map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255)
      .map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)),
    L = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  K.style.setProperty(
    '--accentText',
    1.05 / (L + 0.05) >= 4.5 ? '#fff' : `color-mix(in srgb,${h},#000 ${L > 0.35 ? 72 : 85}%)`,
  );
}
export function applySettings() {
  useOwnThemes();
  const T = targetTheme(),
    dark = !!THEMES[T].k;
  K.dataset.theme = dark ? 'dark' : '';
  K.dataset.palette = T;
  K.dataset.anim = (setting('animations') ?? !matchMedia('(prefers-reduced-motion: reduce)').matches) ? '' : 'off';
  K.dataset.appSize = setting('appSize') || '';
  const background = setting('background') === 'random' ? pickBackground() : setting('background') || 'light',
    shown = background === 'picture' ? picture : null;
  K.dataset.background = background === 'picture' && !shown ? 'light' : background;
  applyStyle(dark, !!shown);
  if (shown) {
    const { solid, muted } = pictureSurface(THEMES[T].r, shown.dark, shown.light);
    K.style.setProperty('--solid', solid + '%');
    K.style.setProperty('--pictureMuted', muted);
  } else {
    K.style.removeProperty('--solid');
    K.style.removeProperty('--pictureMuted');
  }
  if (setting('accent')) K.style.setProperty('--accent', setting('accent')!);
  else K.style.removeProperty('--accent');
  accentTextColor();
  applyCardSettings();
  if (!preview)
    try {
      localStorage[STORAGE.theme] = dark ? 'dark' : 'light';
      localStorage[STORAGE.palette] = THEMES[T].stored ?? T;
      localStorage[STORAGE.animations] = K.dataset.anim;
      localStorage[STORAGE.skin] = K.dataset.skin ? 'cam' : ''; // the saved word
      const { style, textSize, corners, spacing } = K.dataset;
      localStorage[STORAGE.look] = JSON.stringify({ style, textSize, corners, spacing });
      if (isOwnId(T)) localStorage[STORAGE.ownTheme] = JSON.stringify({ id: T, k: dark ? 1 : 0, r: THEMES[T].r });
      else localStorage.removeItem(STORAGE.ownTheme);
    } catch {}
  drawDial();
  sendTitleColor(); // the window's title bar follows the theme too
}
// Applies a theme/glass change with a circular reveal (x,y: centre of the reveal, usually the clicked button)
export function themeTransition(x = innerWidth / 2, y = innerHeight / 2) {
  const look = () => K.dataset.theme + '|' + K.dataset.style + '|' + K.dataset.palette,
    before = look();
  if (!document.startViewTransition || K.dataset.anim === 'off') return applySettings();
  K.classList.add('themeSwitch');
  const t = document.startViewTransition(applySettings);
  t.ready
    .then(() => {
      if (before === look()) return; // the look did not change (e.g. System = Light)
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      K.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.45,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
      );
    })
    .catch(() => {});
  t.finished.finally(() => K.classList.remove('themeSwitch'));
}
// The glass look on or off (Settings and the search command); says so when it cannot show now
export function switchGlass(on: boolean, x?: number, y?: number) {
  S.settings.glass = on;
  themeTransition(x, y);
  save();
  if (on && K.dataset.background === 'picture') toast(L('The glass look shows without a picture'));
  else if (on && K.dataset.theme === 'dark') toast(L('The glass look shows in light themes'));
}
// wiring, run once by main.ts at startup
export function initTheme() {
  matchMedia('(prefers-color-scheme: dark)').onchange = () => S && themeTransition();
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  // @ts-expect-error -- test-only rebinding of a function declaration
  themeTransition: (v: typeof themeTransition) => (themeTransition = v),
});
