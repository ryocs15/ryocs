import { $, GUNK, IKON, SVG, api, baglan, esc, gunStr, onbSakla, saat, tost } from './core';
import { alarmPencere } from './clock';
import { tatilId } from './cardoptions';
import { ileriAl } from './topbar';
import { haftaNo, takvimEk } from './extras';
import { A, S, kaydet } from './state';
import { takvimAyarCiz } from './settings';
import { kartAcik } from './cards';
import { renk, simge, tBilgi, tur } from './eventstyles';
import { detay, formCiz } from './eventdialog';
import { setters } from './test';
import type { CalEvent, CalInfo, DateN, Reply } from './types';
// Opens the event's month in the calendar and shows its details
export async function etkinlikAc(e: CalEvent) {
  ref = zaman(e);
  ref.setHours(0, 0, 0, 0);
  secili = null;
  await takvim();
  const i = evler.findIndex((x) => x.id === e.id && x._t === e._t);
  if (i >= 0) detay(i);
}

// Calendar (month / week view)
// First day of the week: S.ayar.haftaBasi 'pzt' | 'paz'; missing: the locale's habit (Sunday for en-US). 1 = Monday, 0 = Sunday.
export const OTO_HB = (() => {
  try {
    const l = new Intl.Locale(LOC) as Intl.Locale & {
        getWeekInfo?: () => { firstDay: number };
        weekInfo?: { firstDay: number };
      },
      w = l.getWeekInfo?.() || l.weekInfo;
    return w?.firstDay === 7 ? 0 : 1;
  } catch {
    return 1;
  }
})();
export const HB = () => {
  const v = A('haftaBasi');
  return v === 'paz' ? 0 : v === 'pzt' ? 1 : OTO_HB;
};
export const GUN = () => [...Array(7)].map((_, i) => GUNK[(i + HB()) % 7]); // column titles, in week order
export const sutun = (d: Date) => (d.getDay() - HB() + 7) % 7; // column of a day in a week row
export let ref = new Date();
ref.setHours(0, 0, 0, 0);
export let gorunum = 'ay',
  evler: CalEvent[] = [],
  secili: Date | null = null,
  gBagli = false;
export const setGorunum = (v: string) => {
    gorunum = v;
  },
  setSecili = (v: Date | null) => {
    secili = v;
  }; // other modules assign through these (an imported binding is read-only)
export const zaman = (e: CalEvent) => new Date(e.start.dateTime || e.start.date + 'T00:00') as DateN,
  evGun = (e: CalEvent) => gunStr(zaman(e));
export function gunleri(e: CalEvent) {
  const d: Date = zaman(e);
  d.setHours(0, 0, 0, 0);
  let son = e.end?.date
    ? new Date(e.end.date + 'T00:00')
    : e.end?.dateTime
      ? new Date(+new Date(e.end.dateTime) - 1)
      : null; // -1 ms: ending at 00:00 is not on the next day
  if (son && e.end!.date) son.setDate(son.getDate() - 1); // all day: the end date is exclusive
  const g = [gunStr(d)];
  for (let n = 0; son && n < 62; n++) {
    d.setDate(d.getDate() + 1);
    if (d > son) break;
    g.push(gunStr(d));
  }
  return g;
}
export const evGunde = (e: CalEvent, t: string) => gunleri(e).includes(t);
// same month: "4–13 Jan"; different months: "26 Mar – 3 Apr" (so it does not crowd the title on a narrow row)
export const aralikYazi = (e: CalEvent) => {
  const g = gunleri(e),
    [a, b] = [g[0], g.at(-1)].map((d) => new Date(d + 'T00:00')),
    k = (d: Date) => d.toLocaleDateString(LOC, { day: 'numeric', month: 'short' });
  return a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()
    ? a.getDate() + '–' + k(b)
    : k(a) + ' – ' + k(b);
};
// an ongoing period in the list: days left says more than the date range
export const surecYazi = (e: CalEvent) => {
  const g = gunleri(e),
    b = g.indexOf(gunStr(new Date()));
  return b < 0
    ? aralikYazi(e)
    : b === g.length - 1
      ? L('son gün', 'last day')
      : L('bitişe ', 'to the end ') + (g.length - 1 - b) + Ln(' gün', ' days', g.length - 1 - b, ' day');
};
export let takvimler: CalInfo[] = [],
  eksikIzin = false;
