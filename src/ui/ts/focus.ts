import { $, ICONS, SVG, api, heldNotices, heldText, esc, dayStr, pad2, toast } from './core';
import { showMenu } from './menu';
import { sor } from './dialog';
import { sayimPencere } from './clock';
import { weekBars, setHtml, durationText } from './extras';
import { setting, S, save } from './state';
import { popNumber } from './tasks';
import { IK } from './spotify';
import { setters } from './test';

// Focus timer; the end time is stored, so timers slowed down in the background do not drift
export const VARS = { calisma: 25, mola: 5 },
  dk = (m: 'calisma' | 'mola') => setting(m) || VARS[m],
  sure = (m: 'calisma' | 'mola') => dk(m) * 60;
export interface FocusRound {
  mod: 'calisma' | 'mola';
  kalan: number;
  bitis: number;
  uzun?: boolean | number;
}
export let O: FocusRound,
  odakGeri = false;
export const setO = (v: FocusRound) => {
  O = v;
}; // other modules assign through these (an imported binding is read-only)
// Long break: after every N-th work round of the day (card settings; 0 minutes turns it off)
export const uzunDk = () => {
    const v = setting('uzunMola');
    return typeof v === 'number' ? v : 15;
  },
  uzunAra = () => setting('uzunAralik') || 4;
export const sureO = () => (O.uzun ? uzunDk() * 60 : sure(O.mod as 'calisma' | 'mola')); // length of the current round
// the next round after the current one ends or is skipped; a finished work round counts toward the long break
export function sonrakiTur(sayildi: boolean): FocusRound {
  if (O.mod === 'mola') return { mod: 'calisma', kalan: sure('calisma'), bitis: 0 };
  const n = S?.odak[dayStr(new Date())] || 0,
    uzun = sayildi && uzunDk() > 0 && n > 0 && n % uzunAra() === 0;
  return uzun
    ? { mod: 'mola', uzun: 1, kalan: uzunDk() * 60, bitis: 0 }
    : { mod: 'mola', kalan: sure('mola'), bitis: 0 };
}
export function odakSessiz() {
  return setting('rahatsiz') !== false && O.mod === 'calisma' && O.bitis > Date.now();
}
// mode names: the user's own (card settings) or Work / Break
export const modAd = (m: string, uzun?: boolean | number) =>
  uzun
    ? L('Long break')
    : String(setting(m === 'calisma' ? 'calismaAd' : 'molaAd') || '')
        .trim()
        .slice(0, 20) || (m === 'calisma' ? L('Work') : L('Break'));
