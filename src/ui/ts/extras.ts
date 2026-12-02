import type { DateN, ExtraEl, Weather } from './types';
import { $, K, esc, gunStr, iki, saat, saatS } from './core';
import { ileri } from './topbar';
import { etkAd, evGunde, gizliT, zaman } from './calendar';
import { havaGoster } from './places';
import { uygSuz } from './apps';
import { kartGizli } from './cards';
// If none fits the extra does not grow; the space stays with the card's own list. The card size does not change: no ResizeObserver loop.
export function ekSig(k: HTMLElement) {
  // if turned off in the card settings, the wide note list / large cover layout is not used
  k.classList.toggle('genis', k.clientWidth >= 600 && !(k.dataset.kart === 'notlar' && kartGizli(k, 'liste')));
  k.classList.toggle('uzun', k.clientHeight >= 400 && !(k.dataset.kart === 'spotify' && kartGizli(k, 'kapak')));
  if (k.dataset.kart === 'uygulamalar' && !k.classList.contains('buyur') && $('#uygAra').value) {
    $('#uygAra').value = '';
    uygSuz();
  } // when search is hidden, no filter should remain
  const ek = k.querySelector<ExtraEl & { _n?: number }>(':scope>.ek');
  if (!ek) return;
  // the extra only uses truly empty space: while measuring, the scrolling list/form takes as much as its content, the extra gets the rest
  const ls = ([...k.children] as HTMLElement[]).filter(
    (c) => c !== ek && /auto|scroll/.test(getComputedStyle(c).overflowY),
  );
  const st = ls.map((c) => c.scrollTop); // measuring with flex:none removes the overflow and would reset a scrolled list to the top
  ls.forEach((c) => (c.style.flex = 'none'));
  ek.style.flex = '';
  for (const c of ek.querySelectorAll<HTMLElement>(':scope>*,.kirp>*')) c.hidden = false;
  const ust = ek.getBoundingClientRect().top,
    alt = ek.getBoundingClientRect().bottom + 0.5;
  let n = 0,
    son = ust;
  // a block that does not fit is hidden and the next (maybe smaller) one is tried, so no large empty space is left;
  // a .kirp block (7-day forecast) first drops rows from its end; with fewer than 3 rows left it is hidden as a whole
  for (const c of ek.children as HTMLCollectionOf<HTMLElement>) {
    if (!c.offsetHeight) continue;
    let b = c.getBoundingClientRect().bottom;
    if (b > alt && c.classList.contains('kirp')) {
      const sat = ([...c.children] as HTMLElement[]).filter((x) => x.tagName === 'DIV');
      while (sat.length > 3 && b > alt) {
        sat.pop()!.hidden = true;
        b = c.getBoundingClientRect().bottom;
      }
      if (b > alt) for (const x of c.children as HTMLCollectionOf<HTMLElement>) x.hidden = false;
    }
    if (b > alt) c.hidden = true;
    else {
      n++;
      son = b;
    }
  }
  const lsH = ls.reduce((t, c) => t + c.offsetHeight, 0);
  ls.forEach((c, i) => {
    c.style.flex = '';
    c.scrollTop = st[i];
  });
  // newly shown blocks appear in turn; their bars fill (does not replay when the same number of blocks is rewritten)
  const gor = ([...ek.children] as HTMLElement[]).filter((c) => !c.hidden && c.offsetHeight);
  if (K.dataset.anim !== 'off')
    gor.slice(ek._n || 0).forEach((c, i) => {
      const o = { duration: 420, delay: i * 90, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' as const };
      c.animate(
        [
          { opacity: 0, transform: 'translateY(10px)' },
          { opacity: 1, transform: 'none' },
        ],
        o,
      );
      for (const b of c.querySelectorAll('.bar7 i'))
        b.animate([{ transform: 'scaleY(0)' }, { transform: 'none' }], { ...o, duration: 600, delay: o.delay + 120 });
      for (const b of c.querySelectorAll('.cizgi>i'))
        if (!b.closest('.gIsik'))
          b.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { ...o, duration: 700, delay: o.delay + 120 });
    });
  ek._n = gor.length;
  // on a card with a list the extra takes only as much as the fitting blocks (+5: focus ring of the button below). Grow ratio instead of fixed px:
  // with a basis of 0 the card's minimum size does not grow; when the card shrinks later (another card opened) it is measured again
  if (!n) ek.style.flex = '0 0 0px';
  else if (ls.length) {
    const ger = Math.ceil(Math.min(son - ust + 5, alt - ust)),
      bos = alt - ust + lsH;
    ek.style.flex = `${ger} 1 0px`;
    ls.forEach((c) => (c.style.flex = `${Math.max(0, bos - ger) / ls.length} 1 0px`));
  }
}
export function ekTazele(sec: string) {
  const k = $(sec)?.closest<HTMLElement>('[data-kart]');
  if (k) ekSig(k);
}
export function ekYaz(sec: string, h: string) {
  const e = $<ExtraEl>(sec);
  if (e && e._h !== h) {
    e._h = h;
    e.innerHTML = h;
    ekTazele(sec);
  }
}
export const haftaNo = (d: Date) => {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())),
    g = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - g);
  return Math.ceil((((t as DateN) - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7);
};
export const sureYaz = (ms: number) => {
  const m = Math.round(ms / 6e4);
  return m < 60
    ? m + L(' dk', ' min')
    : Math.floor(m / 60) + L(' sa', ' h') + (m % 60 ? ' ' + (m % 60) + L(' dk', ' min') : '');
};
// Bar chart of the last 7 days; o: {day: count}
export function bar7(o: Record<string, number>, ad: string) {
  const g = [...Array(7)].map((_, k): [Date, number] => {
      const d = new Date();
      d.setDate(d.getDate() - 6 + k);
      return [d, o[gunStr(d)] || 0];
    }),
    en = Math.max(1, ...g.map((x) => x[1]));
  return (
    `${L('<div class="bar7" role="img" aria-label="Son 7 gün: ', '<div class="bar7" role="img" aria-label="Last 7 days: ')}${g.map(([d, n]) => d.toLocaleDateString(LOC, { weekday: 'short' }) + ' ' + n).join(', ')} ${ad}">` +
    g
      .map(
        ([d, n]) =>
          `<span title="${d.toLocaleDateString(LOC, { weekday: 'long' })}: ${n} ${ad}"><b>${n || ''}</b><i style="height:${Math.max(3, (n / en) * 52)}px"></i>${d.toLocaleDateString(LOC, { weekday: 'narrow' })}</span>`,
      )
      .join('') +
    '</div>'
  );
}
// Clock extra: daylight bar and long date
// Forecast times ("2026-11-21T07:12") are on the place's own clock: with the offset they become real moments, so another
// city's daylight is right too. An older cache without the offset: our own clock, as before.
export const yerAn = (w: Weather, t: string) =>
  (w.utc_offset_seconds != null ? new Date(Date.parse(t + 'Z') - w.utc_offset_seconds * 1e3) : new Date(t)) as DateN;
export const yerSaat = (w: Weather) => {
  const n = new Date();
  return w.utc_offset_seconds != null
    ? new Date(+n + w.utc_offset_seconds * 1e3).toISOString().slice(0, 13)
    : gunStr(n) + 'T' + iki(n.getHours());
}; // "2026-11-21T14" on the place's clock
export const yerBugun = (w: Weather) => yerSaat(w).slice(0, 10);
// the city the weather card shows, with its name (the main city's too, so every city looks the same)
export const ustYer = () => {
  const w = havaGoster();
  return { w, ad: String(w?.sehir || '') };
};
export function saatEk() {
  const n = new Date() as DateN,
    { w, ad } = ustYer(),
    d = w?.daily;
  let h = '';
  const gd = (d?.sunrise?.[0] && yerAn(w, d.sunrise[0])) as DateN,
    gb = (d?.sunset?.[0] && yerAn(w, d.sunset[0])) as DateN;
  if (gd && d.sunrise![0].slice(0, 10) === yerBugun(w)) {
    const p = Math.min(1, Math.max(0, (n - gd) / (gb - gd))),
      ys = (d.sunrise![1] && yerAn(w, d.sunrise![1])) as DateN;
    const yazi =
      n < gd
        ? L('Gün doğumuna ', 'Sunrise in ') + sureYaz(gd - n)
        : n < gb
          ? L('Gün batımına ', 'Sunset in ') + sureYaz(gb - n)
          : ys > n
            ? L('Gün doğumuna ', 'Sunrise in ') + sureYaz(ys - n)
            : L('Gün battı', 'The sun has set');
    h += `${L('<div class="gIsik"><h3>Gün ışığı · ', '<div class="gIsik"><h3>Daylight · ')}${ad ? esc(ad) + ' · ' : ''}${sureYaz(gb - gd)}</h3><div class="cizgi" style="--p:${p * 100}%"><i></i></div><div class="ekSat"><span>${saatS(d.sunrise![0].slice(11, 16))}</span><span>${yazi}</span><span>${saatS(d.sunset![0].slice(11, 16))}</span></div></div>`;
  }
  const y0 = new Date(n.getFullYear(), 0, 1) as DateN,
    yg = Math.round(((new Date(n.getFullYear(), n.getMonth(), n.getDate()) as DateN) - y0) / 864e5) + 1,
    yt = Math.round(((new Date(n.getFullYear() + 1, 0, 1) as DateN) - y0) / 864e5),
    yp = Math.floor(((n - y0) / (yt * 864e5)) * 100);
  h += `<div class="gTarih"><b>${n.toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' })}</b><small>${Lf('{0}. hafta · yılın {1}. günü · ', 'Week {0} · day {1} of the year · ', haftaNo(n), yg)}${yt - yg}${Ln(' gün kaldı</small><div class="cizgi"><i style="width:', ' days left</small><div class="cizgi"><i style="width:', yt - yg, ' day left</small><div class="cizgi"><i style="width:')}${yp}${L('%"></i></div><div class="ekSat"><span>Yıl</span><span>%', '%"></i></div><div class="ekSat"><span>Year</span><span>')}${yp}${L(' tamamlandı</span></div></div>', '% complete</span></div></div>')}`;
  ekYaz('#saatEk', h);
}
// Calendar extra: next 7 days (from the 6-month data of the top panel)
export function takvimEk() {
  let h = '';
  if (ileri.length) {
    const gizli = gizliT(),
      b = new Date();
    b.setHours(0, 0, 0, 0);
    const g = [...Array(7)]
      .map((_, k) => {
        const d = new Date(b);
        d.setDate(d.getDate() + k);
        const t = gunStr(d),
          ev = ileri
            .filter((e) => e.start && !gizli.includes(e._t) && evGunde(e, t))
            .sort((x, y) => zaman(x) - zaman(y));
        const y = ev.map((e) => (e.start.dateTime ? saat(zaman(e)) + ' ' : '') + etkAd(e)).join(' · ');
        return ev.length
          ? `<div><b>${k ? d.toLocaleDateString(LOC, { weekday: 'short', day: 'numeric' }) : L('Bugün', 'Today')}</b><span title="${esc(y)}">${esc(y)}</span></div>`
          : '';
      })
      .join(''); // empty days are left out: a column of dashes takes space and says nothing
    if (g)
      h = L('<div class="yedi"><h3>Önümüzdeki 7 gün</h3>', '<div class="yedi"><h3>Next 7 days</h3>') + g + '</div>';
  }
  ekYaz('#takvimEk', h);
}