export let takvimDenendi = false; // a calendar fetch has finished: the morning summary waits for it
export const setTakvimDenendi = (v: boolean) => {
  takvimDenendi = v;
}; // other modules assign through these (an imported binding is read-only)
// If the user has not chosen: while the regional holiday calendar is present, holiday calendars in other languages should not repeat the same days
// Holiday calendar by language/region (Google's public holiday calendars); other holiday calendars are hidden unless the user picks

export const gizliT = (): string[] => {
  if (A('gizliTakvim')) return A('gizliTakvim') as string[];
  const t = tatilId();
  return takvimler.some((x) => x.id === t)
    ? takvimler.filter((x) => x.id.includes('#holiday') && x.id !== t).map((x) => x.id)
    : [];
};
// Icon + title; age / anniversary year for birthdays and anniversaries added in RYOCS
export function etkAd(e: CalEvent) {
  const t = tur(e),
    y = +(e.extendedProperties?.private?.yil as string),
    yil = zaman(e).getFullYear();
  const sm = simge(e);
  let s = (sm ? sm + ' ' : '') + (e.summary || L('(başlıksız)', '(untitled)'));
  if (y && y < yil)
    s +=
      t === 'dogum'
        ? ` · ${yil - y}${Ln(' yaşında', ' years old', yil - y, ' year old')}`
        : t === 'yildonumu'
          ? ` · ${yil - y}${L('. yıl', '. year')}`
          : '';
  return s;
}
export function aralik(r = ref) {
  if (gorunum === 'ay') {
    const bas = new Date(r.getFullYear(), r.getMonth(), 1);
    return {
      bas,
      son: new Date(r.getFullYear(), r.getMonth() + 1, 1),
      baslik: bas.toLocaleDateString(LOC, { month: 'long', year: 'numeric' }),
    };
  }
  const bas = new Date(r);
  bas.setDate(bas.getDate() - sutun(bas));
  const son = new Date(bas);
  son.setDate(son.getDate() + 7);
  const sg = new Date(son);
  sg.setDate(sg.getDate() - 1);
  const ay = (d: Date) => d.toLocaleDateString(LOC, { month: 'long' });
  return {
    bas,
    son,
    baslik:
      bas.getMonth() === sg.getMonth()
        ? `${bas.getDate()} – ${sg.getDate()} ${ay(sg)} ${sg.getFullYear()}`
        : `${bas.getDate()} ${ay(bas)} – ${sg.getDate()} ${ay(sg)} ${sg.getFullYear()}`,
  };
}
export const kaydir = (r: Date, n: number) => {
  if (gorunum === 'ay') {
    r.setDate(1);
    r.setMonth(r.getMonth() + n);
  } else r.setDate(r.getDate() + 7 * n);
  return r;
};
export function izgara() {
  const { bas } = aralik(),
    bugun = gunStr(new Date()),
    sec = secili && gunStr(secili),
    g = $('#grid');
  for (const b of $('#gor').children as HTMLCollectionOf<HTMLElement>)
    b.setAttribute('aria-pressed', b.dataset.v === gorunum);
  g.classList.toggle('hafta', gorunum === 'hafta');
  if (gorunum === 'hafta') {
    g.innerHTML = GUN()
      .map((ad, k) => {
        const d = new Date(bas);
        d.setDate(d.getDate() + k);
        const t = gunStr(d);
        return (
          `<div class="hg"><button data-t="${t}" class="${t === bugun ? 'today ' : ''}${t === sec ? 'sec' : ''}" aria-label="${d.toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' })}"><i>${ad}</i><b>${d.getDate()}</b></button>` +
          evler
            .map((e, i) =>
              !evGunde(e, t)
                ? ''
                : `<button class="ec" data-e="${i}" style="--c:${esc(renk(e))}" title="${esc(etkAd(e))}">${e.start.dateTime ? saat(zaman(e)) + ' ' : ''}${esc(etkAd(e))}</button>`,
            )
            .join('') +
          '</div>'
        );
      })
      .join('');
    return;
  }
  const y = bas.getFullYear(),
    m = bas.getMonth(),
    bos = sutun(bas),
    gun = new Date(y, m + 1, 0).getDate(),
    gunEv: Record<string, [CalEvent, number][]> = {};
  evler.forEach((e, i) => {
    for (const g of gunleri(e)) (gunEv[g] ??= []).push([e, i]);
  });
  let h =
    GUN()
      .map((g) => `<i>${g}</i>`)
      .join('') + '<span></span>'.repeat(bos);
  for (let k = 1; k <= gun; k++) {
    const t = gunStr(new Date(y, m, k)),
      ev = gunEv[t] || [],
      sut = (bos + k - 1) % 7;
    const tekler = ev.filter(([e]) => gunleri(e).length === 1),
      bant = ev.find(([e]) => gunleri(e).length > 1)?.[0];
    const nk = tekler.length
      ? '<span class="nk">' +
        [...new Set(tekler.map(([e]) => renk(e)))]
          .slice(0, 3)
          .map((c) => `<span style="--c:${c}"></span>`)
          .join('') +
        '</span>'
      : '';
    let sinif = (t === bugun ? 'today ' : '') + (t === sec ? 'sec ' : '') + (ev.length ? 'ev ' : ''),
      stil = '',
      etiket = '';
    if (bant) {
      const g = gunleri(bant),
        bb = g[0] === t,
        bs = g.at(-1) === t;
      sinif += 'bant ' + (bb ? 'bb ' : '') + (bs ? 'bs ' : '') + (sut === 0 ? 'sb ' : '') + (sut === 6 ? 'ss' : '');
      stil = ` style="--bc:${renk(bant)}"`;
      if (!tekler.length && (bb || bs) && g.length > 1) {
        sinif += ' et';
        etiket = bb
          ? L('<b data-k="baş">başlar</b>', '<b data-k="start">starts</b>')
          : L('<b data-k="son">biter</b>', '<b data-k="end">ends</b>');
      } // ends of the period
    }
    // on a wide card: week number at the start of a row, the first event's name in the cell (shown via CSS)
    const hf =
        sut === 0 || k === 1
          ? ` data-hf="${haftaNo(new Date(y, m, k + ((sut === 0 && !HB()) as unknown as number)))}"`
          : '',
      ad =
        tekler[0] && !etiket
          ? `<em>${esc(etkAd(tekler[0][0]))}${tekler.length > 1 ? ' +' + (tekler.length - 1) : ''}</em>`
          : '';
    h += `<button data-t="${t}"${hf} class="${sinif.trim()}"${stil}${ev.length ? ` title="${esc(ev.map(([e]) => etkAd(e) + (gunleri(e).length > 1 ? ' (' + aralikYazi(e) + ')' : '')).join('\n'))}"` : ''} aria-label="${k} ${$('#ayad').textContent}${ev.length ? ', ' + ev.length + Ln(' etkinlik', ' events', ev.length, ' event') : ''}">${k}${ad}${nk}${etiket}</button>`;
  }
  g.innerHTML = h;
}
// Calendar cache: a known period is drawn at once while navigating and refreshed in the background if older than 1 minute.
// Recent periods are kept on disk too: at startup and on a slow network the calendar shows without waiting (t:0 = refresh now)
export const tCache = new Map<string, { t: number; r: Reply }>(),
  tAnahtar = (b: Date, s: Date) => b.getTime() + '|' + s.getTime();
