import { esc } from './core';
import { S } from './state';
import { ownColors } from './colors';
import type { OwnTheme } from './types';

// Own themes: entries in THEMES next to the ready ones, plus their CSS in the style boot.ts made (see themeRules there)
export const PREVIEW = 'ownPreview';
// the theme being edited: shown instead of the chosen one and never remembered
export let preview: OwnTheme | null = null;
export const setPreview = (o: OwnTheme | null) => {
  preview = o;
};
export function useOwnThemes() {
  if (!S) return; // before the data loads, the entry boot.ts made from the browser storage stays
  for (const k of Object.keys(THEMES)) if (k.startsWith('own')) delete THEMES[k];
  for (const o of [...(S.settings.ownThemes ?? []), ...(preview ? [{ ...preview, id: PREVIEW }] : [])]) {
    const r = ownColors(o);
    THEMES[o.id] = { name: esc(o.name), k: o.dark ? 1 : 0, r, glass: r[0] };
  }
  const style = document.getElementById('themeRules'),
    css = themeRules();
  if (style && style.textContent !== css) style.textContent = css;
}
