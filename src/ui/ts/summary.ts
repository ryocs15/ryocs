import type { DateN } from './types';
import { IKON, SVG, api, bildir, esc, gunStr, saat } from './core';
import { pencere } from './dialog';
import { ileriT } from './topbar';
import { sureYaz } from './extras';
import { etkAd, evGun, evGunde, takvimDenendi } from './calendar';
import { WMO, havaDenendi, havaV } from './weather';
import { A, S, kaydet } from './state';
import { ileriGor } from './reminders';
import { kartAcik } from './cards';
import { tur } from './eventstyles';
import { trK } from './news';
import { ekranAdi, ekranSure } from './screentime';
// Weekly summary, Monday to Sunday: focus, tasks, habits, screen time, each compared with the same days of the week before.
// Lines only for cards in use. Sunday 20:00: one notification (if RYOCS was closed then, at the next start until Monday night).
export const pztGun = (d: Date | number | string) => {
  const x = new Date(d) as DateN;
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
};
export const gunListe = (bas: Date | number | string, n: number) =>
  [...Array(n)].map((_, i) => {
    const d = new Date(bas);
    d.setDate(d.getDate() + i);
    return gunStr(d);
  });
export interface WeekData {
  odak?: { n: number; n0: number; dk: number; en?: [string, number] };
  gorev?: { n: number; n0: number };
  alis?: { ad: string; n: number }[];
  ekran?: { t: number; t0: number; ort: number; ilk: string[] };
}
export async function haftaVeri(bas: Date | number | string, n: number) {
  const bu = gunListe(bas, n),
    ob = new Date(bas);
  ob.setDate(ob.getDate() - 7);
  const once = gunListe(ob, n);
  const top = (o: Record<string, number> | undefined, g: string[]) =>
      g.reduce((t, k) => t + (+(o?.[k] as number) || 0), 0),
    r: WeekData = {};
  if (kartAcik('odak')) {
    const log = S.odakLog || [],
      dk = (g: string[]) => log.filter((x) => g.includes(x.g)).reduce((t, x) => t + x.dk, 0),
      ne: Record<string, number> = {};
    for (const x of log) if (bu.includes(x.g) && x.ne) ne[x.ne] = (ne[x.ne] || 0) + x.dk;
    r.odak = {
      n: top(S.odak, bu),
      n0: top(S.odak, once),
      dk: dk(bu),
      en: Object.entries(ne).sort((a, b) => b[1] - a[1])[0],
    };
  }
  if (kartAcik('gorevler')) {
    r.gorev = { n: top(S.biten, bu), n0: top(S.biten, once) };
    if (S.aliskanlik.length) r.alis = S.aliskanlik.map((h) => ({ ad: h.ad, n: bu.filter((g) => h.g?.[g]).length }));
  }
  if (kartAcik('ekran')) {
    const v = await api('/api/ekran', {}),
      gz = A('ekranGizli') || [];
    if (v.durum === 'ok' && v.veri?.gunler) {
      const topla = (g: string[]) => {
        const p: Record<string, number> = {};
        for (const d of g)
          for (const [k, s] of Object.entries((v.veri.gunler[d] || {}) as Record<string, number>)) {
            const a = ekranAdi(k);
            if (!gz.includes(a)) p[a] = (p[a] || 0) + s;
          }
        return p;
      };
      const p = topla(bu),
        t = Object.values(p).reduce((a, b) => a + b, 0),
        t0 = Object.values(topla(once)).reduce((a, b) => a + b, 0);
      if (t || t0)
        r.ekran = {
          t,
          t0,
          ort: t / n,
          ilk: Object.entries(p)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map((x) => x[0]),
        };
    }
  }
  return r;
}
// tam: a finished week (from the notification); otherwise this week so far, against the same days of last week
export async function haftaOzet(bas?: Date, tam = false) {
  // on Monday the new week has one day: the finished week before it is the useful one
  if (!bas) {
    bas = pztGun(new Date());
    if (new Date().getDay() === 1) {
      bas.setDate(bas.getDate() - 7);
      tam = true;
    }
  }
  const n = tam || pztGun(new Date()) - (bas as DateN) !== 0 ? 7 : ((new Date().getDay() + 6) % 7) + 1,
    r = await haftaVeri(bas!, n);
  const son = new Date(bas!);
  son.setDate(son.getDate() + 6);
  const fark = (a: number, b: number, f: (x: number) => string | number = (x: number) => x) =>
    a === b ? L('geçen haftayla aynı', 'same as last week') : (a > b ? '↑ ' : '↓ ') + f(Math.abs(a - b));
  const sat = (ad: string, ana: string | number, alt: string | undefined, f: string) =>
    `<div class="ar haftaS"><span><b>${ad}</b> ${ana}${alt ? `<small>${alt}</small>` : ''}</span><small class="hfFark">${f}</small></div>`;
  let h = '';
  if (r.odak)
    h += sat(
      L('Odak', 'Focus'),
      `${r.odak.n}${Ln(' tur', ' rounds', r.odak.n, ' round')}${r.odak.dk ? ' · ' + sureYaz(r.odak.dk * 6e4) : ''}`,
      r.odak.en ? L('En çok: ', 'Most: ') + esc(r.odak.en[0]) + ' (' + sureYaz(r.odak.en[1] * 6e4) + ')' : '',
      fark(r.odak.n, r.odak.n0, (x) => x + Ln(' tur', ' rounds', x, ' round')),
    );
  if (r.gorev)
    h += sat(L('Görevler', 'Tasks'), `${r.gorev.n}${L(' tamamlandı', ' completed')}`, '', fark(r.gorev.n, r.gorev.n0));
  if (r.alis)
    h += sat(
      L('Alışkanlıklar', 'Habits'),
      '',
      r.alis.map((a) => esc(a.ad) + ' ' + a.n + '/' + n + (a.n === n ? ' 🔥' : '')).join(' · '),
      '',
    );
  if (r.ekran)
    h += sat(
      L('Ekran süresi', 'Screen time'),
      `${ekranSure(r.ekran.t)} · ${L('günde ort. ', 'daily avg. ')}${ekranSure(r.ekran.ort)}`,
      r.ekran.ilk.map(esc).join(' · '),
      fark(Math.round(r.ekran.t / 60), Math.round(r.ekran.t0 / 60), (x) => sureYaz(x * 6e4)),
    );
  const tarih = (d: Date) => d.toLocaleDateString(LOC, { day: 'numeric', month: 'long' });
  pencere(
    `<div class="ic"><div class="dh"><h1>${L('Haftalık özet', 'Weekly summary')}</h1><button class="rb" data-kapat aria-label="${L('Kapat', 'Close')}" title="${L('Kapat (Esc)', 'Close (Esc)')}">${SVG(IKON.kapat)}</button></div>` +
      `<p class="m">${tarih(bas)} – ${tarih(son)}${n < 7 ? L(' · şimdiye kadar, geçen haftanın aynı günleriyle', ' · so far, against the same days of last week') : ''}</p>` +
      (h ||
        `<p class="m">${L('Bu hafta için gösterilecek bir şey yok: odak, görevler ya da ekran süresi kartı açık değil.', 'Nothing to show: the focus, tasks or screen time card is not open.')}</p>`) +
      '</div>',
  );
}
// Morning summary: once on the first open of the day (after 05:00)
export function ozet() {
  const n = new Date(),
    g = gunStr(n);
  if (!S || A('ozet') === false || S.ozet === g || n.getHours() < 5 || !havaDenendi || !takvimDenendi) return;
  const gb = S.todos.filter((t) => !t.d && t.due && t.due.slice(0, 10) <= g),
    gec = gb.filter((t) => new Date(t.due!) < n).length,
    p: string[] = [],
    c: string[] = [];
  p.push(
    gb.length
      ? `${gb.length}${Ln(' görev', ' tasks', gb.length, ' task')}${gec ? ` (${gec}${Ln(' gecikmiş)', ' overdue)', gec)}` : ''}`
      : L('Bugün için görev yok', 'No tasks for today'),
  );
  if (ileriT) {
    // the calendar answered in this session
    const l = ileriGor(),
      yarin = new Date(n);
    yarin.setDate(yarin.getDate() + 1);
    const bugunEv = l.filter((e) => evGunde(e, g)),
      yarinEv = l.filter((e) => tur(e) && evGun(e) === gunStr(yarin)); // tomorrow: only those that start
    const ozel = bugunEv.filter(tur),
      olagan = bugunEv.filter((e) => !tur(e));
    const ilk = olagan
      .filter((e) => e.start.dateTime && new Date(e.start.dateTime) > n)
      .sort((a, b) => (new Date(a.start.dateTime!) as DateN) - (new Date(b.start.dateTime!) as DateN))[0];
    if (ilk) c.push(`${L('ilk etkinlik', 'first event')} ${saat(new Date(ilk.start.dateTime!))} ${etkAd(ilk)}`);
    if (ozel.length) p.unshift(L('Bugün: ', 'Today: ') + ozel.map(etkAd).join(', '));
    p.push(
      olagan.length
        ? `${olagan.length}${Ln(' etkinlik', ' events', olagan.length, ' event')}${ilk ? L(', sıradaki ', ', next ') + saat(new Date(ilk.start.dateTime!)) : ''}`
        : L('etkinlik yok', 'no events'),
    );
    if (yarinEv.length) p.push(L('Yarın: ', 'Tomorrow: ') + yarinEv.map(etkAd).join(', '));
  }
  if (havaV) {
    const d = havaV.daily,
      y = d.precipitation_probability_max?.[0] ?? 0;
    p.push(
      `${Math.round(d.temperature_2m_max[0])}° / ${Math.round(d.temperature_2m_min[0])}°${y >= 40 ? L(', yağış ', ', rain ') + yz(y) : ''}`,
    );
  }
  // one sentence: first event, weather, waiting tasks; missing parts are skipped
  if (havaV?.current)
    c.push(
      `${L('hava', 'weather')} ${trK(WMO[havaV.current.weather_code] || '')} ${Math.round(havaV.current.temperature_2m)}°`.replace(
        '  ',
        ' ',
      ),
    );
  const acik = S.todos.filter((t) => !t.d).length;
  if (acik) c.push(acik + Ln(' görev bekliyor', ' tasks waiting', acik, ' task waiting'));
  const cumle = c.join(', ');
  bildir(
    n.getHours() < 12 ? selamAd(L('Günaydın', 'Good morning'), A('ad')) : L('Günün özeti', "Today's summary"),
    p.join(' · '),
    cumle && cumle[0].toLocaleUpperCase(LOC) + cumle.slice(1) + '.',
  );
  S.ozet = g;
  kaydet();
}