export const tSakla = () => onbSakla();
export async function takvimAl(bas: Date, son: Date, zorla?: boolean) {
  const k = tAnahtar(bas, son),
    c = tCache.get(k);
  if (c && !zorla && Date.now() - c.t < 6e4) return c.r;
  const r = await api('/api/calendar', { min: bas.toISOString(), max: son.toISOString(), tatil: tatilId() });
  if (r.durum === 'ok') {
    tCache.delete(k);
    tCache.set(k, { t: Date.now(), r });
    tSakla();
  } else if (r.durum === 'kimlik_yok' || r.durum === 'bagli_degil') {
    tCache.clear();
    tSakla();
  } else if (c) return { ...c.r, eski: true }; // network error: keep showing the last known data
  return r;
}
export let takvimUyarildi = false;
export const takvimYenile = () => {
  tCache.clear();
  tSakla();
  ileriAl(true);
  return takvim(true);
}; // after add/delete/connect
export async function takvim(zorla?: boolean) {
  const { bas, son, baslik } = aralik(),
    istek = gorunum + bas.getTime(),
    c = tCache.get(tAnahtar(bas, son));
  $('#ayad').textContent = baslik;
  if ($('#grid').dataset.ay !== istek) {
    evler = [];
    $('#grid').dataset.ay = istek;
    if (c) takvimCiz(c.r, bas, son);
    else {
      izgara();
      $('#olay').classList.add('yukleniyor');
    }
  }
  const r = await takvimAl(bas, son, zorla);
  if (gorunum + aralik().bas.getTime() !== istek) return; // the view changed in the meantime
  $('#olay').classList.remove('yukleniyor');
  if (r.eski) {
    if (!takvimUyarildi)
      tost(
        L(
          'İnternet yavaş ya da yok: takvimin son bilinen hâli gösteriliyor',
          'Internet is slow or offline: showing the last known calendar',
        ),
      );
    takvimUyarildi = true;
    return;
  }
  takvimUyarildi = false;
  if (r !== c?.r || zorla) takvimCiz(r, bas, son);
  // neighbouring periods: open without waiting when going forward/back
  for (const n of [-1, 1]) {
    const a = aralik(kaydir(new Date(ref), n));
    if (!tCache.has(tAnahtar(a.bas, a.son))) takvimAl(a.bas, a.son);
  }
}
export function takvimCiz(r: Reply, bas: Date, son: Date) {
  const el = $('#olay'),
    simdi = new Date(),
    icinde = bas <= simdi && simdi < son;
  if (icinde) takvimDenendi = true;
  if (document.activeElement && el.contains(document.activeElement) && document.activeElement.tagName === 'INPUT')
    return; // refresh while the form is being typed
  gBagli = r.durum === 'ok';
  if (baglan(el, r, L('Google Takvim', 'Google Calendar'), 'google')) {
    el.insertAdjacentHTML('afterbegin', L('<h2>Etkinlikler</h2>', '<h2>Events</h2>'));
    return;
  }
  takvimler = r.veri.takvimler || [];
  eksikIzin = !!r.veri.eksik_izin;
  const gizli = gizliT();
  evler = (r.veri.items || [])
    .filter((e: CalEvent) => e.start && !gizli.includes(e._t))
    .sort((a: CalEvent, b: CalEvent) => (zaman(a) as unknown as number) - (zaman(b) as unknown as number));
  izgara();
  const g0 = new Date();
  g0.setHours(0, 0, 0, 0);
  const liste = evler
    .map((e, i): [CalEvent, number] => [e, i])
    .filter(([e]) => new Date(gunleri(e).at(-1) + 'T00:00') >= g0 || bas > g0 || son <= g0); // periods that started but have not ended too
  el.innerHTML =
    L(
      '<h2>Etkinlikler <button class="btn k" id="onemliEkle" title="Doğum günü, yıldönümü ya da önemli bir gün ekle">',
      '<h2>Events <button class="btn k" id="onemliEkle" title="Add a birthday, anniversary or important day">',
    ) +
    SVG(IKON.arti) +
    L('Önemli tarih</button></h2>', 'Important date</button></h2>') +
    (eksikIzin
      ? L(
          '<div class="bilgi"><span>Doğum günlerini, tatilleri ve diğer takvimlerini görmek için Google iznini güncelle.</span><button class="btn k" onclick="bagla(\'google\')">Güncelle</button></div>',
          '<div class="bilgi"><span>Update the Google permission to see birthdays, holidays and your other calendars.</span><button class="btn k" onclick="bagla(\'google\')">Update</button></div>',
        )
      : '') +
    '<div id="etk"></div>' +
    (liste
      .map(
        ([e, i]) =>
          `<div class="row" data-e="${i}" tabindex="0" role="button" aria-label="${esc(etkAd(e))}${L(' ayrıntıları"><span class="dot" style="--c:', ' details"><span class="dot" style="--c:')}${esc(renk(e))}"></span><span title="${esc(etkAd(e))}${tBilgi(e).ad ? ' · ' + esc(tBilgi(e).ad) : ''}">${esc(etkAd(e))}</span><small${gunleri(e).length > 1 ? ` title="${aralikYazi(e)}"` : ''}>${gunleri(e).length > 1 ? surecYazi(e) : zaman(e).toLocaleDateString(LOC, { day: 'numeric', month: 'short' }) + (e.start.dateTime ? ' ' + saat(zaman(e)) : '')}</small></div>`,
      )
      .join('') ||
      '<p class="m">' +
        (gorunum === 'ay'
          ? L('Bu ay için yaklaşan etkinlik yok.', 'No upcoming events this month.')
          : L('Bu hafta için yaklaşan etkinlik yok.', 'No upcoming events this week.')) +
        '</p>');
  formCiz();
  $('#etk')!.insertAdjacentHTML('afterend', '<div id="takvimEk"></div>');
  takvimEk(); // the 7 days sit right below the form: they do not disappear when the form opens; if space is short the list scrolls
  if ($('#ayarlar').open) takvimAyarCiz();
}
// n: -1 previous, 1 next, 0 today; the grid slides in from the direction travelled
export function ayGit(n: number, hedef?: Date | string | number) {
  // hedef: go to that day's month / week (keyboard)
  const eski = aralik().bas.getTime();
  if (hedef) {
    ref = new Date(hedef);
    ref.setHours(0, 0, 0, 0);
  } else if (!n) {
    ref = new Date();
    ref.setHours(0, 0, 0, 0);
  } else kaydir(ref, n);
  secili = null;
  const g = $('#grid'),
    yon = Math.sign(aralik().bas.getTime() - eski);
  if (yon) {
    g.style.setProperty('--dx', yon * 16 + 'px');
    g.classList.remove('kay');
    void g.offsetWidth;
    g.classList.add('kay');
  }
  return takvim();
}
// wiring, run once by main.ts at startup
export function initCalendar() {
  // arrow keys move between days (left/right a day, up/down a week); past the edge the month or week turns
  $('#grid').addEventListener('keydown', async (e) => {
    const n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key],
      t = ((e.target as Element).closest?.('[data-t]') as HTMLElement | null | undefined)?.dataset.t;
    if (!n || !t) return;
    e.preventDefault();
    const d = new Date(t + 'T00:00');
    d.setDate(d.getDate() + n);
    const h = gunStr(d);
    if (!$(`#grid [data-t="${h}"]`)) await ayGit(0, d);
    $(`#grid [data-t="${h}"]`)?.focus();
  });
  $('#grid').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-t],[data-e]');
    if (!b) return;
    if (b.dataset.e !== undefined) return detay(+b.dataset.e);
    if (!gBagli)
      return tost(
        L('Etkinlik eklemek için önce Google Takvim’i bağlayın', 'Connect Google Calendar first to add events'),
      );
    secili = new Date(b.dataset.t + 'T00:00');
    izgara();
    formCiz();
    $('#etkAd')!.focus();
  };
  $('#geri').onclick = () => ayGit(-1);
  $('#ileri').onclick = () => ayGit(1);
  $('#bugun').onclick = () => ayGit(0);
  // clock card: the date opens today in the calendar, the alarm line opens the alarms
  $('#tarih').onclick = $('#gun').onclick = () => {
    if (!kartAcik('takvim')) return;
    ayGit(0);
    $('[data-kart=takvim]')!.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  $('#sAlarm').onclick = () => S && alarmPencere();
  $('#sAlarm').onkeydown = (e) => {
    if (e.key === 'Enter' && S) alarmPencere();
  };
  $('#gor').onclick = (e) => {
    const v = (e.target as HTMLElement).dataset.v;
    if (!v || v === gorunum) return;
    gorunum = v;
    if (S) {
      S.ayar.gorunum = v;
      kaydet();
    }
    const n = new Date();
    if (v === 'hafta' && n.getFullYear() === ref.getFullYear() && n.getMonth() === ref.getMonth())
      ref = new Date(n.setHours(0, 0, 0, 0)); // this month: show this week
    secili = null;
    takvim();
  };
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  evler: (v: CalEvent[]) => (evler = v),
  gorunum: (v: string) => (gorunum = v),
  ref: (v: Date) => (ref = v),
});
