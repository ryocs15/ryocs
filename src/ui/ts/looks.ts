import { $, ICONS, K, SVG, esc, toast } from './core';
import { CLOCK_MODELS } from './cardoptions';
import { askForm } from './dialog';
import { openLookFile, saveLookFile } from './lookfile';
import { showMenu } from './menu';
import { endEditing } from './ownthemes';
import { drawAccents, drawFineTuning, drawThemes, themeFrom } from './settings';
import { drawPictureRow, loadPicture, picture } from './picture';
import { LOOK_KEYS, LOOK_MAX, S, checkLook, cleanName, save, setting } from './state';
import { STYLES, styleNow, styleTile } from './styles';
import { applySettings, targetTheme, themeTransition } from './theme';
import type { Look, Settings, StyleId } from './types';

// Looks: a style, a theme, a background and a clock face that go together, set with one click
const ready = (name: string, style: StyleId, theme: string, background: string, clockStyle: string): Look => ({
  name,
  style,
  theme,
  accent: 'none',
  background,
  clockStyle,
  corners: 'normal',
});
export const READY_LOOKS = [
  ready('RYOCS', 'soft', '', 'light', 'plain'),
  ready(L('Clean desk'), 'flat', 'sage', 'none', 'station'),
  ready(L('Blueprint'), 'line', 'ice', 'geometry', 'ticks'),
  ready(L('Night city'), 'glass', 'midnight', 'bokeh', 'night'),
  ready(L('Northern lights'), 'glass', 'dark', 'aurora', 'minimal'),
  ready(L('Newspaper'), 'paper', 'sand', 'none', 'roman'),
  ready(L('Console'), 'terminal', 'forest', 'none', 'digital'),
  ready(L('Comic book'), 'comic', 'peach', 'bubbles', 'numbers'),
  ready(L('Cabin'), 'soft', 'coffee', 'fireflies', 'wood'),
];
const myLooks = () => setting('looks') ?? [];
const isAuto = (theme?: string) => theme === 'auto' || theme === 'sun';

// What is on the screen now, every value written out, defaults too
export function currentLook(name: string): Look {
  const theme = S.theme || '',
    clock = setting('clockStyle');
  return {
    name,
    style: styleNow(!!THEMES[targetTheme()].k),
    theme,
    ...(isAuto(theme) ? { dayTheme: setting('dayTheme') ?? '', nightTheme: setting('nightTheme') ?? 'dark' } : {}),
    accent: setting('accent') || 'none',
    background: setting('background') || 'light',
    clockStyle: clock && CLOCK_MODELS[clock] ? clock : 'plain',
    corners: setting('corners') ?? 'normal',
    spacing: setting('spacing') ?? 'normal',
    cardColors: { ...setting('cardColors') },
  };
}
const sorted = (v: unknown) => JSON.stringify(v && typeof v === 'object' ? Object.entries(v).sort() : v);
export function lookInUse(l: Look) {
  const now = currentLook(l.name);
  return (Object.keys(l) as (keyof Look)[]).every((k) => !LOOK_KEYS.includes(k) || sorted(l[k]) === sorted(now[k]));
}

// The saved values a look can change, by the place they are saved in. A default is saved as nothing.
type Saved = { theme?: string } & Pick<
  Settings,
  | 'style'
  | 'glass'
  | 'dayTheme'
  | 'nightTheme'
  | 'accent'
  | 'background'
  | 'clockStyle'
  | 'corners'
  | 'spacing'
  | 'cardColors'
>;
const read = (k: keyof Saved) => (k === 'theme' ? S.theme : S.settings[k]);
function write(k: keyof Saved, v: unknown) {
  const to = (k === 'theme' ? S : S.settings) as Record<string, unknown>;
  if (v === undefined) delete to[k];
  else to[k] = v;
}
type Colors = Settings['cardColors'];
function undoColors(look: Colors = {}, before: Colors = {}) {
  const now = { ...S.settings.cardColors };
  for (const k of Object.keys({ ...look, ...before }))
    if (now[k] === look[k]) {
      if (before[k]) now[k] = before[k];
      else delete now[k];
    }
  write('cardColors', Object.keys(now).length ? now : undefined);
}
export function applyLook(l: Look, x?: number, y?: number) {
  endEditing();
  const { name, ...values } = checkLook(l)!, // a copy with only the values this version knows
    wasAuto = isAuto(S.theme),
    changes = Object.entries(values).map(([k, v]) => [
      k,
      v === 'none' && k === 'accent'
        ? undefined
        : v === 'normal' || (k === 'background' && v === 'light')
          ? undefined
          : v,
    ]) as [keyof Saved, unknown][];
  if (l.style) changes.push(['glass', l.style === 'glass']); // for a RYOCS older than the styles
  for (const c of changes) if (c[0] === 'cardColors' && !Object.keys(c[1] as object).length) c[1] = undefined;
  const before = changes.map(([k]) => read(k));
  for (const [k, v] of changes) write(k, v);
  const show = (fromX?: number, fromY?: number) => {
    themeTransition(fromX, fromY);
    save();
    if ($('#settings').open) drawAppearance();
    // at start the picture is read only when it is the background
    if (setting('background') === 'picture' && !picture) loadPicture().then(() => (applySettings(), drawPictureRow()));
  };
  show(x, y);
  toast(
    Lf('Look: {0}', name) + (wasAuto && !isAuto(S.theme) ? ' · ' + L('the automatic switch is off') : ''),
    L('Undo'),
    () => {
      endEditing();
      // only what still has the look's value: a later change of the user's own stays
      changes.forEach(([k, v], i) => {
        if (k === 'cardColors') undoColors(v as Colors, before[i] as Colors);
        else if (sorted(read(k)) === sorted(v)) write(k, before[i]);
      });
      show();
    },
  );
}
function drawAppearance() {
  drawThemes();
  drawAccents();
  drawFineTuning();
  drawPictureRow();
}

