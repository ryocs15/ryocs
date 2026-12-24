import type { CalEvent, DateN, Field } from './types';
import { $, ICONS, SVG, api, esc, dayStr, offsetIso, formatTime, time24, toast } from './core';
import { closeDialog, openWindow, askForm } from './dialog';
import { refreshExtra } from './extras';
import {
  eventName,
  eventOnDay,
  events,
  eventDays,
  drawGrid,
  selectedDate,
  setSelectedDate,
  progressText,
  reloadCalendar,
  eventStart,
} from './calendar';
import { KIND_ICONS, editEventStyle, eventColor, calendarInfo } from './eventstyles';
export function drawEventForm() {
  const f = $('#events');
  if (!f) return;
  // events of the selected day (past days included): click opens details; the new event form is below
  const selectedDay = selectedDate && dayStr(selectedDate),
    ofDay = selectedDate
      ? events.map((e, i): [CalEvent, number] => [e, i]).filter(([e]) => eventOnDay(e, selectedDay!))
      : [];
  f.innerHTML = selectedDate
    ? `<p class="m">${selectedDate.toLocaleDateString(LOC, { day: 'numeric', month: 'long', weekday: 'long' })}${ofDay.length ? '' : L(' · no events')}</p>` +
      ofDay
        .map(
          ([e, i]) =>
            `<div class="row" data-e="${i}" tabindex="0" role="button" aria-label="${esc(eventName(e))}${L(' details"><span class="dot" style="--c:')}${esc(eventColor(e))}"></span><span title="${esc(eventName(e))}">${esc(eventName(e))}</span><small>${e.start.dateTime ? formatTime(eventStart(e)) : eventDays(e).length > 1 ? progressText(e) : L('all day')}</small></div>`,
        )
        .join('') +
      `${L('<p class="m">New event</p>\n      <input class="in" id="eventName" placeholder="Title" aria-label="Event title" maxlength="200">\n      <input class="in" id="eventTime" type="time" aria-label="Time (empty for all day)" title="Time (empty for all day)">\n      <button class="btn" id="eventAdd">Add</button>')}`
    : L('<p class="m">Click a day in the calendar to see its events.</p>');
  refreshExtra('#dayEvents'); // when the form opens, the extra below makes room
}
export function eventDetails(i: number) {
  const e = events[i];
  if (!e) return;
  const info = calendarInfo(e),
    z = eventStart(e),
    end = e.end && new Date(e.end.dateTime || e.end.date + 'T00:00'),
    dayText = z.toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' });
  const days = eventDays(e),
    longDay = (d: string) =>
      new Date(d + 'T00:00').toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' });
  const what =
    (days.length > 1 && !e.start.dateTime
      ? `${longDay(days[0])} – ${longDay(days.at(-1)!)} · ${days.length}${Ln(' days', days.length, ' day')}`
      : e.start.dateTime
        ? `${dayText}, ${formatTime(z)}${end ? ' – ' + formatTime(end) : ''}`
        : `${dayText}${L(' · all day')}`) +
    (e.recurringEventId ? L(' · repeating') : '') +
    (info.name ? ' · ' + info.name : '');
  // video meeting (Google Meet or another conference link) and the place on a map: only https links are offered
  const meet = [
    e.hangoutLink,
    ...(e.conferenceData?.entryPoints || []).filter((p) => p.entryPointType === 'video').map((p) => p.uri),
  ].find((u) => /^https:\/\//.test(u || ''));
  const mapUrl = e.location ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(e.location) : '';
  const description = (e.description || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .slice(0, 2000); // Google descriptions may be HTML
  const removeButton =
    info.writable === false
      ? ''
      : e.recurringEventId
        ? L(
            '<button class="btn dangerBtn" data-delete="one">Delete only this</button><button class="btn dangerBtn" data-delete="series">Delete all repeats</button>',
          )
        : L('<button class="btn dangerBtn" data-delete="one">Delete</button>');
  const d =
    openWindow(`<div class="inner"><div class="dh"><h1>${esc(eventName(e))}</h1><button class="rb" data-close aria-label="${L('Close')}" title="${L('Close (Esc)')}">${SVG(ICONS.close)}</button></div>
    <p class="m">${esc(what)}</p>${info.link ? `<p class="m small">${L('From a link: change it in your calendar')}</p>` : ''}${e.location ? `<p class="m">${L('Place')}: ${esc(e.location)}</p>` : ''}${description.trim() ? `<div class="about">${esc(description.trim())}</div>` : ''}
    <div class="db">${meet ? `<button class="btn primary" id="eMeet">${L('Join the meeting')}</button>` : ''}${mapUrl ? `<button class="btn" id="eMap">${L('Open in Maps')}</button>` : ''}${info.writable === false ? '' : L('<button class="btn" id="eEdit">Edit</button>')}<button class="btn" id="eStyle"><span class="dot" style="--c:${esc(eventColor(e))}${L('"></span>Color and icon</button>')}${e.htmlLink ? L('<button class="btn" id="eOpen">Open in Google Calendar</button>') : ''}${removeButton}</div></div>`);
  d.querySelector<HTMLElement>('[data-close]')!.focus();
  d.querySelector<HTMLElement>('#eStyle')!.onclick = () => editEventStyle(e);
  d.querySelector('#eEdit')?.addEventListener('click', () => editEvent(e));
  d.querySelector('#eOpen')?.addEventListener('click', () => api('/api/open', { url: e.htmlLink }));
  d.querySelector('#eMeet')?.addEventListener('click', () => api('/api/open', { url: meet }));
  d.querySelector('#eMap')?.addEventListener('click', () => api('/api/open', { url: mapUrl }));
  d.querySelector<HTMLElement>('.db')!.addEventListener('click', async (ev) => {
    const b = (ev.target as Element).closest<HTMLButtonElement>('[data-delete]');
    if (!b) return;
    if (!b.dataset.confirm) {
      b.dataset.confirm = 1 as unknown as string;
      b.textContent = L('Delete permanently? Click again');
      return;
    } // Google has no undo
    b.disabled = true;
    const r = await api('/api/calendar/delete', {
      calendar: e._t,
      id: b.dataset.delete === 'series' ? e.recurringEventId : e.id,
    });
    if (r.status !== 'ok') {
      b.disabled = false;
      return toast(L('Could not delete: ') + String(r.status).slice(0, 120));
    }
    closeDialog(d);
    toast(b.dataset.delete === 'series' ? L('All repeats deleted') : L('Event deleted'));
    reloadCalendar();
  });
}
// Edit title, date and time. The duration stays the same (all-day: the number of days). A repeating event: "only this" changes the
// date too; "all repeats" changes the title only (moving a whole series is done in Google Calendar).
export async function editEvent(e: CalEvent) {
  const allDay = !e.start.dateTime,
    z = eventStart(e),
    dayCount = eventDays(e).length,
    lasts = !allDay && e.end?.dateTime ? (new Date(e.end.dateTime) as DateN) - z : 36e5;
  const fields: Field[] = [
    { label: L('Title'), v: e.summary || '', required: 1 },
    { label: L('Date'), type: 'date', v: dayStr(z), required: 1 },
    { label: L('Time (empty for all day)'), type: 'time', v: allDay ? '' : time24(z) },
  ];
  if (e.recurringEventId)
    fields.push({
      label: L('Apply to'),
      options: {
        one: L('Only this one'),
        all: L('All repeats (title only)'),
      },
      v: 'one',
    });
  const v = await askForm(L('Edit event'), fields, L('Save'));
  if (!v || !v[0]) return;
  const [name, date, time, scope] = v,
    g: Record<string, unknown> = {
      calendar: e._t,
      id: scope === 'all' ? e.recurringEventId : e.id,
      summary: name.slice(0, 300),
    };
  // the same date and time: not sent, so a new title never moves the event
  const moved = date !== fields[1].v || time !== fields[2].v;
  if (scope !== 'all' && moved && /^\d{4}-\d\d-\d\d$/.test(date)) {
    if (time) {
      const [h, m] = time.split(':'),
        b = new Date(date + 'T00:00');
      b.setHours(+h, +m, 0, 0);
      g.start = { dateTime: offsetIso(b), date: null };
      g.end = { dateTime: offsetIso(new Date(b.getTime() + lasts)), date: null };
    } else {
      const s = new Date(date + 'T00:00');
      s.setDate(s.getDate() + (allDay ? dayCount : 1));
      g.start = { date, dateTime: null };
      g.end = { date: dayStr(s), dateTime: null };
    }
  }
  const r = await api('/api/calendar/edit', g);
  if (r.status !== 'ok') return toast(L('Could not save: ') + String(r.status).slice(0, 120));
  toast(L('Event updated'));
  reloadCalendar();
}
// Birthday, anniversary or important day: added to Google as an all-day event that repeats every year
export async function addSpecialDay(day?: string | null) {
  const v = await askForm(
    L('Add important date'),
    [
      {
        label: L('Type'),
        options: {
          dogum: L('🎂 Birthday'),
          yildonumu: L('💐 Anniversary'),
          onemli: L('⭐ Important day'),
        },
        v: 'dogum',
      },
      { label: L('Who / what'), required: 1, hint: L('e.g. Alex') },
      {
        label: L('Date (if you know the birth or start year, pick it; the age is calculated automatically)'),
        type: 'date',
        v: day || dayStr(new Date()),
        required: 1,
      },
      {
        label: L('Repeat'),
        options: { yearly: L('Every year'), once: L('Only once') },
        v: 'yearly',
      },
    ],
    L('Add'),
  );
  if (!v) return;
  const [t, name, date, yearly] = v;
  if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return toast(L('Name and date are required'));
  const d = new Date(date + 'T00:00'),
    s = new Date(d);
  s.setDate(s.getDate() + 1);
  const title = t === 'dogum' ? L('Birthday: ') + name : t === 'yildonumu' ? L('Anniversary: ') + name : name;
  const r = await api('/api/calendar/add', {
    summary: title.slice(0, 200),
    start: { date },
    end: { date: dayStr(s) },
    yearly: yearly === 'yearly',
    kind: t,
    year: d.getFullYear(),
  });
  if (r.status !== 'ok') return toast(L('Could not add: ') + String(r.status).slice(0, 120));
  toast(KIND_ICONS[t] + ' ' + name + L(' added') + (yearly === 'yearly' ? L(' (every year)') : ''));
  reloadCalendar();
}
// wiring, run once by main.ts at startup
export function initEventdialog() {
  $('#dayEvents').addEventListener('click', async (e) => {
    const row = (e.target as Element).closest<HTMLElement>('[data-e]');
    if (row) return eventDetails(+row.dataset.e!);
    if ((e.target as HTMLElement).id === 'specialAdd') return addSpecialDay(selectedDate && dayStr(selectedDate));
    if ((e.target as HTMLElement).id !== 'eventAdd') return;
    const name = $<HTMLInputElement>('#eventName')!.value.trim(),
      time = $<HTMLInputElement>('#eventTime')!.value;
    if (!name) return $('#eventName')!.focus();
    let start: Record<string, string>, end: Record<string, string>;
    if (time) {
      const [h, m] = time.split(':'),
        b = new Date(selectedDate!);
      b.setHours(+h, +m, 0, 0);
      const s = new Date(b.getTime() + 36e5);
      start = { dateTime: offsetIso(b) };
      end = { dateTime: offsetIso(s) };
    } else {
      const s = new Date(selectedDate!);
      s.setDate(s.getDate() + 1);
      start = { date: dayStr(selectedDate!) };
      end = { date: dayStr(s) };
    }
    (e.target as HTMLButtonElement).disabled = true;
    const r = await api('/api/calendar/add', { summary: name, start, end });
    if (r.status !== 'ok') {
      (e.target as HTMLButtonElement).disabled = false;
      return toast(L('Could not add: ') + String(r.status).slice(0, 120));
    }
    toast(L('Event added'));
    setSelectedDate(null);
    (document.activeElement as HTMLElement).blur();
    reloadCalendar();
  });
  $('#dayEvents').addEventListener('keydown', (e) => {
    if ((e.target as HTMLElement).id === 'eventName' && e.key === 'Enter') $('#eventAdd')!.click();
    if (e.key === 'Enter' && (e.target as HTMLElement).dataset.e !== undefined)
      eventDetails(+(e.target as HTMLElement).dataset.e!);
    if (e.key === 'Escape' && selectedDate) {
      setSelectedDate(null);
      drawGrid();
      drawEventForm();
    }
  });
}
