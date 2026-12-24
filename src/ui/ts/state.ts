import { $, api, dayStr, toast } from './core';
import { fold } from './search';
import { VALUES, toStored } from './stored';
import { setters } from './test';
import type { Look, OwnTheme, Settings, State } from './types';

// Persistent state (data.json)
export let S: State = null!,
  saveTimeout: ReturnType<typeof setTimeout> | undefined; // S is null until loadData() has loaded data.json; code that can run earlier checks `if(!S)`
export const setS = (v: State | null) => {
  S = v as State;
}; // other modules assign through these (an imported binding is read-only)
export let saveQueue: Promise<unknown> = Promise.resolve(); // saves are sent one after another, so the server never writes an older state after a newer one
export const saveNow = () => {
  clearTimeout(saveTimeout);
  if (!S) return Promise.resolve();
  const p = saveQueue
    .then(() => api('/api/state', toStored(S)))
    .then((r) => {
      if (r.status !== 'ok') toast(L('Could not save: ') + String(r.status).slice(0, 120));
      return r;
    });
  saveQueue = p.catch(() => {});
  return p;
}; // Rust also calls this when the window closes
export const save = () => {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(saveNow, 300);
};
export const setting = <K extends keyof Settings>(k: K): Settings[K] | undefined => S?.settings?.[k];
export const searchText = () => fold($('#search').value.trim()); // accent-insensitive
export const matchesSearch = (s: string) => {
  const q = searchText();
  return !q || fold(s).includes(q);
};
const isCount = (v: unknown) => typeof v === 'number' && isFinite(v) && v >= 0;
export const isColor = (c: unknown): c is string => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
export const OWN_MAX = 10;
export const isOwnId = (v: unknown): v is string => typeof v === 'string' && /^own-[a-z0-9]{1,12}$/.test(v);
// a name the user typed or a file holds: the host refuses to save half an emoji, so none is left by the cut or from the file
export const cleanName = (s: string) =>
  s
    .slice(0, 40)
    .replace(/[\ud800-\udbff]$/, '')
    .toWellFormed();
// a card of a newer version keeps its colour; only cards that exist are drawn with one
const cleanCardColors = (v: object) =>
  Object.fromEntries(Object.entries(v).filter(([k, c]) => /^[a-z]{1,20}$/i.test(k) && isColor(c)));
// own themes: the colour and the id go straight into a stylesheet, so a bad entry is dropped, a bad number gets its default
export function cleanOwnThemes(v: unknown): OwnTheme[] {
  const seen = new Set<string>(),
    pct = (x: unknown, d: number) =>
      Number.isInteger(x) && (x as number) >= 0 && (x as number) <= 100 ? (x as number) : d;
  return (Array.isArray(v) ? v : [])
    .filter((x) => isOwnId(x?.id) && isColor(x.color) && !seen.has(x.id) && !!seen.add(x.id))
    .slice(0, OWN_MAX)
    .map((x) => ({
      ...x,
      name: typeof x.name === 'string' ? cleanName(x.name) : L('My theme'),
      dark: x.dark === true,
      tint: pct(x.tint, 33),
      brightness: pct(x.brightness, 50),
    }));
}
export const LOOK_MAX = 10;
const isTheme = (x: unknown) =>
  x === '' || isOwnId(x) || (Object.values(VALUES.theme).includes(x as string) && x !== 'auto' && x !== 'sun');
