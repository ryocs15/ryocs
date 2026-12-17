import { $, OFFLINE, offlineHtml, api, notify, esc, dayStr, retryButton, toast } from './core';
import { showMenu } from './menu';
import { askForm } from './dialog';
import { DEFAULT_GOLD_UNIT, homeCurrency, defaultCodes } from './cardoptions';
import { setHtml } from './extras';
import { setting, S, save } from './state';
import { timeAgo } from './apps';
import { cardOpen } from './cards';
import { setters } from './test';
// Currency and gold: USD/EUR from the TCMB daily rate (renewed at 15:30 on working days; on weekends the last working day),
// gram gold is computed from the gold-api.com ounce price (ounce × dollar ÷ 31.1035). The last successful data is in localStorage.
// Rates: TCMB gives {s,a,e} objects per currency, ECB plain numbers (see parseTcmb / parseEcb)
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
export let rates: Rates | null = null,
  ratesError: boolean | string = false;
try {
  rates = JSON.parse(localStorage[STORAGE.rates] || 'null');
  if (!rates?.k) rates = null;
} catch {} // cache from before 1.1 (no k) is dropped
// TCMB: per currency, TL for one unit (JPY is quoted per 100): s selling, a buying, e banknote selling
// codes the central bank lacks (e.g. PLN) are cross-calculated from world rates per dollar: TL per X = TL per USD ÷ X per USD
// why any (this and the next functions): rate entries are {s,a,e} objects (TCMB) or numbers (ECB)
export const crossRates = (k: Record<string, any>, world: unknown, f: (r: number) => unknown) =>
  Object.entries((world && typeof world === 'object' ? world : {}) as Record<string, number>)
    .filter(([c, r]) => /^[A-Z]{3}$/.test(c) && r > 0 && !k[c] && c !== 'TRY')
    .map(([c, r]) => ((k[c] = f(r)), c));
export const parseTcmb = (xml: string, ounce: number, silver: number, world: unknown): Rates | null => {
  const d = new DOMParser().parseFromString(xml, 'text/xml'),
    k: Record<string, any> = {};
  for (const c of d.querySelectorAll('Currency[CurrencyCode]')) {
    const u = +c.querySelector('Unit')?.textContent! || 1,
      read = (t: string) => +c.querySelector(t)?.textContent! / u || 0;
    k[c.getAttribute('CurrencyCode')!] = {
      s: read('ForexSelling'),
      a: read('ForexBuying'),
      e: read('BanknoteSelling'),
    };
  }
  const u = k.USD,
    w = u?.s > 0 ? crossRates(k, world, (r: number) => ({ s: u.s / r, a: u.a / r, e: u.e / r })) : [];
  return u?.s > 0
    ? {
        t: Date.now(),
        tarih: d.documentElement.getAttribute('Tarih') || '',
        k,
        w,
        ons: ounce > 0 ? ounce : null,
        ag: silver > 0 ? silver : null,
      }
    : null;
};
// English: ECB reference rates per euro; dollar values are derived (USD per X = USD per EUR / X per EUR).
export const parseEcb = (xml: string, ounce: number, silver: number, world: unknown): Rates | null => {
  const d = new DOMParser().parseFromString(xml, 'text/xml'),
    k: Record<string, any> = { EUR: 1 };
  for (const c of d.querySelectorAll('Cube[currency]')) k[c.getAttribute('currency')!] = +c.getAttribute('rate')!;
  const w = k.USD > 0 ? crossRates(k, world, (r: number) => r * k.USD) : []; // X per EUR = X per USD × USD per EUR
  return k.USD > 0
    ? {
        t: Date.now(),
        tarih: d.querySelector('Cube[time]')?.getAttribute('time') || '',
        ecb: 1,
        k,
        w,
        ons: ounce > 0 ? ounce : null,
        ag: silver > 0 ? silver : null,
      }
    : null;
};
// TRY as home currency: TCMB (buying / selling / banknote). Any other: ECB + world rates, value of X in home B = (B per EUR) / (X per EUR).
export const homeIsTRY = () => homeCurrency() === 'TRY',
  ratesUsable = (v: Rates | null) => !!v && !v.ecb === homeIsTRY(); // cached rates of the other source wait for a new fetch
