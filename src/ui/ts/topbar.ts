import { $, is12h, api, esc, dayStr, saveCache, formatTime, time24, formatTimeStr } from './core';
import { sayimSirali, sayimYazi } from './clock';
import { SECOND_CLOCKS, holidayId } from './cardoptions';
import { drawCalendarExtra, topPlace } from './extras';
import {
  aralikYazi,
  etkAd,
  etkinlikAc,
  evGun,
  evGunde,
  gizliT,
  gunleri,
  setTakvimDenendi,
  takvimUyarildi,
  zaman,
} from './calendar';
import { WMO } from './weather';
import { setting, S } from './state';
import { eventKind } from './eventstyles';
import { setters } from './test';
import type { CalEvent, Countdown, DateN } from './types';

// Top panel and clock card: events of the next 6 months (independent of the month shown)
export let ileri: CalEvent[] = [],
  ileriT = 0,
  sonGuncel = 0,
  ustSon = '';
export const setIleri = (v: CalEvent[]) => {
    ileri = v;
  },
  setSonGuncel = (v: number) => {
    sonGuncel = v;
  },
  setUstSon = (v: string) => {
    ustSon = v;
  }; // other modules assign through these (an imported binding is read-only)
export let sayimTk: Countdown[] = []; // the calendar's special days for the countdown list (filled by ustCiz)
export async function ileriAl(zorla?: boolean) {
  if (!zorla && Date.now() - ileriT < 6e5) return;
  const b = new Date();
  b.setHours(0, 0, 0, 0);
  const s = new Date(b);
  s.setDate(s.getDate() + 183);
  const r = await api('/api/calendar', { min: b.toISOString(), max: s.toISOString(), holidays: holidayId() });
  setTakvimDenendi(true);
  if (r.status !== 'ok') {
    if (r.status === 'no_credentials' || r.status === 'not_connected') {
      ileri = [];
      ileriT = 0;
    }
    return;
  }
  ileriT = Date.now();
  ileri = r.data.items || [];
  saveCache();
  drawCalendarExtra();
}
export const dilimSaat = (tz: string, d: Date, mak?: boolean | number) =>
  d.toLocaleTimeString(mak ? 'en-GB' : LOC, {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: mak || !is12h() ? 'h23' : 'h12',
  }); // mak: 24 h for comparing
export const kalanYazi = (dk: number) =>
  dk < 60
    ? dk + L(' min from now')
    : dk < 180
      ? Math.floor(dk / 60) + L(' h ') + (dk % 60 ? (dk % 60) + L(' min ') : '') + L('from now')
      : null;
