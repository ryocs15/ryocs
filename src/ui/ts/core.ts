import { upcoming, setUpcoming } from './topbar';
import { calendarCache } from './calendar';
import { setting } from './state';
import { focusSilent } from './focus';
import { locked } from './profile';
import { drawSpotify, spLastHtml } from './spotify';
import { cacheFromStored, cacheToStored } from './stored';
import { setters } from './test';
import type { Ids, Replies, Reply, WeatherCache } from './types';
// `$('#id')` of an element in index.html is never null; any other selector may find nothing
// (the arrow's `any` result is checked through the Dollar overloads)
type Dollar = { <I extends keyof Ids>(s: `#${I}`): Ids[I]; <T extends HTMLElement = HTMLElement>(s: string): T | null };
export const $: Dollar = (s: string): any => document.querySelector(s),
  K = document.documentElement,
  COLORS = ['#8fb996', '#e9a25b', '#e8b4b8', '#e6c35c'],
  pad2 = (n: number) => String(n).padStart(2, '0');
export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
export async function api<P extends string>(
  p: P,
  b?: unknown,
): Promise<Reply<P extends keyof Replies ? Replies[P] : any>> {
  // keepalive (finishes while the page closes) only for small bodies: Chromium rejects keepalive bodies over 64 KB
  const headers = { 'X-Ryocs': window.RYOCS_KEY || '' }; // key from the app window (Rust); without it the server answers 403
  try {
    // half an emoji (a text cut in its middle) becomes a replacement sign: the host refuses the whole body otherwise
    const s = b === undefined ? null : JSON.stringify(b, (_, v) => (typeof v === 'string' ? v.toWellFormed() : v));
    return await (
      await fetch(p, s === null ? { headers } : { method: 'POST', headers, body: s, keepalive: s.length < 30000 })
    ).json();
  } catch (e) {
    return { status: L('Could not reach the server') } as Reply;
  }
}
// Do not disturb: while a focus work round runs, notifications are held and arrive as one notification when the round ends or stops (kept in the cache: if the app closes, they arrive at the next start)
export let heldNotices: string[] = [];
export const saveHeld = () => saveCache();
// Calendar events and held notifications are cached for a fast start in RYOCS's DPAPI-encrypted onbellek.json, not in localStorage (plain text on disk)
// Weather (with the place and its coordinates), the last Spotify track and the user's name are kept there too.
export let cacheTimer = 0,
  cachedWeather: WeatherCache | null = null,
  cachedTrack: Reply | null = null,
  cachedName = '';
export const setCachedWeather = (v: WeatherCache | null) => {
    cachedWeather = v;
  },
  setCachedTrack = (v: Reply | null) => {
    cachedTrack = v;
  },
  setCachedName = (v: string) => {
    cachedName = v;
  }; // other modules assign through these (an imported binding is read-only)
export const saveCache = () => {
  cacheTimer ||= setTimeout(() => {
    cacheTimer = 0;
    api(
      '/api/cache',
      cacheToStored({
        upcoming,
        calendarReplies: [...calendarCache].slice(-6).map(([k, v]) => [k, v.r]),
        heldNotices: heldNotices.slice(-50),
        weather: cachedWeather,
        track: cachedTrack,
        name: cachedName,
      }),
    );
  }, 500);
}; // at most one write per 0.5 s, with the state at that moment
export async function loadCache() {
  const r = await api('/api/cache');
  let o = (r.status === 'ok' && r.data) || {};
  try {
    // older versions kept these in localStorage (plain text on disk): moved once, then removed from there
    for (const k of STORAGE.old)
      if (localStorage[k] !== undefined) {
        if (o[k] == null) o[k] = k === 'ad' ? localStorage[k] : JSON.parse(localStorage[k]);
        localStorage.removeItem(k);
      }
  } catch {}
  o = cacheFromStored(o);
  if (o.weather?.v) cachedWeather = o.weather;
  if (o.track?.data) {
    cachedTrack = o.track;
    if (!spLastHtml) {
      const s = structuredClone(o.track);
      s.data.is_playing = false;
      drawSpotify(s);
    }
  } // the last track shows without waiting
  if (typeof o.name === 'string' && !cachedName) {
    cachedName = o.name;
    const e = $('#splashHello');
    if (e && cachedName) e.textContent = greetName(greeting(new Date(), savedSun()), cachedName);
  } // splash greeting with the name
  if (Array.isArray(o.upcoming)) setUpcoming(o.upcoming);
  if (Array.isArray(o.calendarReplies))
    for (const [k, v] of o.calendarReplies) if (!calendarCache.has(k)) calendarCache.set(k, { t: 0, r: v });
  if (Array.isArray(o.heldNotices))
    heldNotices = [...o.heldNotices.filter((x: unknown) => typeof x === 'string'), ...heldNotices];
  if (r.status === 'ok') saveCache();
}
export const notify = (title: string, text: string, text2?: string) =>
  focusSilent()
    ? (heldNotices.push(title + ': ' + text), saveHeld(), Promise.resolve({ status: 'ok' }))
    : api('/api/notify', { title, text, text2 });
