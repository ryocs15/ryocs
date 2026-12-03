import {
  $,
  ICONS,
  K,
  is12h,
  SVG,
  ampm,
  api,
  esc,
  dayStr,
  pad2,
  formatTime,
  time24,
  formatTimeStr,
  toast,
} from './core';
import { showMenu } from './menu';
import { pencere, sor } from './dialog';
import { isHidden } from './visibility';
import { CARD_NAMES, CLOCK_MODELS } from './cardoptions';
import { sayimTk, setUstSon, ustCiz } from './topbar';
import { drawClockExtra, drawCalendarExtra } from './extras';
import { takvim } from './calendar';
import { weatherData } from './weather';
import { setting, S, save } from './state';
import { drawTasks } from './tasks';
import { noteInfo } from './notes';
import { themeTransition, targetTheme } from './theme';
import { setCardOpen, cardSettings } from './cards';
import {
  stopwatch,
  timer,
  startStopwatch,
  stopStopwatch,
  drawFocus,
  drawFocusStats,
  startTimer,
  drawFreeTimer,
  setTimer,
  saveTimer,
} from './focus';
import { drawProgress } from './spotify';
import { drawNews } from './news';
import { changeCardSize } from './layout';
import { setters } from './test';
import type { Alarm, Countdown, MenuEntry, MenuItem } from './types';

// Saat
export let ilkTik = true,
  sonGun: string | undefined,
  sonDk = -1;
export const setSonDk = (v: number) => {
  sonDk = v;
}; // other modules assign through these (an imported binding is read-only)
export function tick() {
  const d = new Date(),
    sn = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
  if (dayStr(d) !== sonGun) {
    sonGun = dayStr(d);
    if (S) {
      drawTasks();
      drawFocusStats();
    }
    takvim();
  } // midnight: refresh everything tied to "today"
  drawFocus();
  drawFreeTimer();
  alarmBak(d); // these also finish rounds, timers and alarms (in the tray too)
  if (isHidden()) return;
  // angles always increase during the day: the hand does not wind back at 59→0 (first draw and midnight without animation)
  $('.dial')!.classList.toggle('canli', !ilkTik && sn > 0);
  ilkTik = false;
  $('#hh').style.transform = `rotate(${sn / 120}deg)`;
  $('#mh').style.transform = `rotate(${sn / 10}deg)`;
  $('#sh').style.transform = `rotate(${sn * 6}deg)`;
  // text is written only when it changes: rewriting the same text every second still costs a style and layout pass
  metinYaz('#gun', d.toLocaleDateString(LOC, { weekday: 'long' }));
  metinYaz('#tarih', d.toLocaleDateString(LOC, { day: '2-digit', month: '2-digit' })); // 21.11 / 21/11 / 11/21: the locale's order
  metinYaz('#saat', formatTime(d));
  if ($('.dial')!.dataset.m === 'dijital')
    $('#dijital').innerHTML =
      (is12h() ? (d.getHours() % 12 || 12) + ':' + pad2(d.getMinutes()) : time24(d)) +
      '<small>' +
      pad2(d.getSeconds()) +
      (is12h() ? ' ' + ampm(d.getHours()) : '') +
      '</small>';
  metinYaz('#selam', greetName(greeting(d, weatherData?.daily), setting('ad')));
  drawProgress();
  ustCiz();
  // a new minute, not second 0: the 1 s timer drifts and is slowed down behind other windows, so second 0 is often skipped
  const yeniDk = Math.floor((d as unknown as number) / 6e4) !== sonDk;
  sonDk = Math.floor((d as unknown as number) / 6e4);
  if (yeniDk || !$('#saatEk')._h) {
    drawClockExtra();
    drawCalendarExtra();
    alarmBilgi();
    if (S) {
      noteInfo();
      drawNews();
    }
  } // once a minute: card extras, news times
  if (yeniDk && S?.tema === 'gunes' && targetTheme() !== K.dataset.palet) themeTransition(); // theme switch at sunrise/sunset (applied on showing too, through tick)
}
export const metinYaz = (sec: string, t: string) => {
  const e = $(sec);
  if (e && e.textContent !== t) e.textContent = t;
};
// Alarms: S.alarmlar = [{s:'HH:MM', ad, tekrar (every day), acik}]. Checked once per minute from tick, also in the tray;
// a one-time alarm turns itself off after it rings. Comes through do-not-disturb (the user set it, like the free timer).
export const alarmGecerli = (x: Partial<Alarm> | null | undefined) =>
  x && typeof x.ad === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x.s as string);