export function ustCiz() {
  const n = new Date() as DateN,
    bugun = dayStr(n),
    yarin = dayStr(new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1)),
    gizli = gizliT();
  const ev = ileri.filter((e) => e.start && !gizli.includes(e._t)).sort((a, b) => zaman(a) - zaman(b));
  // next: a timed event starting within 24 hours; otherwise tomorrow's special day
  const s = ev.find((e) => e.start.dateTime && zaman(e) > n && zaman(e) - n < 864e5);
  let cip = null,
    cipE = null;
  if (s) {
    const dk = Math.ceil((zaman(s) - n) / 6e4);
    cip =
      etkAd(s) +
      ' · ' +
      (kalanYazi(dk) || (evGun(s) === bugun ? formatTime(zaman(s)) : L('tomorrow ') + formatTime(zaman(s))));
    cipE = s;
  } else {
    const y = ev.find((e) => eventKind(e) && evGun(e) === yarin);
    if (y) {
      cip = L('Tomorrow: ') + etkAd(y);
      cipE = y;
    }
  }
  // summary of the day: today's timed events and special days, tasks due today, current weather
  const hy = topPlace(),
    bugunE = ev.filter((e) => evGunde(e, bugun) && (e.start.dateTime || eventKind(e))),
    gb = S ? S.todos.filter((t) => !t.d && t.due && t.due.slice(0, 10) <= bugun).length : 0;
  const oz = [
    bugunE.length ? bugunE.length + (bugunE.length > 1 ? Ln(' events', bugunE.length, ' event') : L(' event')) : '',
    gb ? gb + (gb > 1 ? Ln(' tasks', gb, ' task') : L(' task')) : '',
    hy.w
      ? (hy.ad && hy.ad + ' ') +
        Math.round(hy.w.current.temperature_2m) +
        '° ' +
        (WMO[hy.w.current.weather_code] || '').toLocaleLowerCase(LOC)
      : '',
  ]
    .filter(Boolean)
    .join(' · ');
  // countdown: the nearest ⭐ important date (otherwise another special day); for an ongoing period, which day it is
  const g =
    ev.find((e) => eventKind(e) === 'onemli' && gunleri(e).at(-1)! >= bugun) ||
    ev.find((e) => eventKind(e) && evGun(e) > bugun);
  let gs = '',
    gsB = g ? etkAd(g) + ' · ' + aralikYazi(g) : '';
  sayimTk = ev
    .filter((e) => eventKind(e) && gunleri(e).at(-1)! >= bugun)
    .slice(0, 6)
    .map((e) => ({ ad: etkAd(e), t: gunleri(e)[0] }));
  if (g) {
    const gl = gunleri(g),
      i = gl.indexOf(bugun),
      fark = Math.round(((new Date(gl[0] + 'T00:00') as DateN) - (new Date(bugun + 'T00:00') as DateN)) / 864e5);
    gs =
      (i >= 0
        ? gl.length > 1
          ? `<b>${i + 1}${L(' · day ')}${gl.length}</b>`
          : L('<b>Today</b>')
        : fark === 1
          ? L('<b>Tomorrow</b>')
          : `<b>${fark}${Ln(' days</b>', fark, ' day</b>')}`) +
      ' · ' +
      esc(etkAd(g));
  }
  // a local countdown is shown if it is nearer than the calendar one (an ongoing calendar period comes first)
  const yl = sayimSirali().find((x) => x.t >= bugun);
  if (yl && (!g || yl.t < (gunleri(g)[0] > bugun ? gunleri(g)[0] : bugun))) {
    gs = `<b>${sayimYazi(yl.t, bugun)}</b> · ${esc(yl.ad)}`;
    gsB =
      yl.ad +
      ' · ' +
      new Date(yl.t + 'T00:00').toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' });
  }
  // second clock in our own zone is hidden; in Turkish it shows Turkey instead (for those living abroad)
  let tz = setting('saat2') ?? '',
    ad = SECOND_CLOCKS[tz];
  if (tz && dilimSaat(tz, n, 1) === time24(n)) {
    tz = LANG === 'tr' && tz !== 'Europe/Istanbul' ? 'Europe/Istanbul' : '';
    ad = L('Turkey');
  }
  const d = hy.w?.daily,
    yt = hy.ad ? ' · ' + esc(hy.ad) : '',
    gunes = d?.sunrise?.[0]
      ? `<span title="${L('Sunrise')}${yt}"><svg viewBox="0 0 24 24"><path d="M3 19h18M6.5 19a5.5 5.5 0 0 1 11 0M12 3.5v6M9 6.5l3-3 3 3"/></svg>${formatTimeStr(d.sunrise[0].slice(11, 16))}</span><span title="${L('Sunset')}${yt}"><svg viewBox="0 0 24 24"><path d="M3 19h18M6.5 19a5.5 5.5 0 0 1 11 0M12 3.5v6M9 6.5l3 3 3-3"/></svg>${formatTimeStr(d.sunset![0].slice(11, 16))}</span>`
      : '';
  const cevrim = !navigator.onLine || takvimUyarildi || !!document.querySelector('#hava .ag,#olay .ag');
  if (sonGuncel) {
    const dk = Math.floor((Date.now() - sonGuncel) / 6e4);
    $('#yenile').title =
      (cevrim ? L('Offline: showing the last known data. ') : '') +
      L('Last updated: ') +
      (dk < 1 ? L('just now') : Lf('{0} min ago', dk)) +
      L(' · Refresh (F5)');
  }
  const yeni = JSON.stringify([cip, oz, gs, tz && ad + ' ' + dilimSaat(tz, n), gunes, cevrim]);
  if (yeni === ustSon) return;
  ustSon = yeni;
  const c = $('#siradaki');
  c.hidden = !cip;
  c.textContent = cip || '';
  c.title = cip ? cip + L(' · click for details') : '';
  c.onclick = () => cipE && etkinlikAc(cipE);
  $('#gunOzet').textContent = oz;
  $('#geriSay').innerHTML = gs;
  $('#geriSay').tabIndex = gs ? 0 : -1;
  $('#geriSay').title = gsB && gsB + L(' · click for all countdowns');
  $('#saat2').hidden = !tz;
  $('#saat2').textContent = tz ? ad + ' ' + dilimSaat(tz, n) : '';
  $('#gunes').innerHTML = gunes;
  $('#yenile').classList.toggle('cevrim', cevrim);
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  ileri: (v: CalEvent[]) => (ileri = v),
  ustSon: (v: string) => (ustSon = v),
});
