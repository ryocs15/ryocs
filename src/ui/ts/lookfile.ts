import { $, api, toast } from './core';
import { setLooks } from './looks';
import { newOwnId, useOwnThemes } from './ownthemes';
import { drawThemes } from './settings';
import { LOOK_MAX, OWN_MAX, S, checkLook, cleanOwnThemes, save } from './state';
import { LOOK, translate } from './stored';
import type { Look, OwnTheme } from './types';

// A look as a file: only the look and the own themes it uses. A file can come from anyone, so it is checked like data.json.
const MAX_SIZE = 65536; // the host refuses larger ones too
const THEME_KEYS = ['theme', 'dayTheme', 'nightTheme'] as const;
const usedBy = (l: Look, themes: OwnTheme[]) => themes.filter((t) => THEME_KEYS.some((k) => l[k] === t.id));
const onlyKnown = ({ id, name, color, dark, tint, brightness }: OwnTheme) => ({
  id,
  name,
  color,
  dark,
  tint,
  brightness,
});

export function lookFile(l: Look) {
  const look = checkLook(l)!; // only what this version knows
  if (look.background === 'picture') delete look.background; // the picture stays on this PC
  return {
    ryocsLook: 1,
    look: translate(LOOK, look, true),
    themes: usedBy(l, S.settings.ownThemes ?? []).map(onlyKnown),
  };
}
export function readLookFile(text: string): { look: Look; themes: OwnTheme[] } | { error: string } {
  if (text.length > MAX_SIZE) return { error: L('This file is too large for a look') };
  let v;
  try {
    v = JSON.parse(text);
  } catch {
    return { error: L('Could not read the file: not valid JSON') };
  }
  if (typeof v?.ryocsLook === 'number' && v.ryocsLook > 1)
    return { error: L('This look was made by a newer RYOCS. Update RYOCS to open it.') };
  const look = v?.ryocsLook === 1 ? checkLook(translate(LOOK, v.look)) : null,
    none = { error: L('This is not a RYOCS look') };
  if (!look) return none;
  if (look.background === 'picture') delete look.background;
  const themes = usedBy(look, cleanOwnThemes(v.themes)).map(onlyKnown);
  for (const k of THEME_KEYS) if (look[k]?.startsWith('own-') && !themes.some((t) => t.id === look[k])) delete look[k];
  return Object.keys(look).length > 1 ? { look, themes } : none;
}
export async function openLookFile(file: File) {
  const r = readLookFile(file.size > MAX_SIZE ? ' '.repeat(MAX_SIZE + 1) : await file.text());
  if ('error' in r) return toast(r.error);
  const looks = S.settings.looks ?? [],
    own = [...(S.settings.ownThemes ?? [])],
    same = (a: OwnTheme, b: OwnTheme) =>
      JSON.stringify(onlyKnown({ ...a, id: '' })) === JSON.stringify({ ...b, id: '' }),
    ids: Record<string, string> = {};
  if (looks.length >= LOOK_MAX) return toast(L('10 looks are saved already. Delete one first.'));
  for (const t of r.themes) {
    const known = own.find((o) => same(o, t));
    ids[t.id] = known?.id ?? newOwnId(own);
    if (!known) own.push({ ...t, id: ids[t.id] });
  }
  if (own.length > OWN_MAX) return toast(L('10 themes are saved already. Delete one first.'));
  for (const k of THEME_KEYS) if (r.look[k] && ids[r.look[k]]) r.look[k] = ids[r.look[k]];
  if (r.themes.length) {
    S.settings.ownThemes = own;
    useOwnThemes();
    if ($('#settings').open) drawThemes();
  }
  setLooks([...looks, r.look]);
  toast(Lf('Look added: {0}', r.look.name));
}
export async function saveLookFile(l: Look) {
  const r = await api('/api/looks/export', { name: l.name, data: lookFile(l) });
  toast(r.status === 'ok' ? L('Saved to the Downloads folder') : String(r.status).slice(0, 120));
}
