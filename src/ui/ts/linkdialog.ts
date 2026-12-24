import { $, ICONS, SVG, api, esc, toast } from './core';
import { calendars, reloadCalendar } from './calendar';
import { askForm, closeDialog, openWindow } from './dialog';
import { drawSettings } from './settings';
// The quick way to one's own calendar: its private address, pasted once (kept encrypted by the server, never shown again)
const GOOGLE_SETTINGS = 'https://calendar.google.com/calendar/u/0/r/settings',
  FIRST_COLOR = '#8fb996';
export interface CalendarLink {
  id: string;
  name: string;
  color: string;
  google: boolean;
}
export function addLinkWindow() {
  const step = (t: string, more = '') => `<li><span>${t}</span>${more}</li>`,
    d = openWindow(
      `<form class="inner linkForm"><div class="dh"><h1>${L('Show my calendar')}</h1><button class="rb" type="button" data-close aria-label="${L('Close')}" title="${L('Close (Esc)')}">${SVG(ICONS.close)}</button></div>` +
        `<ol class="steps">${step(L('Open the settings of Google Calendar.'), `<button type="button" class="btn k" data-ac title="${L('Open in browser')}">${L('Open ↗')}</button>`)}${step(L('On the left, choose your calendar.'))}${step(L('Under “Integrate calendar”, copy the “Secret address in iCal format”. If it is not there, your work or school may have turned it off.'))}</ol>` +
        `<label>${L('Link')}<input class="in" name="url" required maxlength="2000" autocomplete="off" spellcheck="false" placeholder="https://…/basic.ics"></label>` +
        `<label>${L('Name')}<input class="in" name="name" maxlength="60" autocomplete="off" placeholder="${L('empty: the calendar’s own name')}"></label>` +
        `<label>${L('Color')}<input class="swatch" name="color" type="color" value="${FIRST_COLOR}"></label>` +
        `<p class="m small">${L('View only. Links from Outlook, Apple and others work too. Anyone who has this link can read the calendar; RYOCS keeps it encrypted on this PC.')}</p>` +
        `<p class="errorText" role="alert"></p><div class="db"><button class="btn" type="button" data-close>${L('Cancel')}</button><button class="btn primary">${L('Add')}</button></div></form>`,
      true,
    ),
    f = d.firstChild as HTMLFormElement,
    field = (n: string) => f.querySelector<HTMLInputElement>(`[name=${n}]`)!,
    button = f.querySelector<HTMLButtonElement>('.primary')!,
    showError = (t: string) => (f.querySelector('.errorText')!.textContent = t);
  field('url').focus();
  f.querySelector<HTMLElement>('[data-ac]')!.onclick = () => api('/api/open', { url: GOOGLE_SETTINGS });
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (button.disabled) return;
    const url = field('url').value.trim();
    if (/^https:\/\/calendar\.google\.com\/calendar\/(?!ical\/)/i.test(url))
      return showError(L('This is the calendar’s web page. Copy the secret address in iCal format instead.'));
    button.disabled = true;
    showError('');
    const r = await api('/api/calendar/links/add', {
      url,
      name: field('name').value.trim(),
      color: field('color').value,
    });
    button.disabled = false;
    const cancelled = !f.isConnected || !d.open;
    if (r.status !== 'ok') return cancelled ? undefined : showError(String(r.status).slice(0, 200));
    if (cancelled) return void api('/api/calendar/links/change', { id: r.data.id, remove: true });
    closeDialog(d);
    toast(`${r.data.name}${L(' added')}`);
    linksChanged();
  };
}
function linksChanged() {
  const draw = () => {
    if ($('#settings').open) drawSettings();
  };
  draw();
  reloadCalendar().then(draw); // only then is it known which Google links are shown
}
let shown: CalendarLink[] = [];
// Settings → Accounts
export function drawCalendarLinks(l: CalendarLink[], googleOk: boolean) {
  shown = l;
  $('#setCalendarLinks').innerHTML = l
    .map(
      (x) =>
        `<div class="setRow nested"><span><span class="dot" style="--c:${esc(x.color)}"></span>${esc(x.name)}${x.google && googleOk && !calendars.some((c) => c.id === x.id) ? `<small>${L('not needed while Google is connected')}</small>` : ''}</span><div class="grp"><button class="btn" data-linkedit="${esc(x.id)}" aria-label="${L('Edit')}: ${esc(x.name)}">${L('Edit')}</button><button class="btn" data-linkremove="${esc(x.id)}" aria-label="${L('Remove')}: ${esc(x.name)}">${L('Remove')}</button></div></div>`,
    )
    .join('');
}
async function changeLink(b: HTMLElement) {
  const remove = b.dataset.linkremove,
    x = shown.find((k) => k.id === (remove || b.dataset.linkedit));
  if (!x) return;
  const v = remove
    ? await askForm(
        L('Remove this calendar?'),
        [],
        L('Remove'),
        L('Only RYOCS stops showing it; the calendar itself stays. To show it again you need its link.'),
        true,
      )
    : await askForm(L('Calendar'), [
        { label: L('Name'), v: x.name, required: 1 },
        { label: L('Color'), type: 'color', v: x.color },
      ]);
  if (!v) return;
  const r = await api(
    '/api/calendar/links/change',
    remove ? { id: x.id, remove: true } : { id: x.id, name: v[0], color: v[1] },
  );
  if (r.status !== 'ok') toast(String(r.status).slice(0, 200));
  linksChanged();
}
// wiring, run once by main.ts at startup
export function initLinkdialog() {
  $('#b_link').onclick = () => addLinkWindow();
  $('#setCalendarLinks').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-linkedit],[data-linkremove]');
    if (b) changeLink(b);
  };
}
