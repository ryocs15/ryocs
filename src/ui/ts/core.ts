import { ileri, setIleri } from './topbar';
import { tCache } from './calendar';
import { A } from './state';
import { odakSessiz } from './focus';
import { spCiz, spSon } from './spotify';
import { cacheFromStored, cacheToStored } from './stored';
import { setters } from './test';
import type { Ids, Replies, Reply, WeatherCache } from './types';
// `$('#id')` of an element in index.html is never null; any other selector may find nothing
// (the arrow's `any` result is checked through the Dollar overloads)
type Dollar = { <I extends keyof Ids>(s: `#${I}`): Ids[I]; <T extends HTMLElement = HTMLElement>(s: string): T | null };
export const $: Dollar = (s: string): any => document.querySelector(s),
  K = document.documentElement,
  C = ['#8fb996', '#e9a25b', '#e8b4b8', '#e6c35c'],
  iki = (n: number) => String(n).padStart(2, '0');
export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
export async function api<P extends string>(
  p: P,
  b?: unknown,
): Promise<Reply<P extends keyof Replies ? Replies[P] : any>> {
  // keepalive (finishes while the page closes) only for small bodies: Chromium rejects keepalive bodies over 64 KB
  const headers = { 'X-Ryocs': window.RYOCS_KEY || '' }; // key from the app window (Rust); without it the server answers 403
  try {
    const s = b === undefined ? null : JSON.stringify(b);
    return await (
      await fetch(p, s === null ? { headers } : { method: 'POST', headers, body: s, keepalive: s.length < 30000 })
    ).json();
  } catch (e) {
    return { status: L('Could not reach the server') } as Reply;
  }
}
// Do not disturb: while a focus work round runs, notifications are held and arrive as one notification when the round ends or stops (kept in the cache: if the app closes, they arrive at the next start)
export let bekleyen: string[] = [];
export const bekSakla = () => onbSakla();
// Calendar events and held notifications are cached for a fast start in RYOCS's DPAPI-encrypted onbellek.json, not in localStorage (plain text on disk)
// Weather (with the place and its coordinates), the last Spotify track and the user's name are kept there too.
export let onbT = 0,
  havaO: WeatherCache | null = null,
  spO: Reply | null = null,
  adO = '';
export const setHavaO = (v: WeatherCache | null) => {
    havaO = v;
  },
  setSpO = (v: Reply | null) => {
    spO = v;
  },
  setAdO = (v: string) => {
    adO = v;
  }; // other modules assign through these (an imported binding is read-only)
export const onbSakla = () => {
  onbT ||= setTimeout(() => {
    onbT = 0;
    api(
      '/api/cache',
      cacheToStored({
        ileri,
        tCache: [...tCache].slice(-6).map(([k, v]) => [k, v.r]),
        bekleyen: bekleyen.slice(-50),
        hava: havaO,
        sp: spO,
        ad: adO,
      }),
    );
  }, 500);
}; // at most one write per 0.5 s, with the state at that moment
export async function onbYukle() {
  const r = await api('/api/cache');
  let o = (r.status === 'ok' && r.data) || {};
  try {
    // older versions kept these in localStorage (plain text on disk): moved once, then removed from there
    for (const k of ['ileri', 'tCache', 'bekleyen', 'hava', 'sp', 'ad'])
      if (localStorage[k] !== undefined) {
        if (o[k] == null) o[k] = k === 'ad' ? localStorage[k] : JSON.parse(localStorage[k]);
        localStorage.removeItem(k);
      }
  } catch {}
  o = cacheFromStored(o);
  if (o.hava?.v) havaO = o.hava;
  if (o.sp?.data) {
    spO = o.sp;
    if (!spSon) {
      const s = structuredClone(o.sp);
      s.data.is_playing = false;
      spCiz(s);
    }
  } // the last track shows without waiting
  if (typeof o.ad === 'string' && !adO) {
    adO = o.ad;
    const e = $('#acSelam');
    if (e && adO) e.textContent = selamAd(selamYazi(new Date(), gunesO()), adO);
  } // splash greeting with the name
  if (Array.isArray(o.ileri)) setIleri(o.ileri);
  if (Array.isArray(o.tCache)) for (const [k, v] of o.tCache) if (!tCache.has(k)) tCache.set(k, { t: 0, r: v });
  if (Array.isArray(o.bekleyen)) bekleyen = [...o.bekleyen.filter((x: unknown) => typeof x === 'string'), ...bekleyen];
  if (r.status === 'ok') onbSakla();
}
export const bildir = (baslik: string, metin: string, metin2?: string) =>
  odakSessiz()
    ? (bekleyen.push(baslik + ': ' + metin), bekSakla(), Promise.resolve({ status: 'ok' }))
    : api('/api/notify', { title: baslik, text: metin, text2: metin2 });