// codes typed in the card settings: three letters, no repeats, at most 10, not the home currency
export const rateCodes = () => {
  const b = homeCurrency(),
    l = [
      ...new Set(
        String(setting('currencies') ?? '')
          .toUpperCase()
          .split(/[^A-Z]+/)
          .filter((x) => x.length === 3 && x !== b),
      ),
    ].slice(0, 10);
  return l.length ? l : defaultCodes(b);
};
export async function loadRates(force?: boolean) {
  if (!S || !cardOpen('kur')) return;
  drawRates();
  if (!force && ratesUsable(rates) && Date.now() - rates!.t < 18e5) return; // 30 min
  // world rates are needed if a code (or the home currency) was not in the bank's own feed last time, or nothing was fetched yet
  const b = homeCurrency(),
    last = ratesUsable(rates) ? rates : null,
    cross = !last || [...rateCodes(), ...(homeIsTRY() ? [] : [b])].some((c) => !last.k[c] || last.w?.includes(c));
  const r = await api(
      (homeIsTRY() ? '/api/rates' : '/api/rates/ecb') +
        `?silver=${setting('silverRow') ? 1 : 0}&world=${cross ? 1 : 0}`,
    ),
    x = r.data || {},
    v =
      r.status !== 'ok'
        ? null
        : typeof x.tcmb === 'string'
          ? parseTcmb(x.tcmb, x.gold, x.silver, x.world)
          : typeof x.ecb === 'string'
            ? parseEcb(x.ecb, x.gold, x.silver, x.world)
            : null;
  ratesError = !v && (r.status === OFFLINE ? 'network' : true);
  if (v) {
    if (!!v.ecb !== !!rates?.ecb) rates = null;
    v.ons ||= rates?.ons || null;
    v.ag ||= rates?.ag || null; // if gold or silver could not be fetched, the old price stays
    v.dun = rates && rates.tarih !== v.tarih ? rates.k : rates?.dun || null; // rates of the previous published day, for the change arrow
    v.mDun =
      rates && dayStr(new Date(rates.t)) !== dayStr(new Date())
        ? { ons: rates.ons, ag: rates.ag, usd: usdRate(rates), b: homeCurrency() }
        : rates?.mDun || null; // gold / silver of an earlier day, in that day's home currency
    rates = v;
    try {
      localStorage[STORAGE.rates] = JSON.stringify(v);
    } catch {}
  }
  drawRates();
}
// Rate alert: S.settings.rateAlarms = {CODE:{when:'>'|'<', v:number, base:home currency}}; only alerts of the current home currency count; the direction follows the target vs. the current rate; removed after it fires.
export let rateOf: (c: string) => number = () => 0;
// gold (XAU) and silver (XAG) alerts keep their unit (gram / ounce): an alert set per gram does not count per ounce
export const METALS: Record<string, string> = { XAU: L('Gold'), XAG: L('Silver') },
  goldUnit = () => ((setting('goldUnit') || DEFAULT_GOLD_UNIT) === 'gram' ? 'gram' : 'ounce');
export const rateAlarms = () =>
  Object.fromEntries(
    Object.entries(setting('rateAlarms') || {}).filter(
      ([c, a]) =>
        (a?.when === '<' || a?.when === '>') &&
        typeof a.v === 'number' &&
        a.v > 0 &&
        a.base === homeCurrency() &&
        (!METALS[c] || a.unit === goldUnit()),
    ),
  );
// home currency per dollar in a set of rates (TCMB: TL per USD; ECB: home per EUR ÷ USD per EUR)
export const usdRate = (V: Rates | null) =>
  !V?.k ? 0 : !V.ecb ? V.k.USD?.s || 0 : V.k[homeCurrency()] > 0 && V.k.USD > 0 ? V.k[homeCurrency()] / V.k.USD : 0;