const LOOK_CHECKS: Record<string, (x: unknown) => boolean> = {
  style: (x) => LOOK_VALUES.style.includes(x as string),
  theme: (x) => isTheme(x) || x === 'auto' || x === 'sun',
  dayTheme: isTheme,
  nightTheme: isTheme,
  accent: (x) => x === 'none' || isColor(x),
  background: (x) => Object.values(VALUES.background).includes(x as string),
  clockStyle: (x) => Object.values(VALUES.clockStyle).includes(x as string),
  corners: (x) => ['normal', ...LOOK_VALUES.corners].includes(x as string),
  spacing: (x) => ['normal', ...LOOK_VALUES.spacing].includes(x as string),
  cardColors: (x) => !!x && typeof x === 'object' && !Array.isArray(x),
};
export const LOOK_KEYS = ['name', ...Object.keys(LOOK_CHECKS)];
// A look from data.json or from a file: only known values stay; null when nothing of it is left.
// newer: also keep what this version does not know (a name, or a new word such as another style), or saving here would delete it
// from a newer RYOCS on another PC. Such a look goes through here again, without newer, before it is used.
export function checkLook(v: any, newer = false): Look | null {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const isWord = (x: unknown) => typeof x === 'string' && /^[a-z][\w-]{0,30}$/i.test(x),
    known = Object.entries(LOOK_CHECKS).flatMap(([k, ok]) =>
      Object.hasOwn(v, k) && ok(v[k]) ? [[k, k === 'cardColors' ? cleanCardColors(v[k]) : v[k]]] : [],
    );
  if (!known.length) return null;
  const name = typeof v.name === 'string' ? cleanName(v.name.trim()) : '',
    values = Object.fromEntries(known),
    others = Object.entries(v).filter(
      ([k, x]) => !(k in values) && (!LOOK_KEYS.includes(k) || (k !== 'name' && k !== 'accent' && isWord(x))),
    );
  return { name: name || L('My look'), ...values, ...(newer ? Object.fromEntries(others) : {}) };
}
// settings the page writes into markup as numbers (the card settings of kind 'number')
const NUMBER_SETTINGS = [
  'dailyGoal',
  'workMinutes',
  'breakMinutes',
  'longBreak',
  'longBreakEvery',
  'mailCount',
  'planStart',
  'planEnd',
];
// data.json format version. When the format changes: bump it and add a step to normal() (old saves must keep opening).
export const DATA_VERSION = 1;
export function normal(v: any): State {
  // why: data.json is parsed from disk and may be damaged: every field is checked below
  const o = v && typeof v === 'object' && !Array.isArray(v) ? v : {},
    listOrEmpty = (x: unknown): any[] => (Array.isArray(x) ? x : []),
    objectOrEmpty = (x: unknown): any => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  // The file may come from an import or from OneDrive: a number or a colour that is something else is dropped, so it can never
  // turn into page markup (a script in the page could start programs). The defaults take its place.
  const counts = (x: unknown) => Object.fromEntries(Object.entries(objectOrEmpty(x)).filter(([, v]) => isCount(v)));
  const settings = { ...objectOrEmpty(o.settings) };
  for (const k of NUMBER_SETTINGS) if (k in settings && !isCount(settings[k])) delete settings[k];
  if ('accent' in settings && !isColor(settings.accent)) delete settings.accent;
  for (const [k, values] of Object.entries(LOOK_VALUES))
    if (k in settings && !values.includes(settings[k])) delete settings[k];
  if ('cardColors' in settings) settings.cardColors = cleanCardColors(objectOrEmpty(settings.cardColors));
  if ('looks' in settings)
    settings.looks = listOrEmpty(settings.looks)
      .map((l) => checkLook(l, true))
      .filter(Boolean)
      .slice(0, LOOK_MAX);
  if ('ownThemes' in settings) settings.ownThemes = cleanOwnThemes(settings.ownThemes);
  const styles = objectOrEmpty(settings.eventStyles);
  if ('eventStyles' in settings)
    settings.eventStyles = Object.fromEntries(
      Object.entries(styles).map(([g, m]) => [
        g,
        Object.fromEntries(
          Object.entries(objectOrEmpty(m)).map(([k, v]) => {
            const st = { ...objectOrEmpty(v) }; // same order of fields: a save without a change stays the same
            if ('color' in st && !isColor(st.color)) delete st.color;
            return [k, st];
          }),
        ),
      ]),
    );
  // a damaged entry (hand-edited or cut-off file) must not stop the whole panel from drawing: tasks without text are dropped, notes get text
  const notes = listOrEmpty(o.noteList)
    .filter((x) => x && typeof x === 'object')
    .map((x) => ({
      ...x,
      name: typeof x.name === 'string' && x.name ? x.name : L('Note'),
      text: typeof x.text === 'string' ? x.text : '',
    }));
  const n = {
    ...o,
    todos: listOrEmpty(o.todos)
      .filter((t) => typeof t?.text === 'string')
      .map((x) => {
        const t = { ...x };
        for (const k of ['due', 'snoozedFrom'])
          if (k in t && (typeof t[k] !== 'string' || isNaN(Date.parse(t[k])))) delete t[k];
        if ('plan' in t) {
          const { start, minutes, done } = objectOrEmpty(t.plan);
          if (
            typeof start === 'string' &&
            /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(start) &&
            !isNaN(Date.parse(start)) &&
            Number.isInteger(minutes) &&
            minutes >= 5 &&
            minutes <= 720
          )
            t.plan = { start, minutes, ...(done === true ? { done } : {}) };
          else delete t.plan;
        }
        if (t.subtasks === undefined) return t;
        const subs = listOrEmpty(t.subtasks)
          .filter((a) => typeof a?.text === 'string')
          .map((a) => ({ text: a.text, done: !!a.done }));
        const { subtasks: _, ...r } = t;
        return subs.length ? { ...r, subtasks: subs } : r;
      }),
    links: listOrEmpty(o.links).filter((x) => typeof x?.name === 'string' && typeof x.url === 'string'),
    apps: listOrEmpty(o.apps)
      .filter((x) => typeof x?.name === 'string' && typeof x.path === 'string')
      .map((x) => {
        const a = { ...x };
        for (const k of ['opens', 'lastOpened']) if (k in a && !isCount(a[k])) delete a[k];
        return a;
      }),
    habits: listOrEmpty(o.habits).filter((x) => typeof x?.name === 'string'),
    savedNews: listOrEmpty(o.savedNews).filter((x) => typeof x?.link === 'string' && typeof x.title === 'string'),
    settings,
    focusDays: counts(o.focusDays),
    doneDays: counts(o.doneDays),
    noteList: notes.length ? notes : [{ name: L('Note'), text: typeof o.notes === 'string' ? o.notes : '' }],
  }; // the old single-note format is migrated
  delete n.notes;
  // Format steps, oldest first; each runs once for saves older than its number (a save without "version" is format 0)
  const s = +o.version || 0;
  if (s < 1) {
    // the second clock used to default to Warsaw: existing saves keep it, new installs start with it off
    if (n.settings.secondClock === undefined && Object.keys(n.settings).length)
      n.settings.secondClock = 'Europe/Warsaw';
  }
  n.version = Math.max(s, DATA_VERSION); // a save from a newer RYOCS keeps its number
  // a new card unknown to an old save is marked "closed" once; if the user opens it, it stays open
  const knownCards = listOrEmpty(n.settings.knownCards),
    newCards = ['kur', 'sistem', 'pano', 'mail', 'ekran', 'plan'].filter((k) => !knownCards.includes(k));
  if (newCards.length) {
    n.settings.closedCards = [...new Set([...listOrEmpty(n.settings.closedCards), ...newCards])];
    n.settings.knownCards = [...knownCards, ...newCards];
  }
  n.activeNote = Math.min(Math.max(0, +o.activeNote || 0), n.noteList.length - 1);
  const oldest = dayStr(new Date(Date.now() - 90 * 864e5));
  for (const o of [n.focusDays, n.doneDays]) for (const k in o) if (k < oldest) delete o[k];
  n.focusLog = listOrEmpty(o.focusLog).filter(
    (x) => x && typeof x.day === 'string' && x.day >= oldest && x.minutes > 0,
  ); // finished work rounds {day, minutes, task}, 90 days
  return n;
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  S: (v: State) => (S = v),
});
