import { $, esc, toast } from './core';
import { askForm } from './dialog';
import { setting, S, save, saveNow } from './state';
import type { LayoutBackup, Reply, Settings } from './types';
// Layout backups (Settings → Appearance): S.settings.layoutBackups=[{name,t,v}], at most 10 of the user's own.
// Before applying, the current state is kept as "Previous layout", which does not count: it never pushes one of the user's out.
const AUTOMATIC = L('Previous layout (automatic)');
export const LAYOUT_KEYS: (keyof Settings)[] = [
  'layout',
  'cardWeights',
  'columnWidths',
  'sideRatios',
  'cardMinHeights',
  'closedCards',
  'hiddenParts',
];
export const currentLayout = () =>
  JSON.parse(
    JSON.stringify(
      Object.fromEntries(LAYOUT_KEYS.filter((k) => S.settings[k] !== undefined).map((k) => [k, S.settings[k]])),
    ),
  );
export function drawPresets() {
  const l = (Array.isArray(setting('layoutBackups')) ? (setting('layoutBackups') as LayoutBackup[]) : []).filter(
    (y) => y && typeof y.name === 'string' && y.v && typeof y.v === 'object',
  );
  $('#setLayoutPick').innerHTML =
    l
      .map((y, i) => `<option value="${i}">${esc(y.name)} · ${new Date(y.t).toLocaleDateString(LOC)}</option>`)
      .join('') || L('<option value="">No saved layouts</option>');
  $('#setLayoutLoad').disabled = $('#setLayoutDelete').disabled = !l.length;
  return l;
}
// wiring, run once by main.ts at startup
export function initPresets() {
  $('#setLayoutSave').onclick = async () => {
    const a = await askForm(
      L('Save layout'),
      [{ label: L('Name'), hint: L('e.g. Work layout'), required: 1 }],
      L('Save'),
      L('Card places, sizes and which cards are open are saved. Replaces a layout with the same name.'),
    );
    const name = a?.[0]?.trim().slice(0, 40);
    if (!name) return;
    const others = drawPresets().filter((y) => y.name !== name);
    if (others.filter((y) => y.name !== AUTOMATIC).length >= 10)
      return toast(L('10 layouts are saved already. Delete one first.'));
    S.settings.layoutBackups = [{ name, t: Date.now(), v: currentLayout() }, ...others];
    save();
    drawPresets();
    toast(L('Layout saved: ') + name);
  };
  $('#setLayoutLoad').onclick = async () => {
    const l = drawPresets(),
      y = l[+$('#setLayoutPick').value];
    if (!y) return;
    const before = { name: AUTOMATIC, t: Date.now(), v: currentLayout() };
    for (const k of LAYOUT_KEYS)
      y.v[k] === undefined ? delete S.settings[k] : (S.settings[k] = JSON.parse(JSON.stringify(y.v[k])));
    S.settings.layoutBackups = [before, ...l.filter((x) => x.name !== AUTOMATIC)];
    if (((await saveNow()) as Reply).status !== 'ok') return; // a reload would lose the changes
    location.reload(); // cards, sizes and open/closed state are rebuilt from scratch
  };
  $('#setLayoutDelete').onclick = () => {
    const l = drawPresets(),
      i = +$('#setLayoutPick').value;
    if (!l[i]) return;
    S.settings.layoutBackups = l.filter((_, j) => j !== i);
    save();
    drawPresets();
    toast(L('Backup deleted'));
  };
}