export const heldText = () => {
  const b = heldNotices;
  heldNotices = [];
  saveHeld();
  return b.length > 2
    ? b.slice(0, 2).join(' · ') +
        `${L(' and ')}${b.length - 2}${Ln(' more notifications', b.length - 2, ' more notification')}`
    : b.join(' · ');
};
// UI errors are written to %APPDATA%\RYOCS\hata.log (at most 20 per session)
export let errorCount = 0;
export const sendError = (m: unknown) => {
  if (errorCount++ < 20) api('/api/log', { message: String(m).slice(0, 2000) });
};
export const animMs = (ms: number) => (K.dataset.anim === 'off' ? 0 : ms);
export const dayStr = (d: Date) => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
export const time24 = (d: Date) => pad2(d.getHours()) + ':' + pad2(d.getMinutes()); // machine format (datetime-local, API times)
export const localIso = (d: Date) => dayStr(d) + 'T' + time24(d); // datetime-local format
export const offsetIso = (d: Date) => {
  const o = -d.getTimezoneOffset(),
    a = Math.abs(o);
  return dayStr(d) + 'T' + time24(d) + ':00' + (o < 0 ? '-' : '+') + pad2((a / 60) | 0) + ':' + pad2(a % 60);
}; // RFC 3339 with the local offset
// Shown times: 24 or 12 hours (S.settings.timeFormat 'h24' | 'h12'; missing: the locale's habit, e.g. 12 h for en-US)
export const AUTO12 = (() => {
  try {
    return /^h1[12]$/.test(new Intl.DateTimeFormat(LOC, { hour: 'numeric' }).resolvedOptions().hourCycle!);
  } catch {
    return false;
  }
})();
export const is12h = () => {
  const b = setting('timeFormat');
  return b === 'h12' || (!b && AUTO12);
};
export const ampm = (h: number) => (h < 12 ? L('AM') : L('PM'));
export const formatHM = (h: number, m: number) =>
  is12h() ? `${h % 12 || 12}:${pad2(m)} ${ampm(h)}` : pad2(h) + ':' + pad2(m);
export const formatTime = (d: Date) => formatHM(d.getHours(), d.getMinutes());
export const formatTimeStr = (s: string) => formatHM(+s.slice(0, 2), +s.slice(3, 5)); // "HH:MM" text (weather times are in the city's own zone)
export const shortDate = (d: Date) =>
  d.toLocaleDateString(LOC, { day: 'numeric', month: 'short' }) + ' ' + formatTime(d);
// UI icons (all on the same 24-unit grid, not text characters)
export const SVG = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const ICONS = {
  close: 'M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4 17.6 5 12 10.6z',
  plus: 'M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z',
  folder: 'M4 5h6l2 2h8v12H4z',
  repeat:
    'M17 3.5 21 7.5l-4 4V8.5H8.5A3.5 3.5 0 0 0 5 12H3a5.5 5.5 0 0 1 5.5-5.5H17zM7 20.5l-4-4 4-4v3h8.5A3.5 3.5 0 0 0 19 12h2a5.5 5.5 0 0 1-5.5 5.5H7z',
};
export const PRIORITIES = [
  { name: 'Normal', c: '#8fb996' },
  { name: L('Important'), c: '#e6c35c' },
  { name: L('Urgent'), c: '#e9a25b' },
];
export const REPEATS: Record<string, string> = {
  '': L('No repeat'),
  day: L('Every day'),
  workday: L('Every weekday'),
  week: L('Every week'),
  month: L('Every month'),
};
export const DAYS_SHORT = [L('Sun'), L('Mon'), L('Tue'), L('Wed'), L('Thu'), L('Fri'), L('Sat')]; // getDay order
export const repeatDays = (repeat: string | undefined) =>
  /^g:[0-6](,[0-6])*$/.test(repeat || '') ? repeat!.slice(2).split(',').map(Number) : null;