export const bekleyenYazi = () => {
  const b = bekleyen;
  bekleyen = [];
  bekSakla();
  return b.length > 2
    ? b.slice(0, 2).join(' · ') +
        `${L(' and ')}${b.length - 2}${Ln(' more notifications', b.length - 2, ' more notification')}`
    : b.join(' · ');
};
// UI errors are written to %APPDATA%\RYOCS\hata.log (at most 20 per session)
export let hataSay = 0;
export const hataGonder = (m: unknown) => {
  if (hataSay++ < 20) api('/api/log', { message: String(m).slice(0, 2000) });
};
export const animMs = (ms: number) => (K.dataset.anim === 'off' ? 0 : ms);
export const gunStr = (d: Date) => d.getFullYear() + '-' + iki(d.getMonth() + 1) + '-' + iki(d.getDate());
export const saat24 = (d: Date) => iki(d.getHours()) + ':' + iki(d.getMinutes()); // machine format (datetime-local, API times)
export const yerel = (d: Date) => gunStr(d) + 'T' + saat24(d); // datetime-local format
export const offTarih = (d: Date) => {
  const o = -d.getTimezoneOffset(),
    a = Math.abs(o);
  return gunStr(d) + 'T' + saat24(d) + ':00' + (o < 0 ? '-' : '+') + iki((a / 60) | 0) + ':' + iki(a % 60);
}; // RFC 3339 with the local offset
// Shown times: 24 or 12 hours (S.ayar.saatBicim 'h24' | 'h12'; missing: the locale's habit, e.g. 12 h for en-US)
export const OTO12 = (() => {
  try {
    return /^h1[12]$/.test(new Intl.DateTimeFormat(LOC, { hour: 'numeric' }).resolvedOptions().hourCycle!);
  } catch {
    return false;
  }
})();
export const SAAT12 = () => {
  const b = A('saatBicim');
  return b === 'h12' || (!b && OTO12);
};
export const ampm = (h: number) => (h < 12 ? L('AM') : L('PM'));
export const saatHM = (h: number, m: number) =>
  SAAT12() ? `${h % 12 || 12}:${iki(m)} ${ampm(h)}` : iki(h) + ':' + iki(m);
export const saat = (d: Date) => saatHM(d.getHours(), d.getMinutes());
export const saatS = (s: string) => saatHM(+s.slice(0, 2), +s.slice(3, 5)); // "HH:MM" text (weather times are in the city's own zone)
export const kisaTarih = (d: Date) => d.toLocaleDateString(LOC, { day: 'numeric', month: 'short' }) + ' ' + saat(d);
// UI icons (all on the same 24-unit grid, not text characters)
export const SVG = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const IKON = {
  kapat: 'M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4 17.6 5 12 10.6z',
  arti: 'M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z',
  tekrar:
    'M17 3.5 21 7.5l-4 4V8.5H8.5A3.5 3.5 0 0 0 5 12H3a5.5 5.5 0 0 1 5.5-5.5H17zM7 20.5l-4-4 4-4v3h8.5A3.5 3.5 0 0 0 19 12h2a5.5 5.5 0 0 1-5.5 5.5H7z',
};
export const P = [
  { ad: 'Normal', c: '#8fb996' },
  { ad: L('Important'), c: '#e6c35c' },
  { ad: L('Urgent'), c: '#e9a25b' },
];
export const TEK: Record<string, string> = {
  '': L('No repeat'),
  gun: L('Every day'),
  isgunu: L('Every weekday'),
  hafta: L('Every week'),
  ay: L('Every month'),
};
export const GUNK = [L('Sun'), L('Mon'), L('Tue'), L('Wed'), L('Thu'), L('Fri'), L('Sat')]; // getDay order
export const tekGun = (tek: string | undefined) =>
  /^g:[0-6](,[0-6])*$/.test(tek || '') ? tek!.slice(2).split(',').map(Number) : null;
