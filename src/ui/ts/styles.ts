import { $, K, toast } from './core';
import { mixHex, pictureSurface, surfaceOf } from './colors';
import { endEditing } from './ownthemes';
import { drawThemes, themeFrom } from './settings';
import { S, save, setting } from './state';
import { targetTheme, themeTransition } from './theme';
import type { StyleId } from './types';

// Styles: shape, depth, lines and font of the whole app (styles.css); a theme only gives the colours
export const STYLES: Record<StyleId, string> = {
  soft: L('Soft'),
  flat: L('Flat'),
  line: L('Line'),
  glass: L('Glass'),
  paper: L('Paper'),
  terminal: L('Terminal'),
  comic: L('Comic'),
};
// Without a saved style the old glass switch decides, as before: it only worked in light themes
export const styleNow = (dark: boolean): StyleId => setting('style') ?? (setting('glass') && !dark ? 'glass' : 'soft');
export function setStyle(v: StyleId, x?: number, y?: number) {
  S.settings.style = v;
  S.settings.glass = v === 'glass'; // for a RYOCS older than the styles
  themeTransition(x, y);
  save();
  if (v === 'glass' && K.dataset.background === 'picture') toast(L('The glass look shows without a picture'));
}
// The style and the fine-tuning on the page; styles.css does the rest. Over a picture Glass and Soft look the same.
export function applyStyle(dark: boolean, picture: boolean) {
  const style = styleNow(dark);
  K.dataset.style = picture && style === 'glass' ? 'soft' : style;
  K.dataset.skin = K.dataset.style === 'glass' ? 'glass' : '';
  for (const k of ['textSize', 'corners', 'spacing'] as const) K.dataset[k] = setting(k) || '';
  // surfaces on which the theme's text stays readable; Soft and Glass keep their own
  const r = THEMES[targetTheme()].r,
    drawn = !['soft', 'glass'].includes(K.dataset.style),
    surfaces = {
      '--card': ['flat', 'comic'].includes(style) ? surfaceOf(r, r[1], 1) : r[0],
      '--control': style === 'flat' ? surfaceOf(r, r[5], 1) : r[0],
      '--hover': surfaceOf(r, r[5], 1),
    };
  for (const [k, c] of Object.entries(surfaces))
    if (drawn) K.style.setProperty(k, c);
    else K.style.removeProperty(k);
  // Glass in a dark theme: as see-through as the text allows between the darkest and the lightest colour of a background
  const glass = dark && K.dataset.skin === 'glass' && pictureSurface(r, r[2], mixHex(r[0], r[6], 0.6), [7, 4.5]);
  if (glass) {
    K.style.setProperty('--glassSolid', glass.solid + '%');
    K.style.setProperty('--glassMuted', glass.muted);
  } else for (const k of ['--glassSolid', '--glassMuted']) K.style.removeProperty(k);
}
// A tile: a small card drawn in the style and the theme's own colours (also used for the looks)
export const styleTile = (style: StyleId, r: string[]) =>
  `<i data-look="${style}" style="--tb:${r[0]};--th:${r[1]};--tl:${r[2]};--tt:${r[3]};--tm:${r[4]};--ty:${r[6]}"></i>`;
export function drawStyles() {
  const theme = THEMES[targetTheme()],
    now = styleNow(!!theme.k);
  $('#setStyle').innerHTML = (Object.keys(STYLES) as StyleId[])
    .map(
      (s) =>
        `<button class="themeCard" data-style-pick="${s}" aria-pressed="${s === now}">${styleTile(s, theme.r)}<span>${STYLES[s]}</span></button>`,
    )
    .join('');
}
// wiring, run once by main.ts at startup
export function initStyles() {
  $('#styleTitle').textContent = L('Style@theme'); // "Style" alone has another meaning
  $('#setStyle').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-style-pick]');
    if (!b) return;
    endEditing();
    setStyle(b.dataset.stylePick as StyleId, ...themeFrom(b));
    drawThemes();
    $(`#setStyle [data-style-pick="${b.dataset.stylePick}"]`)!.focus();
  };
}