export const alarmlar = () => (Array.isArray(S?.alarmlar) ? S.alarmlar : []).filter(alarmGecerli);
// Every minute since the last check is looked at: after the PC slept through 07:30, the alarm rings on waking, marked as missed.
// A gap over 3 hours (a night off) rings nothing late. The clock moving back (time change) rings nothing twice.
export let alarmSon = 0;
export function alarmBak(d: Date) {
  if (!S) return;
  const su = Math.floor(+d / 6e4) * 6e4;
  if (su <= alarmSon) return;
  const once = alarmSon;
  alarmSon = su;
  if (!once) return; // the minute RYOCS starts in does not ring (an alarm for "now" would ring at every start)
  let degisti = false;
  for (let t = su - once > 3 * 36e5 ? su : once + 6e4; t <= su; t += 6e4) {
    const hm = time24(new Date(t)),
      gec = t < su;
    for (const a of alarmlar())
      if (a.acik !== false && a.s === hm) {
        const ad = a.ad || L('Alarm');
        api('/api/notify', {
          title: L('Alarm') + ' · ' + formatTimeStr(hm),
          text: ad + (gec ? L(' (missed: the PC was asleep)') : ''),
        });
        toast('⏰ ' + ad);
        if (!a.tekrar) {
          a.acik = false;
          degisti = true;
        }
      }
  }
  if (degisti) {
    save();
    alarmBilgi();
  }
}
// next active alarm under the time, e.g. "⏰ 07:30"
export function alarmBilgi() {
  const n = time24(new Date()),
    l = alarmlar()
      .filter((a) => a.acik !== false)
      .map((a) => a.s)
      .sort(),
    s = l.find((x) => x > n) || l[0],
    e = $('#sAlarm');
  e.hidden = !s;
  e.textContent = s ? '⏰ ' + formatTimeStr(s) : '';
  e.title = L('Next alarm · click: alarms');
  e.ariaLabel = s ? L('Next alarm ') + formatTimeStr(s) : L('Alarms');
}
export function alarmPencere() {
  const l = alarmlar().sort((a, b) => (a.s < b.s ? -1 : 1));
  const sat = (a: Alarm) => {
    const i = S.alarmlar!.indexOf(a);
    return `<div class="ar"><span>${formatTimeStr(a.s)} · ${esc(a.ad || L('Alarm'))}<small>${a.tekrar ? L('every day') : L('once')}</small></span><div class="grp"><button class="sw" role="switch" data-aa="${i}" aria-checked="${a.acik !== false}" aria-label="${formatTimeStr(a.s)} ${esc(a.ad || L('Alarm'))}"></button><button class="btn k" data-ad="${i}">${L('Edit')}</button><button class="btn k tehb" data-as="${i}">${L('Delete')}</button></div></div>`;
  };
  const d = pencere(
    `<div class="ic"><div class="dh"><h1>${L('Alarms')}</h1><button class="rb" data-kapat aria-label="${L('Close')}" title="${L('Close (Esc)')}">${SVG(ICONS.kapat)}</button></div>` +
      (l.map(sat).join('') ||
        `<p class="m">${L('No alarms yet. They ring while RYOCS is running (in the tray too).')}</p>`) +
      `<div class="db"><button class="btn ana" data-ae>${SVG(ICONS.arti)}${L('Add alarm')}</button></div></div>`,
  );
  d.onclick = async (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-aa],[data-ad],[data-as],[data-ae]');
    if (!b) return;
    if (b.dataset.aa !== undefined) {
      const a = S.alarmlar![+b.dataset.aa];
      a.acik = a.acik === false;
      save();
      alarmBilgi();
      return alarmPencere();
    }
    if (b.dataset.as !== undefined) {
      const [x] = S.alarmlar!.splice(+b.dataset.as, 1);
      save();
      alarmBilgi();
      alarmPencere();
      return toast(L('Alarm deleted'), L('Undo'), () => {
        S.alarmlar!.push(x);
        save();
        alarmBilgi();
      });
    }
    const x = b.dataset.ad !== undefined ? S.alarmlar![+b.dataset.ad] : null;
    const v = await sor(x ? L('Edit alarm') : L('Add alarm'), [
      { ad: L('Time'), tip: 'time', v: x?.s || '', zorunlu: 1 },
      { ad: L('Name'), v: x?.ad || '', ipucu: L('e.g. Wake up') },
      {
        ad: L('Repeat'),
        secenek: { '': L('Once'), her: L('Every day') },
        v: x?.tekrar ? 'her' : '',
      },
    ]);
    if (v && alarmGecerli({ ad: '', s: v[0] })) {
      const y = { s: v[0], ad: String(v[1] || '').slice(0, 60), tekrar: v[2] === 'her', acik: true };
      if (!Array.isArray(S.alarmlar)) S.alarmlar = [];
      x ? Object.assign(x, y) : S.alarmlar!.push(y);
      save();
      alarmBilgi();
    }
    alarmPencere();
  };
}
// Clock styles: dial marks are drawn by setting; chosen by right-clicking the clock card
export const ROMEN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
export const SAAT_W7 = new Set(['krom', 'gece', 'ahsap', 'cicek', 'istasyon', 'cam', 'gumus']);
// Win7-style dial bodies; gradient ids are prefixed per model so redraws never clash
export function saatW7(m: string) {
  const P = (dk: number, r: number) => [50 + r * Math.sin((dk * Math.PI) / 30), 50 - r * Math.cos((dk * Math.PI) / 30)],
    g = (n: number) => `saatG-${m}-${n}`;
  const ln = (dk: number, r1: number, r2: number, w: number, c: string) => {
    const [a, b] = P(dk, r1),
      [x, y] = P(dk, r2);
    return `<line x1="${a}" y1="${b}" x2="${x}" y2="${y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  };
  const T = (i: number, t: string | number, r: number, c: string, fs: number, ff: string) => {
    const [x, y] = P(i * 5, r);
    return `<text x="${x}" y="${y}" fill="${c}" font-size="${fs}" font-family="${ff}" text-anchor="middle" dominant-baseline="central">${t}</text>`;
  };
  const on2 = [...Array(12).keys()],
    alt = [...Array(60).keys()];
  return {
    krom:
      `<defs><linearGradient id="${g(1)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f4f4"/><stop offset=".5" stop-color="#9a9a9a"/><stop offset="1" stop-color="#e2e2e2"/></linearGradient></defs><circle cx="50" cy="50" r="48" fill="url(#${g(1)})"/><circle cx="50" cy="50" r="42" fill="#fff" stroke="#777" stroke-width=".6"/>` +
      alt.map((i) => ln(i, i % 5 ? 39 : 36, 40.5, i % 5 ? 0.4 : 1.4, '#333')).join('') +
      on2.map((i) => T(i, i || 12, 30, '#222', 7, 'Segoe UI')).join(''),
    gece:
      `<circle cx="50" cy="50" r="48" fill="#2b2b2b"/><circle cx="50" cy="50" r="44" fill="#0d0d0d"/>` +
      on2.map((i) => T(i, i || 12, 35, '#eee', 8, 'Segoe UI')).join('') +
      alt
        .filter((i) => i % 5)
        .map((i) => ln(i, 41, 42.5, 0.5, '#777'))
        .join(''),
    ahsap:
      `<defs><radialGradient id="${g(1)}"><stop offset=".7" stop-color="#7a4a26"/><stop offset="1" stop-color="#4a2a12"/></radialGradient></defs><circle cx="50" cy="50" r="48" fill="url(#${g(1)})"/><circle cx="50" cy="50" r="38" fill="#f3e6c8" stroke="#c9a15a" stroke-width="1.5"/>` +
      on2.map((i) => T(i, ROMEN[i], 30, '#5a3a1a', 6, 'Georgia')).join(''),
    cicek:
      `<circle cx="50" cy="50" r="48" fill="#fff6ea" stroke="#e7c9a0" stroke-width="1.5"/>` +
      [...Array(14).keys()]
        .map(
          (i) =>
            `<ellipse cx="50" cy="31" rx="5" ry="13" fill="#fff" stroke="#f1d8b5" stroke-width=".6" transform="rotate(${(i * 360) / 14} 50 50)"/>`,
        )
        .join('') +
      `<circle cx="50" cy="50" r="7" fill="#f6c343"/>` +
      on2.map((i) => T(i, i || 12, 41.5, '#9a6a3a', 6.5, 'Segoe UI')).join(''),
    istasyon:
      `<circle cx="50" cy="50" r="48" fill="#1c1c1c"/><circle cx="50" cy="50" r="44" fill="#fafafa"/>` +
      alt.map((i) => ln(i, i % 5 ? 40 : 36, 42, i % 5 ? 0.6 : 2.2, '#000')).join('') +
      on2.map((i) => T(i, i || 12, 28, '#000', 9, 'Arial Black')).join(''),
    cam:
      `<circle cx="50" cy="50" r="47" fill="#b9dcf7" stroke="#fff" stroke-width="2"/><circle cx="50" cy="50" r="44" fill="none" stroke="#6fa9d8" stroke-width=".8"/>` +
      on2.map((i) => ln(i * 5, 36, 41, i % 3 ? 1 : 2.2, '#1f4e75')).join('') +
      `<path d="M8 50 A42 42 0 0 1 92 50 Q50 34 8 50Z" fill="#fff" opacity=".45"/>`,
    gumus:
      `<defs><linearGradient id="${g(1)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdfdfd"/><stop offset=".45" stop-color="#b9bec2"/><stop offset=".55" stop-color="#9aa0a5"/><stop offset="1" stop-color="#e9ecee"/></linearGradient><radialGradient id="${g(2)}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#e8ecef"/><stop offset="1" stop-color="#cfd5da"/></radialGradient></defs><circle cx="50" cy="50" r="48" fill="url(#${g(1)})"/><circle cx="50" cy="50" r="43" fill="url(#${g(2)})" stroke="#8f979d" stroke-width=".5"/>` +
      alt
        .filter((i) => i % 5)
        .map((i) => {
          const [x, y] = P(i, 40);
          return `<circle cx="${x}" cy="${y}" r=".55" fill="#7c8a93"/>`;
        })
        .join('') +
      on2.map((i) => ln(i * 5, 33, 40, 1.6, '#3f5664')).join('') +
      `<path d="M12 44 A39 39 0 0 1 88 30 L 20 68 Z" fill="#fff" opacity=".35"/>`,
  }[m] as string;
}
export function saatYuz() {
  const m = CLOCK_MODELS[setting('saatModel') as string] ? (setting('saatModel') as string) : 'sade',
    nok = (dk: number, r: number) =>
      [50 + r * Math.sin((dk * Math.PI) / 30), 50 - r * Math.cos((dk * Math.PI) / 30)].map((v) => v.toFixed(2)); // dk: 0-59
  const yazi = (i: number, t: string | number, r = 37) => {
    const [x, y] = nok(i * 5, r);
    return `<text x="${x}" y="${y}">${t}</text>`;
  };
  const cizgi = (i: number, r1: number, r2: number, k: number) => {
    const [a, b] = nok(i, r1),
      [c, d] = nok(i, r2);
    return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke-width="${k}"/>`;
  };
  const on2 = [...Array(12).keys()],
    dort = [0, 3, 6, 9];
  let h = '';
  if (m === 'sade') h = '<path d="M50 9v5M50 86v5M9 50h5M86 50h5" stroke-width="1"/>';
  else if (m === 'cizgi') for (let i = 0; i < 60; i++) h += i % 5 ? cizgi(i, 42, 44.5, 0.5) : cizgi(i, 38, 44.5, 1.6);
  else if (m === 'nokta')
    h = on2
      .map((i) => {
        const [x, y] = nok(i * 5, 41);
        return `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1 : 2}"/>`;
      })
      .join('');
  else if (m === 'rakam') h = on2.map((i) => yazi(i, i || 12)).join('');
  else if (m === 'klasik') {
    for (let i = 0; i < 60; i++) h += cizgi(i, i % 5 ? 43 : 41, 45, i % 5 ? 0.4 : 1.2);
    h += on2.map((i) => yazi(i, i || 12, 34)).join('');
  } else if (m === 'dort') h = on2.map((i) => (dort.includes(i) ? yazi(i, i || 12) : cizgi(i * 5, 40, 43, 1))).join('');
  else if (m === 'romen') h = on2.map((i) => yazi(i, ROMEN[i])).join('');
  else if (m === 'romenDort')
    h = on2
      .map((i) =>
        dort.includes(i) ? yazi(i, ROMEN[i]) : `<circle cx="${nok(i * 5, 39)[0]}" cy="${nok(i * 5, 39)[1]}" r=".9"/>`,
      )
      .join('');
  const w7 = SAAT_W7.has(m),
    y = $('#yuz');
  y.innerHTML = w7 ? saatW7(m) : h;
  y.setAttribute('class', w7 ? '' : 'tk' + (m.startsWith('romen') ? ' romen' : ''));
  const d = $('.dial')!;
  d.dataset.m = m;
  d.classList.toggle('w7', w7);
  d.classList.toggle('saniyesiz', setting('saniye') === false);
}
// Shared "Card" section: settings, resize, close (empty-space menu inline, item menus as a submenu)
export const kartMenuOgeleri = (k: string): MenuEntry[] => [
  [CARD_NAMES[k] + L(' settings…'), () => cardSettings(k)],
  [L('Enlarge card'), () => changeCardSize(k, 1.25)],
  [L('Shrink card'), () => changeCardSize(k, 0.8)],
  setting('kartBoy')?.[k] || setting('kartMin')?.[k] ? [L('Reset size'), () => changeCardSize(k, 0)] : 0,
  [L('Close card'), () => setCardOpen(k, false)],
];
export const kartAltMenu = (k: string): MenuItem => [L('Card'), kartMenuOgeleri(k)];
// A titled group of items: 2+ get a header, a lone item only a separator, none nothing (falsy entries are dropped)
export const grup = (b: string, ...o: (MenuEntry | false | undefined | null)[]): MenuEntry[] => {
  o = o.filter(Boolean);
  return o.length > 1 ? [null, b, ...(o as MenuEntry[])] : o.length ? [null, ...(o as MenuEntry[])] : [];
};
export function saatMenu(x: number, y: number) {
  const m = CLOCK_MODELS[setting('saatModel') as string] ? (setting('saatModel') as string) : 'sade',
    sec = (k: string, v: string | boolean) => () => {
      (S.ayar as Record<string, unknown>)[k] = v;
      saatYuz();
      tick();
      save();
    },
    mod = ([k, ad]: [string, string]): MenuItem => [ad, sec('saatModel', k), k === m ? 'sec' : ''],
    ml = Object.entries(CLOCK_MODELS);
  showMenu(x, y, [
    L('View'),
    [
      L('Style'),
      [
        L('Plain styles'),
        ...ml.filter((e) => !SAAT_W7.has(e[0])).map(mod),
        L('Win7 dials'),
        ...ml.filter((e) => SAAT_W7.has(e[0])).map(mod),
      ],
    ],
    [
      setting('saniye') === false ? L('Show second hand') : L('Hide second hand'),
      sec('saniye', setting('saniye') === false),
    ],
    L('Tools'),
    [L('Alarms…'), alarmPencere],
    [L('Countdowns…'), sayimPencere],
    timer
      ? [
          L('Cancel timer'),
          () => {
            setTimer(null);
            saveTimer();
            drawFreeTimer();
          },
        ]
      : [L('Start a timer…'), startTimer],
    stopwatch ? [L('Stop the stopwatch'), stopStopwatch] : [L('Start the stopwatch'), startStopwatch],
    L('Card'),
    ...kartMenuOgeleri('saat'),
  ]);
}
// Countdown list: local dates in data.json (S.sayimlar); special days from the calendar appear next to them read-only.
export const sayimGecerli = (x: Partial<Countdown> | null | undefined) =>
  x && typeof x.ad === 'string' && /^\d{4}-\d\d-\d\d$/.test(x.t as string);