// notification when a round ends, with the "what I'm working on" text
export const odakMetin = (yeni: string, uzun?: boolean | number) => {
  const ne = setting('odakNe') ? ` (${setting('odakNe')})` : '';
  return yeni === 'mola'
    ? `${modAd('calisma')}${L(' done')}${ne}. ${modAd('mola', uzun)}: ${uzun ? uzunDk() : dk('mola')}${L(' min.')}`
    : `${modAd('mola')}${L(' over. Next: ')}${modAd('calisma')}${ne}.`;
};
type OdakCizEx = typeof odakCiz & { son?: string };
type OdakIstatEx = typeof odakIstat & { son?: number };
export function odakCiz() {
  if (O.bitis) {
    O.kalan = Math.max(0, Math.round((O.bitis - Date.now()) / 1000));
    // the data must be loaded first: a round that ended while RYOCS was closed is counted, not lost at startup
    if (!O.kalan && S) {
      if (O.mod === 'calisma') {
        const g = dayStr(new Date(O.bitis));
        S.odak[g] = (S.odak[g] || 0) + 1;
        (S.odakLog ??= []).push(
          setting('odakNe') ? { g, dk: dk('calisma'), ne: setting('odakNe') } : { g, dk: dk('calisma') },
        );
        save();
        odakIstat();
      }
      const hl = $('.halka')!;
      hl.classList.add('bitti');
      hl.onanimationend = () => hl.classList.remove('bitti'); // tur bitti: halka parlar
      const n = heldNotices.length,
        y = sonrakiTur(true),
        taze = Date.now() - O.bitis < 6e4; // not fresh: ended while RYOCS was closed
      if (taze)
        api('/api/notify', {
          title: L('Focus'),
          text: odakMetin(y.mod, y.uzun),
          text2: n ? `${L('During focus ')}${n}${Ln(' notifications: ', n, ' notification: ')}` + heldText() : '',
        });
      O = { ...y, bitis: setting('odakOto') && taze ? Date.now() + y.kalan * 1000 : 0 }; // card setting: the next round starts by itself (not after RYOCS was closed for a while)
    }
  }
  if (heldNotices.length && !odakSessiz()) {
    const n = heldNotices.length;
    api('/api/notify', {
      title: `${L('During focus ')}${n}${Ln(' notifications', n, ' notification')}`,
      text: heldText(),
    });
  } // paused/reset/setting turned off
  const oS = JSON.stringify(O);
  if (oS !== (odakCiz as OdakCizEx).son) {
    (odakCiz as OdakCizEx).son = oS;
    try {
      localStorage.odakO = oS;
    } catch {}
  } // written only when it changes (not every second while paused)
  $('#sure').textContent = pad2((O.kalan / 60) | 0) + ':' + pad2(O.kalan % 60);
  $('#ilerleme').style.strokeDashoffset = (289 * (1 - Math.min(1, O.kalan / sureO()))) as unknown as string;
  $('#ilerleme').style.stroke = O.mod === 'calisma' ? 'var(--ye)' : '#e9a25b';
  $('#mod').textContent = modAd(O.mod, O.uzun);
  $('.halka')!.title = modAd(O.mod, O.uzun) + ' · ' + sureO() / 60 + L(' min · right-click: skip, +5 min');
  odakNeCiz();
  const et = O.bitis ? L('Pause') : O.kalan < sureO() ? L('Resume') : L('Start'),
    ob = $('#obas');
  if (ob.title !== et) {
    ob.title = et;
    ob.setAttribute('aria-label', et);
    ob.innerHTML = SVG(O.bitis ? IK.pause : IK.play);
  }
}
export function odakIstat() {
  if (!S) return;
  const g = [...Array(7)].map((_, k): [Date, number] => {
      const d = new Date();
      d.setDate(d.getDate() - 6 + k);
      return [d, S.odak[dayStr(d)] || 0];
    }),
    en = Math.max(4, ...g.map((x) => x[1]));
  $('#odakIst').innerHTML =
    `${L('<span class="spark" role="img" aria-label="Last 7 days: ')}${g.map(([d, n]) => d.toLocaleDateString(LOC, { weekday: 'short' }) + ' ' + n).join(', ')}">${g.map(([d, n]) => `<i style="height:${Math.max(2, (n / en) * 14)}px" title="${d.toLocaleDateString(LOC, { weekday: 'long' })}: ${n}${Ln(' rounds', n, ' round')}"></i>`).join('')}</span>${g[6][1]}${Ln(' rounds', g[6][1], ' round')}`;
  $('#odakIst').title = `${L('Today ')}${g[6][1]}${Ln(' focus rounds', g[6][1], ' focus round')}`;
  if ((odakIstat as OdakIstatEx).son !== undefined && (odakIstat as OdakIstatEx).son! < g[6][1])
    popNumber($('#odakIst'));
  (odakIstat as OdakIstatEx).son = g[6][1];
  // extra (on a tall card): today, streak, daily goal, the large 7-day chart
  const bug = g[6][1],
    hd = setting('hedef') || 4;
  let seri = 0;
  for (let d = new Date(), k = 0; k < 90; k++, d.setDate(d.getDate() - 1)) {
    if (S.odak[dayStr(d)]) seri++;
    else if (k) break;
  }
  setHtml(
    '#odakEk',
    `${L('<div><div class="ekSat" style="margin:0 0 6px;font-size:12px"><span>Today <b>')}${bug}${Ln(' rounds · ', bug, ' round · ')}${bug * dk('calisma')}${L(' min</b></span><span>')}${seri ? seri + Ln('-day streak', seri) : L('No streak')}</span></div>` +
      `<div class="cizgi"><i style="width:${Math.min(100, (bug / hd) * 100)}${L('%"></i></div><div class="ekSat"><span>Daily goal</span><span>')}${bug}/${hd}${bug >= hd ? ' ✓' : ''}</span></div></div>` +
      `${L('<div><h3>Last 7 days</h3>')}${weekBars(S.odak, L('rounds'))}</div>` +
      odakNeEk(),
  );
}
// This week by "working on" text (when the card is large): minutes of finished work rounds in the last 7 days
export function odakNeEk() {
  const bas = dayStr(new Date(Date.now() - 6 * 864e5)),
    t: Record<string, number> = {};
  for (const x of S.odakLog || [])
    if (x.g >= bas) {
      const k = x.ne || L('No note');
      t[k] = (t[k] || 0) + x.dk;
    }
  const l = Object.entries(t)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4),
    en = l[0]?.[1] || 1;
  return l.length
    ? `<div class="odNe"><h3>${L('This week by task')}</h3>${l.map(([k, v]) => `<div><span title="${esc(k)}">${esc(k)}</span><small>${durationText(v * 6e4)}</small><i style="width:${(v / en) * 100}%"></i></div>`).join('')}</div>`
    : '';
}
// Free timer ("10 min tea"): a single timer independent of focus. The end time is in localStorage: it continues after a restart.
// Paused: dur = the milliseconds left (bitis is then not used). Shown on the focus card and on the clock card.
export let SY: { ad: string; bitis: number; dur?: number } | null = null;
try {
  SY = JSON.parse(localStorage.sayac || 'null');
} catch {}
export const setSY = (v: typeof SY) => {
  SY = v;
}; // other modules assign through these (an imported binding is read-only)
if (!SY || typeof SY.ad !== 'string' || !(SY.bitis > 0 || SY.dur! > 0)) SY = null;
export const sySakla = () => {
  try {
    SY ? (localStorage.sayac = JSON.stringify(SY)) : localStorage.removeItem('sayac');
  } catch {}
};
export const sySure = (k: number) =>
  (k >= 3600 ? ((k / 3600) | 0) + ':' + pad2(((k % 3600) / 60) | 0) : pad2((k / 60) | 0)) + ':' + pad2(k % 60);