export const deleteRateAlarm = (c: string) => {
  const a = { ...setting('rateAlarms') };
  delete a[c];
  S.settings.rateAlarms = a;
  save();
};
// A typed number in any of the usual forms: "6.250,00", "6,250.00", "6 250", "43,5". The last sign is the decimal one, unless it repeats
// ("1.250.000") or it is this language's thousands sign in the right place ("6.250" in Turkish is 6250, "0.250" is not). NaN if it is no number.
export const readNumber = (text: string) => {
  const t = text.replace(/\s/g, ''),
    i = Math.max(t.lastIndexOf('.'), t.lastIndexOf(','));
  if (i < 0) return +t;
  const thousands = new Intl.NumberFormat(LOC).formatToParts(1234567).find((p) => p.type === 'group')?.value,
    whole = t.split(t[i]).length > 2 || (t[i] === thousands && /^[1-9]\d{0,2}.\d{3}$/.test(t)),
    [n, decimals] = whole ? [t, ''] : [t.slice(0, i), t.slice(i + 1)];
  return +((/^\d{1,3}([.,]\d{3})+$/.test(n) ? n.replace(/[.,]/g, '') : n) + '.' + decimals);
};
export async function editRateAlarm(c: string) {
  const alarms = rateAlarms(),
    current = rateOf(c);
  if (!current) return toast(L('This rate is not available right now, so no alert can be set'));
  const v = await askForm(
    `${METALS[c] ? METALS[c] + (goldUnit() === 'gram' ? L(' (gram)') : L(' (ounce)')) : c} ${L('alert')}`,
    [
      {
        label: (METALS[c] ? L('Target price') : L('Target rate')) + ` (${homeCurrency()})`,
        v: alarms[c]?.v.toLocaleString(LOC, { useGrouping: false, maximumFractionDigits: 10 }) ?? '',
        required: 1,
      },
    ],
    L('Set'),
    current
      ? L('Now: ') +
          current.toLocaleString(LOC) +
          L('. You get a notification when the rate reaches it (checked every 30 minutes while the card is open).')
      : '',
  );
  if (!v) return;
  const h = readNumber(v[0]);
  if (!(h > 0)) return toast(L('Enter a valid number'));
  if (h === current) return toast(L('The target must differ from the current rate'));
  S.settings.rateAlarms = {
    ...setting('rateAlarms'),
    [c]: { when: h >= current ? '>' : '<', v: h, base: homeCurrency(), ...(METALS[c] ? { unit: goldUnit() } : {}) },
  };
  save();
  drawRates();
  toast(L('Alert set'));
}
export function rateAlarmMenu(x: number, y: number, c: string) {
  const alarms = rateAlarms();
  showMenu(x, y, [
    [alarms[c] ? L('Change alert…') : L('Set alert…'), () => editRateAlarm(c)],
    alarms[c]
      ? [
          L('Remove alert'),
          () => {
            deleteRateAlarm(c);
            drawRates();
          },
          'danger',
        ]
      : 0,
  ]);
}
export function drawRates() {
  const B = homeCurrency(),
    V = ratesUsable(rates) ? rates : null;
  if (!V)
    return setHtml(
      '#rates',
      ratesError === 'network'
        ? offlineHtml()
        : ratesError
          ? L('<p class="m">Could not load the rates. The source may be down or may have changed.</p>') + retryButton()
          : L('<p class="m loading">Loading rates…</p>'),
    );
  const fromTcmb = !V.ecb,
    k = V.k;
  if (!fromTcmb && !(k[B] > 0)) {
    $('#ratesFoot').textContent = '';
    return setHtml('#rates', `<p class="m">${L('Home currency not found: ')}${esc(B)}</p>`);
  }
  const rateKind = fromTcmb ? setting('rateType') || '' : '',
    perGram = (setting('goldUnit') || DEFAULT_GOLD_UNIT) === 'gram',
    name = new Intl.DisplayNames([LOC], { type: 'currency' }),
    missing = [];
  // value of one unit of code c in the home currency; 0 if missing
  const valueOf = (k: Record<string, any> | null | undefined, c: string) =>
    !k?.[c]
      ? 0
      : fromTcmb
        ? rateKind === 'buying'
          ? k[c].a
          : rateKind === 'banknote'
            ? k[c].e
            : k[c].s
        : k[B] > 0
          ? k[B] / k[c]
          : 0;
  const money = (x: number) => {
    const f = x < 0.1 ? 6 : x < 10 ? 4 : 2;
    return x.toLocaleString(LOC, {
      style: 'currency',
      currency: B,
      minimumFractionDigits: f,
      maximumFractionDigits: f,
    });
  };
  const diff = (c: string, v: number) => {
    const o = valueOf(V.dun, c);
    if (setting('rateChange') === false || !o || !v) return '';
    const p = ((v - o) / o) * 100;
    return ` <small class="rateDiff" title="${L('since the previous day')}">${p > 0 ? '▲' : p < 0 ? '▼' : '='} ${Math.abs(p).toLocaleString(LOC, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%</small>`;
  };
  const alarms = rateAlarms();
  const row = (name: string, sub: string, v: unknown, f = '', s = '', c = '') =>
    `<div class="rateRow${s}"${c && (v !== '—' || alarms[c]) ? ` data-c="${c}" tabindex="0" role="button" aria-label="${esc(name)}: ${L('set an alert')}"` : ''}><span>${name} <small>${sub}</small></span><b>${c && alarms[c] ? `<span class="rateAlert" title="${esc(L('Alert: ') + alarms[c].when + ' ' + money(alarms[c].v))}">🔔</span> ` : ''}${v}${f}</b></div>`;
  let h = '',
    cross = 0;
  for (const c of rateCodes()) {
    const v = valueOf(k, c);
    if (!k[c]) {
      missing.push(c);
      continue;
    }
    const crossed = V.w?.includes(c);
    if (crossed) cross = 1;
    h += row(esc(name.of(c)), c + ' → ' + B + (crossed ? L(' · cross') : ''), v ? money(v) : '—', diff(c, v), '', c);
  }
  const usd = usdRate(V),
    metal = (o: number | null | undefined, u = usd) => (o! > 0 && u > 0 ? (o! * u) / (perGram ? 31.1035 : 1) : 0); // usd: home currency per dollar
  // gold / silver change since an earlier day: in the home currency, so the dollar's move is in it too
  const metalDiff = (o: number | null, prevOunce: number | null | undefined) => {
    const v = metal(o),
      e = V.mDun?.b === B ? metal(prevOunce, V.mDun.usd) : 0; // another home currency since then: no comparison
    if (setting('rateChange') === false || !v || !e) return '';
    const p = ((v - e) / e) * 100;
    return ` <small class="rateDiff" title="${L('since the previous day')}">${p > 0 ? '▲' : p < 0 ? '▼' : '='} ${Math.abs(p).toLocaleString(LOC, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%</small>`;
  };
  const metalRow = (o: number | null, prevOunce: number | null | undefined, a: string, c: string) =>
    row(
      a,
      perGram ? L('gram · calculated') : L('ounce'),
      metal(o) ? money(metal(o)) : '—',
      metalDiff(o, prevOunce),
      ' rateMetal',
      c,
    );
  h += metalRow(V.ons, V.mDun?.ons, METALS.XAU, 'XAU');
  if (setting('silverRow')) h += metalRow(V.ag, V.mDun?.ag, METALS.XAG, 'XAG');
  rateOf = (c: string) => (c === 'XAU' ? metal(V.ons) : c === 'XAG' ? metal(V.ag) : valueOf(k, c));
  setHtml('#rates', h);
  drawConverter();
  // alerts only on rates fetched in the last hour: rates cached from days ago must not fire (and remove) an alert at startup
  if (Date.now() - V.t < 36e5)
    for (const [c, a] of Object.entries(alarms)) {
      const v = rateOf(c);
      if (v && (a.when === '>' ? v >= a.v : v <= a.v)) {
        notify(
          METALS[c] ? L('Price alert') : L('Rate alert'),
          `${METALS[c] || c} → ${B}: ${money(v)} (${a.when} ${money(a.v)})`,
        );
        deleteRateAlarm(c);
        return drawRates();
      }
    }
  const missingText =
      (cross ? L(' · cross rates by ExchangeRate-API') : '') +
      (missing.length ? L(' · not found: ') + missing.join(', ') : ''),
    notRefreshed = ratesError ? L(' · could not refresh') : '';
  $('#ratesFoot').textContent =
    (fromTcmb
      ? `TCMB ${V.tarih} ` +
        (rateKind === 'buying'
          ? L('buying rate')
          : rateKind === 'banknote'
            ? L('banknote selling rate')
            : L('selling rate'))
      : `ECB ${V.tarih} ` + L('reference rate')) + ` · ${Lf('updated {0}', timeAgo(V.t))}${missingText}${notRefreshed}`;
}
// Converter (opened with ⇄ in the title, remembered): an amount in one of the shown currencies ⇄ the home currency (the card's rates)
export let convertDirection = 0; // 0: currency → home, 1: home → currency
export function drawConverter() {
  const el = $('#rateConvert'),
    B = homeCurrency(),
    codes = rateCodes().filter((c) => rateOf(c) > 0);
  const open = setting('converterOpen') === true,
    b = $('#rateConvertBtn');
  b.setAttribute('aria-pressed', open);
  b.title = b.ariaLabel = open ? L('Close the converter') : L('Converter');
  el.hidden = !open || !codes.length;
  if (el.hidden) return;
  const signature = B + codes.join() + convertDirection;
  if (el.dataset.i !== signature) {
    // rebuilt only when the codes or the direction change: typing keeps its focus
    const n = el.querySelector('input')?.value || '100',
      selected = el.querySelector('select')?.value,
      focused = document.activeElement?.closest?.('#rateConvert [data-swap]');
    el.dataset.i = signature;
    const s = `<select class="in" aria-label="${L('Currency')}">${codes.map((c) => `<option${c === selected ? ' selected' : ''}>${c}</option>`).join('')}</select>`,
      b = `<span>${B}</span>`;
    el.innerHTML = `<input class="in" inputmode="decimal" value="${esc(n)}" aria-label="${L('Amount')}">${convertDirection ? b : s}<button class="mb" data-swap title="${L('Swap direction')}" aria-label="${L('Swap direction')}">⇄</button><b></b>${convertDirection ? s : b}`;
    if (focused) el.querySelector<HTMLElement>('[data-swap]')!.focus();
  }
  const c = el.querySelector('select')!.value,
    n = readNumber(el.querySelector('input')!.value),
    r = rateOf(c),
    x = convertDirection ? n / r : n * r;
  el.querySelector('b')!.textContent =
    '= ' + (n >= 0 && r > 0 ? x.toLocaleString(LOC, { maximumFractionDigits: x && Math.abs(x) < 1 ? 4 : 2 }) : '—');
}
// wiring, run once by main.ts at startup
export function initCurrency() {
  $('#rates').onclick = (e) => {
    const r = (e.target as Element).closest<HTMLElement>('[data-c]');
    if (r) {
      const b = r.getBoundingClientRect();
      rateAlarmMenu(b.left + 20, b.bottom, r.dataset.c!);
    }
  };
  $('#rates').onkeydown = (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && (e.target as HTMLElement).dataset.c) {
      e.preventDefault();
      (e.target as HTMLElement).click();
    }
  };
  $('#rateConvert').oninput = $('#rateConvert').onchange = () => drawConverter();
  $('#rateConvertBtn').onclick = () => {
    if (!S) return;
    S.settings.converterOpen = setting('converterOpen') !== true;
    save();
    drawConverter();
    if (S.settings.converterOpen) $('#rateConvert input')?.focus();
  };
  $('#rateConvert').onclick = (e) => {
    if ((e.target as Element).closest<HTMLElement>('[data-swap]')) {
      convertDirection ^= 1;
      drawConverter();
    }
  };
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  ratesError: (v: boolean | string) => (ratesError = v),
  rates: (v: Rates | null) => (rates = v),
});