export const sayimSirali = () =>
  (Array.isArray(S?.sayimlar) ? S.sayimlar : [])
    .filter(sayimGecerli)
    .sort((a, b) => (a.t < b.t ? -1 : a.t > b.t ? 1 : 0));
export const sayimYazi = (t: string, bugun: string) => {
  const f = Math.round(
    ((new Date(t + 'T00:00') as unknown as number) - (new Date(bugun + 'T00:00') as unknown as number)) / 864e5,
  );
  return f === 0
    ? L('Today')
    : f === 1
      ? L('Tomorrow')
      : f > 0
        ? f + Ln(' days', f, ' day')
        : f === -1
          ? L('Yesterday')
          : -f + Ln(' days ago', -f, ' day ago');
};
export function sayimPencere() {
  const bugun = dayStr(new Date()),
    l = sayimSirali(),
    uz = (t: string) =>
      new Date(t + 'T00:00').toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' });
  const sat = (x: Countdown, i: number) =>
    `<div class="ar"${x.t < bugun ? ' style="opacity:.55"' : ''}><span>${esc(x.ad)}<small>${uz(x.t)}${i < 0 ? L(' · from calendar') : ''}</small></span><div class="grp"><b>${sayimYazi(x.t, bugun)}</b>` +
    (i < 0
      ? ''
      : `<button class="btn k" data-sd="${i}${L('">Edit</button><button class="btn k tehb" data-ss="')}${i}${L('">Delete</button>')}`) +
    '</div></div>';
  // upcoming ones nearest first, past ones dimmed at the bottom; a past date stays until deleted
  const sirali: [Countdown, number][] = [
    ...l.map((x): [Countdown, number] => [x as Countdown, S.sayimlar!.indexOf(x as Countdown)]),
    ...sayimTk.map((x): [Countdown, number] => [x, -1]),
  ].sort(
    (a, b) =>
      ((a[0].t < bugun) as unknown as number) - ((b[0].t < bugun) as unknown as number) ||
      (a[0].t < bugun ? (a[0].t < b[0].t ? 1 : -1) : a[0].t < b[0].t ? -1 : 1),
  );
  const d = pencere(
    `${L('<div class="ic"><div class="dh"><h1>Countdowns</h1><button class="rb" data-kapat aria-label="Close" title="Close (Esc)">')}${SVG(ICONS.kapat)}</button></div>` +
      (sirali.map(([x, i]) => sat(x, i)).join('') ||
        L('<p class="m">No countdowns yet. Add an exam, a holiday or a deadline.</p>')) +
      `<div class="db"><button class="btn ana" data-se>${SVG(ICONS.arti)}${L('Add date</button></div></div>')}`,
  );
  d.onclick = async (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-sd],[data-ss],[data-se]');
    if (!b) return;
    if (b.dataset.ss !== undefined) {
      const [x] = S.sayimlar!.splice(+b.dataset.ss, 1);
      save();
      setUstSon('');
      ustCiz();
      sayimPencere();
      return toast(L('Countdown deleted'), L('Undo'), () => {
        S.sayimlar!.push(x);
        save();
        setUstSon('');
        ustCiz();
      });
    }
    const x = b.dataset.sd !== undefined ? S.sayimlar![+b.dataset.sd] : null;
    const v = await sor(x ? L('Edit countdown') : L('Add countdown'), [
      { ad: L('Name'), v: x?.ad || '', zorunlu: 1 },
      { ad: L('Date'), tip: 'date', v: x?.t || '', zorunlu: 1 },
    ]);
    if (v && v[0] && sayimGecerli({ ad: v[0], t: v[1] })) {
      const y = { ad: v[0].slice(0, 60), t: v[1] };
      if (!Array.isArray(S.sayimlar)) S.sayimlar = [];
      x ? Object.assign(x, y) : S.sayimlar!.push(y);
      save();
      setUstSon('');
      ustCiz();
    }
    sayimPencere();
  };
} // Card extras (.ek): when a card's size changes (move, window), blocks appear in order as far as they fit.
// wiring, run once by main.ts at startup
export function initClock() {
  sonGun = dayStr(new Date()); // at startup: dayStr is in another module
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  alarmSon: (v: number) => (alarmSon = v),
  sonDk: (v: number) => (sonDk = v),
});