export const syKalan = () => (SY ? Math.max(0, Math.round((SY.dur! > 0 ? SY.dur! : SY.bitis - Date.now()) / 1000)) : 0);
export function syDuraklat() {
  if (!SY) return;
  if (SY.dur! > 0) {
    SY.bitis = Date.now() + SY.dur!;
    delete SY.dur;
  } else SY.dur = Math.max(1e3, SY.bitis - Date.now());
  sySakla();
  serbestCiz();
}
export function serbestCiz() {
  if (SY && !(SY.dur! > 0) && SY.bitis <= Date.now()) {
    if (S) {
      api('/api/notify', { title: L('Timer'), text: SY.ad + L(' is up.') });
      /* a timer the user set: comes through during do-not-disturb too */ toast(SY.ad + L(' is up'));
    } else return;
    SY = null;
    sySakla();
  } // do not notify before the data loads (lock/startup)
  const dur = SY?.dur! > 0,
    ip = L('Cancel timer'),
    da = dur ? L('Resume@timer') : L('Pause');
  setHtml(
    '#serbest',
    SY
      ? `<span>${esc(SY.ad)} · <b class="${dur ? 'durdu' : ''}" data-sy="d" role="button" tabindex="0" title="${da}" aria-label="${da}: ${sySure(syKalan())}">${sySure(syKalan())}</b></span><button class="mb" data-sy="x" aria-label="${ip}" title="${ip}">${SVG(ICONS.kapat)}</button>`
      : `<button class="btn k" data-sy="yeni" title="${L('Start a free timer (e.g. 10 min tea)')}">${SVG(ICONS.arti)}${L('Timer</button>')}`,
  );
  saatSayCiz();
}
export async function sayacBaslat() {
  const v = await sor(
    L('Start timer'),
    [
      { ad: L('Name'), v: localStorage.sayacAd || L('Tea'), zorunlu: 1 },
      { ad: L('Duration (minutes)'), tip: 'number', v: localStorage.sayacDk || 10, zorunlu: 1 },
    ],
    L('Start'),
  );
  if (!v) return;
  const dk = Math.min(600, Math.max(1, Math.round(+v[1]) || 0));
  if (!v[0]) return;
  SY = { ad: v[0].slice(0, 40), bitis: Date.now() + dk * 6e4 };
  sySakla();
  try {
    localStorage.sayacAd = SY.ad;
    localStorage.sayacDk = dk;
  } catch {}
  serbestCiz();
}
// Stopwatch on the clock card: KR = {bas: start ms while running (0: paused), top: ms counted before}; kept across restarts
export let KR: { bas: number; top: number } | null = null;
try {
  KR = JSON.parse(localStorage.kronometre || 'null');
} catch {}
if (!KR || !(KR.bas >= 0) || !(KR.top >= 0)) KR = null;
export const krSakla = () => {
  try {
    KR ? (localStorage.kronometre = JSON.stringify(KR)) : localStorage.removeItem('kronometre');
  } catch {}
};
export const krMs = () => (KR ? KR.top + (KR.bas ? Date.now() - KR.bas : 0) : 0);
export function krDuraklat() {
  if (!KR) return;
  if (KR.bas) {
    KR.top = krMs();
    KR.bas = 0;
  } else KR.bas = Date.now();
  krSakla();
  saatSayCiz();
}
export function krBaslat() {
  KR = { bas: Date.now(), top: 0 };
  krSakla();
  saatSayCiz();
}
export function krDurdur() {
  KR = null;
  krSakla();
  saatSayCiz();
}
// the clock card's line for the running timer and stopwatch: click pauses / resumes, × stops
export function saatSayCiz() {
  const kr = KR ? Math.floor(krMs() / 1000) : 0,
    ip = L('Stop');
  const p = (ad: string, cls: string, sure: string, durdu: boolean, veri: string) =>
    `<span class="ssOge ${cls}"><b class="${durdu ? 'durdu' : ''}" data-ss="${veri}" role="button" tabindex="0" title="${durdu ? L('Resume@timer') : L('Pause')}">${ad}${sure}</b><button class="mb" data-ss="${veri}x" aria-label="${ip}" title="${ip}">${SVG(ICONS.kapat)}</button></span>`;
  setHtml(
    '#saatSay',
    (SY ? p('⏳ ' + esc(SY.ad) + ' · ', 'sy', sySure(syKalan()), SY.dur! > 0, 'sy') : '') +
      (KR ? p('⏱ ', 'kr', sySure(kr), !KR.bas, 'kr') : ''),
  );
}
// Right-click on the timer: skip the round (a skipped work round is not counted) or add 5 minutes
export function odakMenu(x: number, y: number) {
  const y2 = sonrakiTur(false);
  showMenu(x, y, [
    [
      L('Skip round → ') + modAd(y2.mod, y2.uzun),
      () => {
        const calis = !!O.bitis;
        O = { ...y2, bitis: calis ? Date.now() + y2.kalan * 1000 : 0 };
        odakCiz();
      },
    ],
    [
      L('+5 minutes'),
      () => {
        if (O.bitis) O.bitis += 3e5;
        else O.kalan += 300;
        odakCiz();
      },
    ],
    O.bitis || O.kalan !== sureO() || O.mod !== 'calisma' ? [L('Reset'), () => $('#osif').click()] : 0,
  ]);
}
// "What are you working on?": stays until changed (several rounds on the same thing are common)
export function odakNeCiz() {
  const b = $('#odakNe'),
    t = setting('odakNe') || '',
    y = t || L('+ What are you working on?');
  if (b.textContent !== y) {
    b.textContent = y;
    b.classList.toggle('bos', !t);
    b.title = t ? L('Click to change') : '';
  }
}
// wiring, run once by main.ts at startup
export function initFocus() {
  O = { mod: 'calisma', kalan: sure('calisma'), bitis: 0 }; // at startup: sure() reads the settings
  try {
    const o = JSON.parse(localStorage.odakO || 'null');
    if ((o?.mod === 'calisma' || o?.mod === 'mola') && o.kalan >= 0 && o.bitis >= 0) {
      O = { mod: o.mod, kalan: +o.kalan, bitis: +o.bitis, ...(o.uzun && o.mod === 'mola' ? { uzun: 1 } : {}) };
      odakGeri = true;
    }
  } catch {}
  $('#obas').onclick = () => {
    O.bitis = O.bitis ? 0 : Date.now() + O.kalan * 1000;
    odakCiz();
  };
  $('#saatSay').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-ss]');
    if (!b) return;
    (
      ({
        sy: syDuraklat,
        syx: () => {
          SY = null;
          sySakla();
          serbestCiz();
        },
        kr: krDuraklat,
        krx: krDurdur,
      }) as Record<string, () => void>
    )[b.dataset.ss as string]?.();
  };
  $('#saatSay').onkeydown = (e) => {
    if (e.key === 'Enter' && (e.target as HTMLElement).dataset.ss) (e.target as HTMLElement).click();
  };
  $('#geriSay').onclick = () => S && sayimPencere();
  $('#geriSay').onkeydown = (e) => {
    if (e.key === 'Enter' && S) sayimPencere();
  };
  $('#serbest').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-sy]');
    if (!b) return;
    if (b.dataset.sy === 'x') {
      SY = null;
      sySakla();
      return serbestCiz();
    }
    if (b.dataset.sy === 'd') return syDuraklat();
    sayacBaslat();
  };
  $('#serbest').onkeydown = (e) => {
    if (e.key === 'Enter' && (e.target as HTMLElement).dataset.sy === 'd') syDuraklat();
  };
  $('#osif').onclick = () => {
    O = { mod: 'calisma', kalan: sure('calisma'), bitis: 0 };
    odakCiz();
  };
  $('#odakNe').onclick = async () => {
    if (!S) return;
    const v = await sor(
      L('What you are working on@prompt'),
      [
        {
          ad: L('What are you working on?'),
          v: setting('odakNe') || '',
          ipucu: L('e.g. Math homework'),
        },
      ],
      L('Save'),
      L('Shows on the card and in the notification when a round ends. Leave it empty to remove it.'),
    );
    if (!v) return;
    if (v[0]) S.ayar.odakNe = v[0].slice(0, 60);
    else delete S.ayar.odakNe;
    save();
    odakNeCiz();
  };
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  KR: (v: typeof KR) => (KR = v),
  O: (v: FocusRound) => (O = v),
  SY: (v: typeof SY) => (SY = v),
});
