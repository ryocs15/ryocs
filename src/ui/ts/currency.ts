import { $, OFFLINE, offlineHtml, api, notify, esc, dayStr, retryButton, toast } from './core';
import { showMenu } from './menu';
import { sor } from './dialog';
import { ONS0, kurTaban, kurVarsListe } from './cardoptions';
import { setHtml } from './extras';
import { setting, S, save } from './state';
import { timeAgo } from './apps';
import { kartAcik } from './cards';
import { setters } from './test';
// Currency and gold: USD/EUR from the TCMB daily rate (renewed at 15:30 on working days; on weekends the last working day),
// gram gold is computed from the gold-api.com ounce price (ounce × dollar ÷ 31.1035). The last successful data is in localStorage.
// Rates: TCMB gives {s,a,e} objects per currency, ECB plain numbers (see kurAyir / ecbAyir)
export interface Rates {
  t: number;
  tarih: string;
  ecb?: number;
  k: Record<string, any>;
  w: string[];
  ons: number | null;
  ag: number | null;
  dun?: Record<string, any> | null;
  mDun?: { ons: number | null; ag: number | null; usd: number; b: string } | null;
} // why any: rate entries are objects or numbers by source
export let kurV: Rates | null = null,
  kurHata: boolean | string = false;
try {
  kurV = JSON.parse(localStorage.kur || 'null');
  if (!kurV?.k) kurV = null;
} catch {} // cache from before 1.1 (no k) is dropped
// TCMB: per currency, TL for one unit (JPY is quoted per 100): s selling, a buying, e banknote selling
// codes the central bank lacks (e.g. PLN) are cross-calculated from world rates per dollar: TL per X = TL per USD ÷ X per USD
// why any (this and the next functions): rate entries are {s,a,e} objects (TCMB) or numbers (ECB)
export const capraz = (k: Record<string, any>, dunya: unknown, f: (r: number) => unknown) =>
  Object.entries((dunya && typeof dunya === 'object' ? dunya : {}) as Record<string, number>)
    .filter(([c, r]) => /^[A-Z]{3}$/.test(c) && r > 0 && !k[c] && c !== 'TRY')
    .map(([c, r]) => ((k[c] = f(r)), c));
export const kurAyir = (xml: string, ons: number, ag: number, dunya: unknown): Rates | null => {
  const d = new DOMParser().parseFromString(xml, 'text/xml'),
    k: Record<string, any> = {};
  for (const c of d.querySelectorAll('Currency[CurrencyCode]')) {
    const u = +c.querySelector('Unit')?.textContent! || 1,
      al = (t: string) => +c.querySelector(t)?.textContent! / u || 0;
    k[c.getAttribute('CurrencyCode')!] = { s: al('ForexSelling'), a: al('ForexBuying'), e: al('BanknoteSelling') };
  }
  const u = k.USD,
    w = u?.s > 0 ? capraz(k, dunya, (r: number) => ({ s: u.s / r, a: u.a / r, e: u.e / r })) : [];
  return u?.s > 0
    ? {
        t: Date.now(),
        tarih: d.documentElement.getAttribute('Tarih') || '',
        k,
        w,
        ons: ons > 0 ? ons : null,
        ag: ag > 0 ? ag : null,
      }
    : null;
};
// English: ECB reference rates per euro; dollar values are derived (USD per X = USD per EUR / X per EUR).
export const ecbAyir = (xml: string, ons: number, ag: number, dunya: unknown): Rates | null => {
  const d = new DOMParser().parseFromString(xml, 'text/xml'),
    k: Record<string, any> = { EUR: 1 };
  for (const c of d.querySelectorAll('Cube[currency]')) k[c.getAttribute('currency')!] = +c.getAttribute('rate')!;
  const w = k.USD > 0 ? capraz(k, dunya, (r: number) => r * k.USD) : []; // X per EUR = X per USD × USD per EUR
  return k.USD > 0
    ? {
        t: Date.now(),
        tarih: d.querySelector('Cube[time]')?.getAttribute('time') || '',
        ecb: 1,
        k,
        w,
        ons: ons > 0 ? ons : null,
        ag: ag > 0 ? ag : null,
      }
    : null;
};
// TRY as home currency: TCMB (buying / selling / banknote). Any other: ECB + world rates, value of X in home B = (B per EUR) / (X per EUR).
export const kurTR = () => kurTaban() === 'TRY',
  kurUygun = (v: Rates | null) => !!v && !v.ecb === kurTR(); // cached rates of the other source wait for a new fetch