export const repeatName = (repeat: string | undefined) => {
  const g = repeatDays(repeat);
  return g
    ? L('Every ') +
        [1, 2, 3, 4, 5, 6, 0]
          .filter((x) => g.includes(x))
          .map((x) => DAYS_SHORT[x])
          .join(', ')
    : REPEATS[repeat as string] || '';
};
// "Mon, wed fri" → 'g:1,3,5'; unknown words are ignored, '' if no day
export const parseRepeatDays = (m: unknown) => {
  const g = [
    ...new Set(
      String(m)
        .toLocaleLowerCase(LOC)
        .split(/[\s,;]+/)
        .map((w) =>
          w.startsWith('pazart')
            ? 1
            : w.startsWith('cumart')
              ? 6
              : DAYS_SHORT.findIndex((k) => w.length >= 3 && w.startsWith(k.toLocaleLowerCase(LOC))),
        )
        .filter((x) => x >= 0),
    ),
  ].sort();
  return g.length ? 'g:' + g.join(',') : '';
};
// Shared "connect" state of service cards; if the status is not ok, fills the card and returns true.
// Offline: a plain message; cards marked .offlineNote refresh by themselves when the connection is back (polling below)
export const OFFLINE = 'No internet connection';
export const retryButton = () => L('<button class="btn k" data-retry>Try again</button>');
export const offlineHtml = () =>
  L('<p class="m offlineNote">No internet connection. It will refresh automatically when the connection is back.</p>');
export function connectPrompt(el: HTMLElement, r: Pick<Reply, 'status'>, name: string, p: string) {
  if (r.status === 'ok') return false;
  el.innerHTML =
    r.status === 'no_credentials'
      ? `<div><p class="m">${name}${L(' is not connected yet. The one-time setup takes a few minutes.</p><button class="btn primary" data-setup="')}${p}${L('">Connect</button></div>')}`
      : r.status === 'not_connected'
        ? `<div><p class="m">${name}${L(' connection is missing or has expired.</p><button class="btn primary" data-connect="')}${p}${L('">Reconnect</button></div>')}`
        : r.status === OFFLINE
          ? offlineHtml()
          : `<div><p class="m">${esc(String(r.status).slice(0, 300))}</p>${retryButton()}</div>`;
  return true;
}

// Toast bar (with one optional action: "Undo")
// Outside an open modal window nothing can be clicked or focused: while Settings is open the bar lives inside it.
export function placeToast() {
  const t = $('#toast'),
    home = $('#settings').open ? $('#settings') : document.body;
  if (t.parentElement === home) return;
  const shown = t.matches(':popover-open');
  home.append(t); // closes the popover
  if (shown) t.showPopover();
}
export let toastTimer: ReturnType<typeof setTimeout> | undefined;
let heldToast: Parameters<typeof toast> | null = null;
// after the PIN: the last message that came while RYOCS was locked
export function showHeldToast() {
  const m = heldToast;
  heldToast = null;
  if (m) toast(...m);
}
export function toast(text: string, action?: string, fn?: () => void) {
  if (locked) return void (heldToast = [text, action, fn]); // it would be readable above the lock screen (an alarm's name)
  const t = $('#toast');
  clearTimeout(toastTimer);
  t.innerHTML = `<span>${esc(text)}</span>` + (action ? `<button>${action}</button>` : '');
  if (action)
    (t.lastChild as HTMLElement).onclick = () => {
      t.hidePopover();
      fn!();
    }; // fn is given whenever action is
  t.hidePopover();
  placeToast();
  t.showPopover(); // show again: stay above an open dialog too
  toastTimer = setTimeout(() => t.hidePopover(), 6000);
}
// wiring, run once by main.ts at startup
export function initCore() {
  // the browser's harmless ResizeObserver notice is not an error: it filled most of hata.log and pushed real errors out
  addEventListener(
    'error',
    (e) => /ResizeObserver loop/.test(e.message) || sendError(`${e.message} @ ${e.lineno}:${e.colno}`),
  );
  addEventListener('unhandledrejection', (e) => sendError('promise: ' + (e.reason?.stack || e.reason)));
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
// why any: each setter takes its own variable's type
TEST: Object.assign(setters, {
  cachedName: (v: any) => (cachedName = v),
  heldNotices: (v: any) => (heldNotices = v),
  cachedWeather: (v: any) => (cachedWeather = v),
  cachedTrack: (v: any) => (cachedTrack = v),
});
