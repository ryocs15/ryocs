import { $, ICONS, SVG, esc } from './core';
import { closeDialog, openWindow } from './dialog';
import { setTopbarLast } from './topbar';
import { viewRange, events, rangeKey, calendarCache, drawCalendar, calendars } from './calendar';
import { setting, S, save, isColor } from './state';
import { eventDetails } from './eventdialog';
import type { CalEvent, CalInfo, DialogEl, EventStyle } from './types';
export const KIND_ICONS: Record<string, string> = { dogum: '🎂', yildonumu: '💐', onemli: '⭐', tatil: '🎉' };
export const eventKind = (e: CalEvent) =>
  e.extendedProperties?.private?.ryocs ||
  (e.eventType === 'birthday' || String(e._t).startsWith('addressbook#')
    ? 'dogum'
    : String(e._t).includes('#holiday')
      ? 'tatil'
      : '');
export const calendarInfo = (e: CalEvent): Partial<CalInfo> => calendars.find((t) => t.id === e._t) || {};
// the colour tells the event type (Google's calendar colours did not match the app palette)
export const KIND_COLORS: Record<string, string> = {
  onemli: '#e9a25b',
  tatil: '#e6c35c',
  dogum: '#e8b4b8',
  yildonumu: '#e8b4b8',
  '': '#8fb996',
};
// Colour/icon chosen by the user: first the event's own (for repeating ones the whole series), then its type's
export const eventKey = (e: CalEvent) => e.recurringEventId || e.id;
export const getStyle = (e: CalEvent) => ({
  ...setting('eventStyles')?.byKind?.[eventKind(e) || 'diger'],
  ...setting('eventStyles')?.byEvent?.[eventKey(e)],
});
// without a choice of the user: the colour given to a calendar link, else the type's
const plainColor = (e: CalEvent) => {
  const { link, color } = calendarInfo(e);
  return link && isColor(color) ? color : KIND_COLORS[eventKind(e)] || KIND_COLORS[''];
};
export const eventColor = (e: CalEvent) => {
  const c = getStyle(e).color;
  return isColor(c) ? c : plainColor(e);
};
export const eventIcon = (e: CalEvent) => {
  const s = getStyle(e);
  return s.icon !== undefined ? s.icon : KIND_ICONS[eventKind(e)] || '';
};
export const KIND_NAMES: Record<string, string> = {
  dogum: L('Birthdays'),
  yildonumu: L('Anniversaries'),
  onemli: L('Important dates'),
  tatil: L('Holidays'),
  diger: L('Other events'),
};
export const PALETTE = [
  '#8fb996',
  '#79b4a9',
  '#8db5dd',
  '#a99bd6',
  '#e8b4b8',
  '#e58f9a',
  '#e9a25b',
  '#e6c35c',
  '#c4a484',
  '#9aa1ab',
];
export const ICON_CHOICES = [
  '',
  '⭐',
  '🎂',
  '💐',
  '🎉',
  '🎓',
  '📚',
  '📝',
  '💼',
  '✈️',
  '🏠',
  '❤️',
  '🎵',
  '⚽',
  '🏥',
  '💊',
  '🛒',
  '💰',
  '📌',
  '🔔',
  '🎁',
  '🍽️',
  '🌙',
  '☀️',
];
// Colour/icon picker: {color,icon} | 'reset' | null (cancel)
export function pickStyle(
  title: string,
  s: EventStyle,
  sample: { c: string; i: string; name: string },
): Promise<EventStyle | 'reset' | null> {
  let c = s.color,
    i = s.icon;
  const d: DialogEl = openWindow(
    `<div class="inner"><div class="dh"><h1>${esc(title)}</h1><button class="rb" data-close aria-label="${L('Close')}" title="${L('Close (Esc)')}">${SVG(ICONS.close)}${L('</button></div>\n    <div class="row preview"><span class="dot"></span><span></span></div>\n    <h3>Color</h3><div class="swatches">')}${PALETTE.map((p) => `<button class="swatch" data-c="${p}" style="--c:${p}" aria-label="${L('Color')} ${p}"></button>`).join('')}${L('</div>\n    <h3>Icon</h3><div class="icons">')}${ICON_CHOICES.map((x) => `<button class="iconBtn" data-i="${x}" aria-label="${x ? L('Icon ') + x : L('No icon')}"${x ? '' : L(' title="No icon"')}>${x || '—'}</button>`).join('')}${L('</div>\n    <div class="db"><button class="btn" data-reset>Reset to default</button><button class="btn primary" data-ok>Save</button></div></div>')}`,
  );
  const draw = () => {
    const r = c || sample.c,
      icon = i !== undefined ? i : sample.i;
    d.querySelector<HTMLElement>('.preview .dot')!.style.setProperty('--c', r);
    d.querySelector('.preview span:last-child')!.textContent = (icon ? icon + ' ' : '') + sample.name;
    for (const b of d.querySelectorAll<HTMLElement>('.swatch')) b.setAttribute('aria-pressed', b.dataset.c === r);
    for (const b of d.querySelectorAll<HTMLElement>('.iconBtn')) b.setAttribute('aria-pressed', b.dataset.i === icon);
  };
  draw();
  d.querySelector<HTMLElement>('[data-ok]')!.focus();
  d.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b || b.dataset.close !== undefined) return;
    if (b.dataset.c) c = b.dataset.c;
    else if (b.dataset.i !== undefined) i = b.dataset.i;
    else if (b.dataset.reset !== undefined) return closeDialog(d, 'reset');
    else if (b.dataset.ok !== undefined) return closeDialog(d, 'ok');
    draw();
  };
  return new Promise<EventStyle | 'reset' | null>(
    (t) =>
      (d.onDone = (v) => {
        d.onclick = null;
        t(v === 'ok' ? { color: c, icon: i } : v === 'reset' ? 'reset' : null);
      }),
  );
}
export function saveStyle(group: 'byKind' | 'byEvent', k: string, v: EventStyle | 'reset') {
  const styles = (S.settings.eventStyles ??= {});
  const o = (styles[group] ??= {});
  if (v === 'reset') delete o[k];
  else {
    o[k] = {};
    if (v.color) o[k].color = v.color;
    if (v.icon !== undefined) o[k].icon = v.icon;
  }
  save();
  const a = viewRange(),
    c = calendarCache.get(rangeKey(a.start, a.end));
  if (c) drawCalendar(c.r, a.start, a.end);
  setTopbarLast('');
  if ($('#settings').open) drawStyleSettings();
}
export async function editEventStyle(e: CalEvent) {
  const kindStyle = setting('eventStyles')?.byKind?.[eventKind(e) || 'diger'] || {};
  const v = await pickStyle(L('Color and icon'), setting('eventStyles')?.byEvent?.[eventKey(e)] || {}, {
    c: kindStyle.color || plainColor(e),
    i: kindStyle.icon ?? KIND_ICONS[eventKind(e)] ?? '',
    name: e.summary || L('(untitled)'),
  });
  if (v) saveStyle('byEvent', eventKey(e), v);
  const i = events.findIndex((x) => x.id === e.id && x._t === e._t);
  if (i >= 0) eventDetails(i);
}
export function drawStyleSettings() {
  $('#setStyles').innerHTML = Object.entries(KIND_NAMES)
    .map(([t, name]) => {
      const s = setting('eventStyles')?.byKind?.[t] || {},
        icon = s.icon !== undefined ? s.icon : KIND_ICONS[t] || '';
      return `<button class="btn styleBtn" data-t="${t}"><span class="dot" style="--c:${isColor(s.color) ? s.color : KIND_COLORS[t === 'diger' ? '' : t]}"></span>${icon ? esc(icon) + ' ' : ''}${name}</button>`;
    })
    .join('');
}
// wiring, run once by main.ts at startup
export function initEventstyles() {
  $('#setStyles').onclick = async (e) => {
    const t = (e.target as Element).closest<HTMLElement>('[data-t]')?.dataset.t;
    if (!t) return;
    const v = await pickStyle(KIND_NAMES[t], setting('eventStyles')?.byKind?.[t] || {}, {
      c: KIND_COLORS[t === 'diger' ? '' : t],
      i: KIND_ICONS[t] || '',
      name: KIND_NAMES[t],
    });
    if (v) saveStyle('byKind', t, v);
  };
}