// codes typed in the card settings: three letters, no repeats, at most 10, not the home currency
export const kurKodlar = () => {
  const b = kurTaban(),
    l = [
      ...new Set(
        String(setting('kurListe') ?? '')
          .toUpperCase()
          .split(/[^A-Z]+/)
          .filter((x) => x.length === 3 && x !== b),
      ),
    ].slice(0, 10);
  return l.length ? l : kurVarsListe(b);
};
export async function kur(zorla?: boolean) {
  if (!S || !kartAcik('kur')) return;
  kurCiz();
  if (!zorla && kurUygun(kurV) && Date.now() - kurV!.t < 18e5) return; // 30 dk
  // world rates are needed if a code (or the home currency) was not in the bank's own feed last time, or nothing was fetched yet
  const b = kurTaban(),
    son = kurUygun(kurV) ? kurV : null,
    capr = !son || [...kurKodlar(), ...(kurTR() ? [] : [b])].some((c) => !son.k[c] || son.w?.includes(c));
  const r = await api(
      (kurTR() ? '/api/rates' : '/api/rates/ecb') + `?silver=${setting('gumus') ? 1 : 0}&world=${capr ? 1 : 0}`,
    ),
    x = r.data || {},
    v =
      r.status !== 'ok'
        ? null
        : typeof x.tcmb === 'string'
          ? kurAyir(x.tcmb, x.gold, x.silver, x.world)
          : typeof x.ecb === 'string'
            ? ecbAyir(x.ecb, x.gold, x.silver, x.world)
            : null;
  kurHata = !v && (r.status === OFFLINE ? 'ag' : true);
  if (v) {
    if (!!v.ecb !== !!kurV?.ecb) kurV = null;
    v.ons ||= kurV?.ons || null;
    v.ag ||= kurV?.ag || null; // if gold or silver could not be fetched, the old price stays
    v.dun = kurV && kurV.tarih !== v.tarih ? kurV.k : kurV?.dun || null; // rates of the previous published day, for the change arrow
    v.mDun =
      kurV && dayStr(new Date(kurV.t)) !== dayStr(new Date())
        ? { ons: kurV.ons, ag: kurV.ag, usd: kurUsd(kurV), b: kurTaban() }
        : kurV?.mDun || null; // gold / silver of an earlier day, in that day's home currency
    kurV = v;
    try {
      localStorage.kur = JSON.stringify(v);
    } catch {}
  }
  kurCiz();
}
// Rate alert: S.ayar.kurAlarm = {CODE:{y:'>'|'<', v:number, b:home currency}}; only alerts of the current home currency count; the direction follows the target vs. the current rate; removed after it fires.
export let kurDeg: (c: string) => number = () => 0;
// gold (XAU) and silver (XAG) alerts keep their unit (gram / ounce): an alert set per gram does not count per ounce
export const MADEN: Record<string, string> = { XAU: L('Gold'), XAG: L('Silver') },
  kurBirim = () => ((setting('altinBirim') || ONS0) === 'gram' ? 'gram' : 'ons');
export const kurAlarmlar = () =>
  Object.fromEntries(
    Object.entries(setting('kurAlarm') || {}).filter(
      ([c, a]) =>
        (a?.y === '<' || a?.y === '>') &&
        typeof a.v === 'number' &&
        a.v > 0 &&
        a.b === kurTaban() &&
        (!MADEN[c] || a.u === kurBirim()),
    ),
  );
// home currency per dollar in a set of rates (TCMB: TL per USD; ECB: home per EUR ÷ USD per EUR)
export const kurUsd = (V: Rates | null) =>
  !V?.k ? 0 : !V.ecb ? V.k.USD?.s || 0 : V.k[kurTaban()] > 0 && V.k.USD > 0 ? V.k[kurTaban()] / V.k.USD : 0;