export const tekAd = (tek: string | undefined) => {
  const g = tekGun(tek);
  return g
    ? L('Every ') +
        [1, 2, 3, 4, 5, 6, 0]
          .filter((x) => g.includes(x))
          .map((x) => GUNK[x])
          .join(', ')
    : TEK[tek as string] || '';
};
// "Mon, wed fri" → 'g:1,3,5'; unknown words are ignored, '' if no day
export const tekCoz = (m: unknown) => {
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
              : GUNK.findIndex((k) => w.length >= 3 && w.startsWith(k.toLocaleLowerCase(LOC))),
        )
        .filter((x) => x >= 0),
    ),
  ].sort();
  return g.length ? 'g:' + g.join(',') : '';
};
// Shared "connect" state of service cards; if the status is not ok, fills the card and returns true.
// Offline: a plain message; cards marked .ag refresh by themselves when the connection is back (polling below)
export const AG_YOK = 'No internet connection';
export const tekrarB = () => L('<button class="btn k" onclick="hepsi()">Try again</button>');
export const agYok = () =>
  L('<p class="m ag">No internet connection. It will refresh automatically when the connection is back.</p>');
export function baglan(el: HTMLElement, r: Pick<Reply, 'status'>, ad: string, p: string) {
  if (r.status === 'ok') return false;
  el.innerHTML =
    r.status === 'no_credentials'
      ? `<div><p class="m">${ad}${L(' is not connected yet. The one-time setup takes a few minutes.</p><button class="btn ana" onclick="kurulum(\'')}${p}${L('\')">Connect</button></div>')}`
      : r.status === 'not_connected'
        ? `<div><p class="m">${ad}${L(' connection is missing or has expired.</p><button class="btn ana" onclick="bagla(\'')}${p}${L('\')">Reconnect</button></div>')}`
        : r.status === AG_YOK
          ? agYok()
          : `<div><p class="m">${esc(String(r.status).slice(0, 300))}</p>${tekrarB()}</div>`;
  return true;
}

// Toast bar (with one optional action: "Undo")
export let tostT: ReturnType<typeof setTimeout> | undefined;
export function tost(metin: string, eylem?: string, fn?: () => void) {
  const t = $('#tost');
  clearTimeout(tostT);
  t.innerHTML = `<span>${esc(metin)}</span>` + (eylem ? `<button>${eylem}</button>` : '');
  if (eylem)
    (t.lastChild as HTMLElement).onclick = () => {
      t.hidePopover();
      fn!();
    }; // fn is given whenever eylem is
  t.hidePopover();
  t.showPopover(); // show again: stay above an open dialog too
  tostT = setTimeout(() => t.hidePopover(), 6000);
}
// wiring, run once by main.ts at startup
export function initCore() {
  // the browser's harmless ResizeObserver notice is not an error: it filled most of hata.log and pushed real errors out
  addEventListener(
    'error',
    (e) => /ResizeObserver loop/.test(e.message) || hataGonder(`${e.message} @ ${e.lineno}:${e.colno}`),
  );
  addEventListener('unhandledrejection', (e) => hataGonder('promise: ' + (e.reason?.stack || e.reason)));
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
// why any: each setter takes its own variable's type
TEST: Object.assign(setters, {
  adO: (v: any) => (adO = v),
  bekleyen: (v: any) => (bekleyen = v),
  havaO: (v: any) => (havaO = v),
  spO: (v: any) => (spO = v),
});
