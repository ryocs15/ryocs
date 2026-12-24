import { $, esc, placeToast, toast } from './core';
import { OWN_MAX, S, save, setting } from './state';
import { ownColors } from './colors';
import { applySettings, targetTheme } from './theme';
import { drawThemes } from './settings';
import type { DialogEl, OwnTheme } from './types';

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
  $('#ownHint').hidden = !setting('accent');
}

// The editor in Settings → Appearance. The draft is the preview itself, so dropping the preview drops the changes.
const pressStyle = (dark: boolean) => {
  for (const b of $('#ownStyle').children as HTMLCollectionOf<HTMLElement>)
    b.setAttribute('aria-pressed', (b.dataset.v === 'dark') === dark);
};
const focusEditButton = (id: string) =>
  ($(`#setThemeOwn [data-edit="${id}"]`) ?? $('#setThemeOwn [data-edit=""]'))!.focus();
export function newOwnId(list: OwnTheme[]) {
  let id = 'own-' + Date.now().toString(36);
  while (list.some((o) => o.id === id)) id += 'a';
  return id;
}
// no id: a new theme
export function editTheme(id?: string) {
  const list = S.settings.ownThemes ?? [],
    saved = list.find((o) => o.id === id);
  if (!saved && list.length >= OWN_MAX) return toast(L('10 themes are saved already. Delete one first.'));
  endEditing();
  const now = THEMES[targetTheme()],
    o = saved ?? {
      id: newOwnId(list),
      name: '',
      color: setting('accent') || now.r[6],
      dark: !!now.k,
      tint: 33,
      brightness: 50,
    };
  setPreview(o);
  $('#ownName').value = o.name;
  $('#ownColor').value = o.color;
  pressStyle(o.dark);
  $('#ownTint').value = String(o.tint);
  $('#ownBrightness').value = String(o.brightness);
  $('#ownDelete').hidden = !saved;
  $('#themeEditor').hidden = false;
  applySettings();
  $('#themeEditor').scrollIntoView({ block: 'nearest' });
  $('#ownName').focus();
}
// Drops the preview and its changes; safe to call any time
export function endEditing() {
  if (!preview) return;
  setPreview(null);
  $('#themeEditor').hidden = true;
  applySettings();
  drawThemes();
}
function readEditor() {
  setPreview({
    ...preview!,
    name: $('#ownName').value,
    color: $('#ownColor').value, // always #rrggbb: the browser's colour field takes nothing else
    dark: $('#ownStyle [data-v="dark"]')!.getAttribute('aria-pressed') === 'true',
    tint: +$('#ownTint').value,
    brightness: +$('#ownBrightness').value,
  });
  applySettings();
}
function saveTheme() {
  if (!preview) return;
  const o = { ...preview, name: preview.name.trim() || L('My theme') },
    list = S.settings.ownThemes ?? [],
    isNew = !list.some((x) => x.id === o.id);
  // an Undo may have filled the list while the editor was open
  if (isNew && list.length >= OWN_MAX) return toast(L('10 themes are saved already. Delete one first.'));
  S.settings.ownThemes = isNew ? [...list, o] : list.map((x) => (x.id === o.id ? o : x));
  if (isNew) {
    if (['auto', 'sun'].includes(S.theme!)) toast(L('Saved. Choose it under Day / night.'));
    else S.theme = o.id;
  }
  endEditing();
  save();
  focusEditButton(o.id);
}
export function deleteTheme(id: string) {
  const list = S.settings.ownThemes ?? [],
    i = list.findIndex((o) => o.id === id);
  if (i < 0) return;
  const o = list[i],
    { dayTheme, nightTheme } = S.settings,
    theme = S.theme;
  S.settings.ownThemes = list.filter((x) => x !== o);
  if (S.theme === id) S.theme = o.dark ? 'dark' : '';
  if (dayTheme === id) delete S.settings.dayTheme;
  if (nightTheme === id) delete S.settings.nightTheme;
  applySettings();
  if ($('#settings').open) drawThemes();
  save();
  toast(L('Theme deleted'), L('Undo'), () => {
    const now = S.settings.ownThemes ?? [];
    if (now.length >= OWN_MAX) return toast(L('10 themes are saved already. Delete one first.'));
    S.settings.ownThemes = [...now.slice(0, i), o, ...now.slice(i)];
    S.theme = theme;
    S.settings.dayTheme = dayTheme;
    S.settings.nightTheme = nightTheme;
    applySettings();
    if ($('#settings').open) drawThemes();
    save();
  });
}
// wiring, run once by main.ts at startup
export function initOwnThemes() {
  // "Style" and "Light" have another meaning elsewhere: these two need their own translations
  $('#ownStyleLabel').textContent = L('Style@theme');
  $('#ownStyle [data-v=""]')!.textContent = L('Light@theme');
  $('#themeEditor').oninput = readEditor;
  $('#ownStyle').onclick = (e) => {
    const v = (e.target as HTMLElement).dataset.v;
    if (v === undefined) return;
    pressStyle(v === 'dark');
    readEditor();
  };
  $('#themeEditor').onsubmit = (e) => {
    e.preventDefault();
    saveTheme();
  };
  $('#ownDelete').onclick = () => {
    const id = preview!.id;
    endEditing();
    deleteTheme(id);
    $('#setThemeOwn [data-edit=""]')!.focus();
  };
  $('#ownCancel').onclick = () => {
    const id = preview!.id;
    endEditing();
    focusEditButton(id);
  };
  // both: closeDialog() reports through onDone at once, a direct close() only through the event
  const d: DialogEl = $('#settings'),
    closed = () => {
      placeToast();
      endEditing();
    };
  d.onDone = closed;
  d.addEventListener('close', closed);
}