export const kurAlarmSil = (c: string) => {
  const a = { ...setting('kurAlarm') };
  delete a[c];
  S.ayar.kurAlarm = a;
  save();
};
export async function kurAlarm(c: string) {
  const al = kurAlarmlar(),
    su = kurDeg(c);
  if (!su) return toast(L('This rate is not available right now, so no alert can be set'));
  const v = await sor(
    `${MADEN[c] ? MADEN[c] + (kurBirim() === 'gram' ? L(' (gram)') : L(' (ounce)')) : c} ${L('alert')}`,
    [
      {
        ad: (MADEN[c] ? L('Target price') : L('Target rate')) + ` (${kurTaban()})`,
        v: al[c]?.v ?? '',
        zorunlu: 1,
      },
    ],
    L('Set'),
    su
      ? L('Now: ') +
          su.toLocaleString(LOC) +
          L('. You get a notification when the rate reaches it (checked every 30 minutes while the card is open).')
      : '',
  );
  if (!v) return;
  const h = +v[0].replace(/\s/g, '').replace(',', '.');
  if (!(h > 0)) return toast(L('Enter a valid number'));
  if (h === su) return toast(L('The target must differ from the current rate'));
  S.ayar.kurAlarm = {
    ...setting('kurAlarm'),
    [c]: { y: h >= su ? '>' : '<', v: h, b: kurTaban(), ...(MADEN[c] ? { u: kurBirim() } : {}) },
  };
  save();
  kurCiz();
  toast(L('Alert set'));
}
export function kurAlarmMenu(x: number, y: number, c: string) {
  const al = kurAlarmlar();
  showMenu(x, y, [
    [al[c] ? L('Change alert…') : L('Set alert…'), () => kurAlarm(c)],
    al[c]
      ? [
          L('Remove alert'),
          () => {
            kurAlarmSil(c);
            kurCiz();
          },
          'teh',
        ]
      : 0,
  ]);
}
export function kurCiz() {
  const B = kurTaban(),
    V = kurUygun(kurV) ? kurV : null;
  if (!V)
    return setHtml(
      '#kur',
      kurHata === 'ag'
        ? offlineHtml()
        : kurHata
          ? L('<p class="m">Could not load the rates. The source may be down or may have changed.</p>') + retryButton()
          : L('<p class="m yuk">Loading rates…</p>'),
    );
  const tr = !V.ecb,
    k = V.k;
  if (!tr && !(k[B] > 0)) {
    $('#kurAlt').textContent = '';
    return setHtml('#kur', `<p class="m">${L('Home currency not found: ')}${esc(B)}</p>`);
  }
  const tur = tr ? setting('kurTur') || '' : '',
    gram = (setting('altinBirim') || ONS0) === 'gram',
    ad = new Intl.DisplayNames([LOC], { type: 'currency' }),
    yok = [];
  // value of one unit of code c in the home currency; 0 if missing
  const deg = (k: Record<string, any> | null | undefined, c: string) =>
    !k?.[c] ? 0 : tr ? (tur === 'al' ? k[c].a : tur === 'ef' ? k[c].e : k[c].s) : k[B] > 0 ? k[B] / k[c] : 0;
  const para = (x: number) => {
    const f = x < 0.1 ? 6 : x < 10 ? 4 : 2;
    return x.toLocaleString(LOC, {
      style: 'currency',
      currency: B,
      minimumFractionDigits: f,
      maximumFractionDigits: f,
    });
  };
  const fark = (c: string, v: number) => {
    const o = deg(V.dun, c);
    if (setting('kurDegisim') === false || !o || !v) return '';
    const p = ((v - o) / o) * 100;
    return ` <small class="kurD" title="${L('since the previous day')}">${p > 0 ? '▲' : p < 0 ? '▼' : '='} ${Math.abs(p).toLocaleString(LOC, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%</small>`;
  };
  const al = kurAlarmlar();
  const sat = (ad: string, alt: string, v: unknown, f = '', s = '', c = '') =>
    `<div class="kurS${s}"${c && (v !== '—' || al[c]) ? ` data-c="${c}" tabindex="0" role="button" aria-label="${esc(ad)}: ${L('set an alert')}"` : ''}><span>${ad} <small>${alt}</small></span><b>${c && al[c] ? `<span class="kurA" title="${esc(L('Alert: ') + al[c].y + ' ' + para(al[c].v))}">🔔</span> ` : ''}${v}${f}</b></div>`;
  let h = '',
    capr = 0;
  for (const c of kurKodlar()) {
    const v = deg(k, c);
    if (!k[c]) {
      yok.push(c);
      continue;
    }
    const cp = V.w?.includes(c);
    if (cp) capr = 1;
    h += sat(esc(ad.of(c)), c + ' → ' + B + (cp ? L(' · cross') : ''), v ? para(v) : '—', fark(c, v), '', c);
  }
  const usd = kurUsd(V),
    metal = (o: number | null | undefined, u = usd) => (o! > 0 && u > 0 ? (o! * u) / (gram ? 31.1035 : 1) : 0); // usd: home currency per dollar
  // gold / silver change since an earlier day: in the home currency, so the dollar's move is in it too
  const farkM = (o: number | null, od: number | null | undefined) => {
    const v = metal(o),
      e = V.mDun?.b === B ? metal(od, V.mDun.usd) : 0; // another home currency since then: no comparison
    if (setting('kurDegisim') === false || !v || !e) return '';
    const p = ((v - e) / e) * 100;
    return ` <small class="kurD" title="${L('since the previous day')}">${p > 0 ? '▲' : p < 0 ? '▼' : '='} ${Math.abs(p).toLocaleString(LOC, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%</small>`;
  };
  const maden = (o: number | null, od: number | null | undefined, a: string, c: string) =>
    sat(a, gram ? L('gram · calculated') : L('ounce'), metal(o) ? para(metal(o)) : '—', farkM(o, od), ' kurAltin', c);
  h += maden(V.ons, V.mDun?.ons, MADEN.XAU, 'XAU');
  if (setting('gumus')) h += maden(V.ag, V.mDun?.ag, MADEN.XAG, 'XAG');
  kurDeg = (c: string) => (c === 'XAU' ? metal(V.ons) : c === 'XAG' ? metal(V.ag) : deg(k, c));
  setHtml('#kur', h);
  kurCevCiz();
  // alerts only on rates fetched in the last hour: rates cached from days ago must not fire (and remove) an alert at startup
  if (Date.now() - V.t < 36e5)
    for (const [c, a] of Object.entries(al)) {
      const v = kurDeg(c);
      if (v && (a.y === '>' ? v >= a.v : v <= a.v)) {
        notify(
          MADEN[c] ? L('Price alert') : L('Rate alert'),
          `${MADEN[c] || c} → ${B}: ${para(v)} (${a.y} ${para(a.v)})`,
        );
        kurAlarmSil(c);
        return kurCiz();
      }
    }
  const eksik =
      (capr ? L(' · cross rates by ExchangeRate-API') : '') + (yok.length ? L(' · not found: ') + yok.join(', ') : ''),
    yenilenmedi = kurHata ? L(' · could not refresh') : '';
  $('#kurAlt').textContent =
    (tr
      ? `TCMB ${V.tarih} ` +
        (tur === 'al' ? L('buying rate') : tur === 'ef' ? L('banknote selling rate') : L('selling rate'))
      : `ECB ${V.tarih} ` + L('reference rate')) + ` · ${Lf('updated {0}', timeAgo(V.t))}${eksik}${yenilenmedi}`;
}
// Converter (opened with ⇄ in the title, remembered): an amount in one of the shown currencies ⇄ the home currency (the card's rates)
export let kurCevYon = 0; // 0: currency → home, 1: home → currency
export function kurCevCiz() {
  const el = $('#kurCev'),
    B = kurTaban(),
    kod = kurKodlar().filter((c) => kurDeg(c) > 0);
  const ac = setting('kurCevir') === true,
    b = $('#kurCevB');
  b.setAttribute('aria-pressed', ac);
  b.title = b.ariaLabel = ac ? L('Close the converter') : L('Converter');
  el.hidden = !ac || !kod.length;
  if (el.hidden) return;
  const imza = B + kod.join() + kurCevYon;
  if (el.dataset.i !== imza) {
    // rebuilt only when the codes or the direction change: typing keeps its focus
    const n = el.querySelector('input')?.value || '100',
      sec = el.querySelector('select')?.value,
      odak = document.activeElement?.closest?.('#kurCev [data-yon]');
    el.dataset.i = imza;
    const s = `<select class="in" aria-label="${L('Currency')}">${kod.map((c) => `<option${c === sec ? ' selected' : ''}>${c}</option>`).join('')}</select>`,
      b = `<span>${B}</span>`;
    el.innerHTML = `<input class="in" inputmode="decimal" value="${esc(n)}" aria-label="${L('Amount')}">${kurCevYon ? b : s}<button class="mb" data-yon title="${L('Swap direction')}" aria-label="${L('Swap direction')}">⇄</button><b></b>${kurCevYon ? s : b}`;
    if (odak) el.querySelector<HTMLElement>('[data-yon]')!.focus();
  }
  const c = el.querySelector('select')!.value,
    n = +el.querySelector('input')!.value.replace(/\s/g, '').replace(',', '.'),
    r = kurDeg(c),
    x = kurCevYon ? n / r : n * r;
  el.querySelector('b')!.textContent =
    '= ' + (n >= 0 && r > 0 ? x.toLocaleString(LOC, { maximumFractionDigits: x && Math.abs(x) < 1 ? 4 : 2 }) : '—');
}
// wiring, run once by main.ts at startup
export function initCurrency() {
  $('#kur').onclick = (e) => {
    const r = (e.target as Element).closest<HTMLElement>('[data-c]');
    if (r) {
      const b = r.getBoundingClientRect();
      kurAlarmMenu(b.left + 20, b.bottom, r.dataset.c!);
    }
  };
  $('#kur').onkeydown = (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && (e.target as HTMLElement).dataset.c) {
      e.preventDefault();
      (e.target as HTMLElement).click();
    }
  };
  $('#kurCev').oninput = $('#kurCev').onchange = () => kurCevCiz();
  $('#kurCevB').onclick = () => {
    if (!S) return;
    S.ayar.kurCevir = setting('kurCevir') !== true;
    save();
    kurCevCiz();
    if (S.ayar.kurCevir) $('#kurCev input')?.focus();
  };
  $('#kurCev').onclick = (e) => {
    if ((e.target as Element).closest<HTMLElement>('[data-yon]')) {
      kurCevYon ^= 1;
      kurCevCiz();
    }
  };
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  kurHata: (v: boolean | string) => (kurHata = v),
  kurV: (v: Rates | null) => (kurV = v),
});
