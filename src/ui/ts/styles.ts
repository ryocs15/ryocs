import { K } from './core';
import { S, save, setting } from './state';
import { themeTransition } from './theme';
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
}
// The style and the fine-tuning on the page; styles.css does the rest. Over a picture Glass and Soft look the same.
export function applyStyle(dark: boolean, picture: boolean) {
  const style = styleNow(dark);
  K.dataset.style = picture && style === 'glass' ? 'soft' : style;
  K.dataset.skin = K.dataset.style === 'glass' ? 'glass' : '';
  for (const k of ['textSize', 'corners', 'spacing'] as const) K.dataset[k] = setting(k) || '';
}