// The tiles in Settings → Appearance
export function drawLooks() {
  const tile = (look: Look, id: string) => {
    const l = checkLook(look)!, // a value of a newer version is never drawn
      theme = isAuto(l.theme) ? l.dayTheme : l.theme,
      r = [...(THEMES[theme ?? targetTheme()] ?? THEMES['']).r];
    if (l.accent && l.accent !== 'none') r[6] = l.accent;
    return `<button class="themeCard" data-look-pick="${id}" aria-pressed="${lookInUse(look)}">${styleTile(l.style ?? 'soft', r)}<span>${esc(l.name)}</span></button>`;
  };
  // drawn again after every change: the focus stays on its button
  const at = (document.activeElement as HTMLElement | null)?.closest<HTMLElement>(
      '#setLooks button, #setMyLooks button',
    ),
    key = at && ['lookPick', 'lookMenu', 'lookNew', 'lookOpen'].find((k) => k in at.dataset),
    value = key && at.dataset[key];
  $('#setLooks').innerHTML = READY_LOOKS.map((l, i) => tile(l, 'ready' + i)).join('');
  $('#setMyLooks').innerHTML =
    myLooks()
      .map((l, i) => {
        const more = esc(Lf('Options for {0}', l.name));
        return `<div class="ownTile" title="${esc(l.name)}">${tile(l, 'own' + i)}<button class="rb" data-look-menu="${i}" aria-haspopup="menu" aria-label="${more}" title="${more}">⋯</button></div>`;
      })
      .join('') +
    `<button class="themeCard newTheme" data-look-new><i>${SVG(ICONS.plus)}</i><span>${L('Save current look')}</span></button><button class="themeCard newTheme" data-look-open><i>${SVG(ICONS.folder)}</i><span>${L('Open a look file')}</span></button>`;
  if (key)
    [...document.querySelectorAll<HTMLElement>('#setLooks button, #setMyLooks button')]
      .find((b) => b.dataset[key] === value)
      ?.focus();
}
export function setLooks(l: Look[]) {
  S.settings.looks = l;
  save();
  if ($('#settings').open) drawLooks();
}
const full = () => toast(L('10 looks are saved already. Delete one first.'));
const focusOn = (selector: string) => $('#setMyLooks').querySelector<HTMLElement>(selector)?.focus();
async function askName(title: string, name: string) {
  const a = await askForm(title, [{ label: L('Name'), v: name, hint: L('My look') }]);
  return a && (cleanName(a[0].trim()) || L('My look'));
}
// what a newer version keeps in a look
const unknownIn = (l: Look) => Object.fromEntries(Object.entries(l).filter(([k]) => !LOOK_KEYS.includes(k)));
export async function saveLook() {
  if (myLooks().length >= LOOK_MAX) return full();
  const name = await askName(L('Save current look'), '');
  if (name === null) return;
  if (myLooks().length >= LOOK_MAX) return full(); // an Undo may have filled the list meanwhile
  setLooks([...myLooks(), currentLook(name)]);
  focusOn(`[data-look-menu="${myLooks().length - 1}"]`);
}
function lookMenu(i: number, b: HTMLElement) {
  const look = myLooks()[i],
    r = b.getBoundingClientRect(),
    // by the entry, not its number: the list may change while a window is open
    replace = (by: (l: Look) => Look) => {
      setLooks(myLooks().map((l) => (l === look ? by(l) : l)));
      focusOn(`[data-look-menu="${i}"]`);
    };
  showMenu(r.left, r.bottom + 4, [
    [
      L('Rename'),
      async () => {
        const name = await askName(L('Rename'), look.name);
        if (name !== null) replace((l) => ({ ...l, name }));
      },
    ],
    [L('Update to the current look'), () => replace((l) => ({ ...unknownIn(l), ...currentLook(l.name) }))],
    [L('Save as a file'), () => saveLookFile(look)],
    [
      L('Delete'),
      () => {
        setLooks(myLooks().filter((l) => l !== look));
        focusOn('[data-look-new]');
        toast(L('Look deleted'), L('Undo'), () => {
          const now = myLooks();
          if (now.length >= LOOK_MAX) return full();
          setLooks([...now.slice(0, i), look, ...now.slice(i)]);
        });
      },
      'danger',
    ],
  ]);
}
// wiring, run once by main.ts at startup
export function initLooks() {
  $('#setLooks').onclick = $('#setMyLooks').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b) return;
    if (b.dataset.lookMenu) return lookMenu(+b.dataset.lookMenu, b);
    if (b.dataset.lookNew !== undefined) return void saveLook();
    if (b.dataset.lookOpen !== undefined) return $('#lookFile').click();
    const [, kind, i] = b.dataset.lookPick!.match(/^(ready|own)(\d+)$/)!;
    applyLook((kind === 'ready' ? READY_LOOKS : myLooks())[+i], ...themeFrom(b));
  };
  $('#lookFile').onchange = (e) => {
    const input = e.target as HTMLInputElement,
      file = input.files![0];
    input.value = ''; // the same file can be chosen again
    if (file) openLookFile(file);
  };
}
