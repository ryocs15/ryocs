import type { DateN, ExtraEl, Weather } from './types';
import { $, K, esc, dayStr, pad2, formatTime, formatTimeStr } from './core';
import { upcoming } from './topbar';
import { eventName, eventOnDay, hiddenCalendars, eventStart } from './calendar';
import { shownWeather } from './places';
import { filterApps } from './apps';
import { partHidden } from './cards';
import { drawPlan } from './plan';
// If none fits the extra does not grow; the space stays with the card's own list. The card size does not change: no ResizeObserver loop.
export function fitExtra(k: HTMLElement) {
  // if turned off in the card settings, the wide note list / large cover layout is not used
  k.classList.toggle('wide', k.clientWidth >= 600 && !(k.dataset.card === 'notlar' && partHidden(k, 'liste')));
  k.classList.toggle('tall', k.clientHeight >= 400 && !(k.dataset.card === 'spotify' && partHidden(k, 'kapak')));
  if (k.dataset.card === 'uygulamalar' && !k.classList.contains('grow') && $('#appSearch').value) {
    $('#appSearch').value = '';
    filterApps();
  } // when search is hidden, no filter should remain
  const extra = k.querySelector<ExtraEl & { _n?: number }>(':scope>.extra');
  if (!extra) return;
  // the extra only uses truly empty space: while measuring, the scrolling list/form takes as much as its content, the extra gets the rest
  const lists = ([...k.children] as HTMLElement[]).filter(
    (c) => c !== extra && /auto|scroll/.test(getComputedStyle(c).overflowY),
  );
  const st = lists.map((c) => c.scrollTop); // measuring with flex:none removes the overflow and would reset a scrolled list to the top
  lists.forEach((c) => (c.style.flex = 'none'));
  extra.style.flex = '';
  for (const c of extra.querySelectorAll<HTMLElement>(':scope>*,.clipped>*')) c.hidden = false;
  const topEdge = extra.getBoundingClientRect().top,
    bottomEdge = extra.getBoundingClientRect().bottom + 0.5;
  let n = 0,
    contentEnd = topEdge;
  // a block that does not fit is hidden and the next (maybe smaller) one is tried, so no large empty space is left;
  // a .clipped block (7-day forecast) first drops rows from its end; with fewer than 3 rows left it is hidden as a whole
  for (const c of extra.children as HTMLCollectionOf<HTMLElement>) {
    if (!c.offsetHeight) continue;
    let b = c.getBoundingClientRect().bottom;
    if (b > bottomEdge && c.classList.contains('clipped')) {
      const rows = ([...c.children] as HTMLElement[]).filter((x) => x.tagName === 'DIV');
      while (rows.length > 3 && b > bottomEdge) {
        rows.pop()!.hidden = true;
        b = c.getBoundingClientRect().bottom;
      }
      if (b > bottomEdge) for (const x of c.children as HTMLCollectionOf<HTMLElement>) x.hidden = false;
    }
    if (b > bottomEdge) c.hidden = true;
    else {
      n++;
      contentEnd = b;
    }
  }
  const listsHeight = lists.reduce((t, c) => t + c.offsetHeight, 0);
  lists.forEach((c, i) => {
    c.style.flex = '';
    c.scrollTop = st[i];
  });
  // newly shown blocks appear in turn; their bars fill (does not replay when the same number of blocks is rewritten)
  const visible = ([...extra.children] as HTMLElement[]).filter((c) => !c.hidden && c.offsetHeight);
  if (K.dataset.anim !== 'off')
    visible.slice(extra._n || 0).forEach((c, i) => {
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
      for (const b of c.querySelectorAll('.meter>i'))
        if (!b.closest('.daylight'))
          b.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { ...o, duration: 700, delay: o.delay + 120 });
    });
  extra._n = visible.length;
  // on a card with a list the extra takes only as much as the fitting blocks (+5: focus ring of the button below). Grow ratio instead of fixed px:
  // with a basis of 0 the card's minimum size does not grow; when the card shrinks later (another card opened) it is measured again
  if (!n) extra.style.flex = '0 0 0px';
  else if (lists.length) {
    const needed = Math.ceil(Math.min(contentEnd - topEdge + 5, bottomEdge - topEdge)),
      room = bottomEdge - topEdge + listsHeight;
    extra.style.flex = `${needed} 1 0px`;
    lists.forEach((c) => (c.style.flex = `${Math.max(0, room - needed) / lists.length} 1 0px`));
  }
}
export function refreshExtra(selector: string) {
  const k = $(selector)?.closest<HTMLElement>('[data-card]');
  if (k) fitExtra(k);
}
export function setHtml(selector: string, h: string) {
  const e = $<ExtraEl>(selector);
  if (e && e._h !== h) {
    e._h = h;
    e.innerHTML = h;
    refreshExtra(selector);
  }
}
export const weekNumber = (d: Date) => {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())),
    g = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - g);
  return Math.ceil((((t as DateN) - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7);
};
export const durationText = (ms: number) => {
  const m = Math.round(ms / 6e4);
  return m < 60 ? m + L(' min') : Math.floor(m / 60) + L(' h') + (m % 60 ? ' ' + (m % 60) + L(' min') : '');
};
// Bar chart of the last 7 days; o: {day: count}
export function weekBars(o: Record<string, number>, name: string) {
  const g = [...Array(7)].map((_, k): [Date, number] => {
      const d = new Date();
      d.setDate(d.getDate() - 6 + k);
      return [d, +o[dayStr(d)] || 0]; // + : a count from the file is only ever a number here
    }),
    max = Math.max(1, ...g.map((x) => x[1]));
  return (
    `${L('<div class="bar7" role="img" aria-label="Last 7 days: ')}${g.map(([d, n]) => d.toLocaleDateString(LOC, { weekday: 'short' }) + ' ' + n).join(', ')} ${name}">` +
    g
      .map(
        ([d, n]) =>
          `<span title="${d.toLocaleDateString(LOC, { weekday: 'long' })}: ${n} ${name}"><b>${n || ''}</b><i style="height:${Math.max(3, (n / max) * 52)}px"></i>${d.toLocaleDateString(LOC, { weekday: 'narrow' })}</span>`,
      )
      .join('') +
    '</div>'
  );
}
// Clock extra: daylight bar and long date
// Forecast times ("2026-11-21T07:12") are on the place's own clock: with the offset they become real moments, so another
// city's daylight is right too. An older cache without the offset: our own clock, as before.
export const placeInstant = (w: Weather, t: string) =>
  (w.utc_offset_seconds != null ? new Date(Date.parse(t + 'Z') - w.utc_offset_seconds * 1e3) : new Date(t)) as DateN;
export const placeTime = (w: Weather) => {
  const n = new Date();
  return w.utc_offset_seconds != null
    ? new Date(+n + w.utc_offset_seconds * 1e3).toISOString().slice(0, 13)
    : dayStr(n) + 'T' + pad2(n.getHours());
}; // "2026-11-21T14" on the place's clock
export const placeToday = (w: Weather) => placeTime(w).slice(0, 10);
// the city the weather card shows, with its name (the main city's too, so every city looks the same)
export const topPlace = () => {
  const w = shownWeather();
  return { w, name: String(w?.city || '') };
};
export function drawClockExtra() {
  const n = new Date() as DateN,
    { w, name } = topPlace(),
    d = w?.daily;
  let h = '';
  const sunrise = (d?.sunrise?.[0] && placeInstant(w, d.sunrise[0])) as DateN,
    sunset = (d?.sunset?.[0] && placeInstant(w, d.sunset[0])) as DateN;
  if (sunrise && d.sunrise![0].slice(0, 10) === placeToday(w)) {
    const p = Math.min(1, Math.max(0, (n - sunrise) / (sunset - sunrise))),
      nextSunrise = (d.sunrise![1] && placeInstant(w, d.sunrise![1])) as DateN;
    const text =
      n < sunrise
        ? L('Sunrise in ') + durationText(sunrise - n)
        : n < sunset
          ? L('Sunset in ') + durationText(sunset - n)
          : nextSunrise > n
            ? L('Sunrise in ') + durationText(nextSunrise - n)
            : L('The sun has set');
    h += `${L('<div class="daylight"><h3>Daylight · ')}${name ? esc(name) + ' · ' : ''}${durationText(sunset - sunrise)}</h3><div class="meter" style="--p:${p * 100}%"><i></i></div><div class="splitRow"><span>${formatTimeStr(d.sunrise![0].slice(11, 16))}</span><span>${text}</span><span>${formatTimeStr(d.sunset![0].slice(11, 16))}</span></div></div>`;
  }
  const yearStart = new Date(n.getFullYear(), 0, 1) as DateN,
    dayOfYear = Math.round(((new Date(n.getFullYear(), n.getMonth(), n.getDate()) as DateN) - yearStart) / 864e5) + 1,
    daysInYear = Math.round(((new Date(n.getFullYear() + 1, 0, 1) as DateN) - yearStart) / 864e5),
    yearPct = Math.floor(((n - yearStart) / (daysInYear * 864e5)) * 100);
  h += `<div class="longDate"><b>${n.toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' })}</b><small>${Lf('Week {0} · day {1} of the year · ', weekNumber(n), dayOfYear)}${daysInYear - dayOfYear}${Ln(' days left</small><div class="meter"><i style="width:', daysInYear - dayOfYear, ' day left</small><div class="meter"><i style="width:')}${yearPct}${L('%"></i></div><div class="splitRow"><span>Year</span><span>')}${yearPct}${L('% complete</span></div></div>')}`;
  setHtml('#clockExtra', h);
}
// Calendar extra: next 7 days (from the 6-month data of the top panel)
export function drawCalendarExtra() {
  drawPlan(); // the same moments: a new minute, new events, the window shown again
  let h = '';
  if (upcoming.length) {
    const hidden = hiddenCalendars(),
      b = new Date();
    b.setHours(0, 0, 0, 0);
    const g = [...Array(7)]
      .map((_, k) => {
        const d = new Date(b);
        d.setDate(d.getDate() + k);
        const t = dayStr(d),
          events = upcoming
            .filter((e) => e.start && !hidden.includes(e._t) && eventOnDay(e, t))
            .sort((x, y) => eventStart(x) - eventStart(y));
        const y = events
          .map((e) => (e.start.dateTime ? formatTime(eventStart(e)) + ' ' : '') + eventName(e))
          .join(' · ');
        return events.length
          ? `<div><b>${k ? d.toLocaleDateString(LOC, { weekday: 'short', day: 'numeric' }) : L('Today')}</b><span title="${esc(y)}">${esc(y)}</span></div>`
          : '';
      })
      .join(''); // empty days are left out: a column of dashes takes space and says nothing
    if (g) h = L('<div class="next7"><h3>Next 7 days</h3>') + g + '</div>';
  }
  setHtml('#calendarExtra', h);
}
