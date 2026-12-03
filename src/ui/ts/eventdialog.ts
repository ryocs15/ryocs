import type { CalEvent, DateN, Field } from './types';
import { $, ICONS, SVG, api, esc, dayStr, offsetIso, formatTime, time24, toast } from './core';
import { kapat, pencere, sor } from './dialog';
import { ekTazele } from './extras';
import { etkAd, evGunde, evler, gunleri, izgara, secili, setSecili, surecYazi, takvimYenile, zaman } from './calendar';
import { TUR, evStil, renk, tBilgi } from './eventstyles';
export function formCiz() {
  const f = $('#etk');
  if (!f) return;
  // events of the selected day (past days included): click opens details; the new event form is below
  const sg = secili && dayStr(secili),
    gunun = secili ? evler.map((e, i): [CalEvent, number] => [e, i]).filter(([e]) => evGunde(e, sg!)) : [];
  f.innerHTML = secili
    ? `<p class="m">${secili.toLocaleDateString(LOC, { day: 'numeric', month: 'long', weekday: 'long' })}${gunun.length ? '' : L(' · no events')}</p>` +
      gunun
        .map(
          ([e, i]) =>
            `<div class="row" data-e="${i}" tabindex="0" role="button" aria-label="${esc(etkAd(e))}${L(' details"><span class="dot" style="--c:')}${esc(renk(e))}"></span><span title="${esc(etkAd(e))}">${esc(etkAd(e))}</span><small>${e.start.dateTime ? formatTime(zaman(e)) : gunleri(e).length > 1 ? surecYazi(e) : L('all day')}</small></div>`,
        )
        .join('') +
      `${L('<p class="m">New event</p>\n      <input class="in" id="etkAd" placeholder="Title" aria-label="Event title" maxlength="200">\n      <input class="in" id="etkSaat" type="time" aria-label="Time (empty for all day)" title="Time (empty for all day)">\n      <button class="btn" id="etkEkle">Add</button>')}`
    : L('<p class="m">Click a day in the calendar to see its events.</p>');
  ekTazele('#olay'); // when the form opens, the extra below makes room
}
export function detay(i: number) {
  const e = evler[i];
  if (!e) return;
  const tb = tBilgi(e),
    z = zaman(e),
    bit = e.end && new Date(e.end.dateTime || e.end.date + 'T00:00'),
    gun = z.toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' });
  const gs = gunleri(e),
    uz = (d: string) =>
      new Date(d + 'T00:00').toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' });
  const ne =
    (gs.length > 1 && !e.start.dateTime
      ? `${uz(gs[0])} – ${uz(gs.at(-1)!)} · ${gs.length}${Ln(' days', gs.length, ' day')}`
      : e.start.dateTime
        ? `${gun}, ${formatTime(z)}${bit ? ' – ' + formatTime(bit) : ''}`
        : `${gun}${L(' · all day')}`) +
    (e.recurringEventId ? L(' · repeating') : '') +
    (tb.name ? ' · ' + tb.name : '');
  // video meeting (Google Meet or another conference link) and the place on a map: only https links are offered
  const meet = [
    e.hangoutLink,
    ...(e.conferenceData?.entryPoints || []).filter((p) => p.entryPointType === 'video').map((p) => p.uri),
  ].find((u) => /^https:\/\//.test(u || ''));
  const harita = e.location ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(e.location) : '';
  const acik = (e.description || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .slice(0, 2000); // Google descriptions may be HTML
  const sil =
    tb.writable === false
      ? ''
      : e.recurringEventId
        ? L(
            '<button class="btn tehb" data-sil="tek">Delete only this</button><button class="btn tehb" data-sil="seri">Delete all repeats</button>',
          )
        : L('<button class="btn tehb" data-sil="tek">Delete</button>');
  const d =
    pencere(`<div class="ic"><div class="dh"><h1>${esc(etkAd(e))}</h1><button class="rb" data-kapat aria-label="${L('Close')}" title="${L('Close (Esc)')}">${SVG(ICONS.kapat)}</button></div>
    <p class="m">${esc(ne)}</p>${e.location ? `<p class="m">${L('Place')}: ${esc(e.location)}</p>` : ''}${acik.trim() ? `<div class="aciklama">${esc(acik.trim())}</div>` : ''}
    <div class="db">${meet ? `<button class="btn ana" id="eMeet">${L('Join the meeting')}</button>` : ''}${harita ? `<button class="btn" id="eHarita">${L('Open in Maps')}</button>` : ''}${tb.writable === false ? '' : L('<button class="btn" id="eDuz">Edit</button>')}<button class="btn" id="eStil"><span class="dot" style="--c:${esc(renk(e))}${L('"></span>Color and icon</button>')}${e.htmlLink ? L('<button class="btn" id="eAc">Open in Google Calendar</button>') : ''}${sil}</div></div>`);
  d.querySelector<HTMLElement>('[data-kapat]')!.focus();
  d.querySelector<HTMLElement>('#eStil')!.onclick = () => evStil(e);
  d.querySelector('#eDuz')?.addEventListener('click', () => etkDuzenle(e));
  d.querySelector('#eAc')?.addEventListener('click', () => api('/api/open', { url: e.htmlLink }));
  d.querySelector('#eMeet')?.addEventListener('click', () => api('/api/open', { url: meet }));
  d.querySelector('#eHarita')?.addEventListener('click', () => api('/api/open', { url: harita }));
  d.querySelector<HTMLElement>('.db')!.addEventListener('click', async (ev) => {
    const b = (ev.target as Element).closest<HTMLButtonElement>('[data-sil]');
    if (!b) return;
    if (!b.dataset.onay) {
      b.dataset.onay = 1 as unknown as string;
      b.textContent = L('Delete permanently? Click again');
      return;
    } // Google has no undo
    b.disabled = true;
    const r = await api('/api/calendar/delete', {
      calendar: e._t,
      id: b.dataset.sil === 'seri' ? e.recurringEventId : e.id,
    });
    if (r.status !== 'ok') {
      b.disabled = false;
      return toast(L('Could not delete: ') + String(r.status).slice(0, 120));
    }
    kapat(d);
    toast(b.dataset.sil === 'seri' ? L('All repeats deleted') : L('Event deleted'));
    takvimYenile();
  });
}
// Edit title, date and time. The duration stays the same (all-day: the number of days). A repeating event: "only this" changes the
// date too; "all repeats" changes the title only (moving a whole series is done in Google Calendar).
export async function etkDuzenle(e: CalEvent) {
  const tum = !e.start.dateTime,
    z = zaman(e),
    gun = gunleri(e).length,
    dk = tum
      ? 0
      : Math.max(
          15,
          Math.round(
            (((e.end?.dateTime ? new Date(e.end.dateTime) : new Date(z.getTime() + 36e5)) as DateN) - z) / 6e4,
          ),
        );
  const alan: Field[] = [
    { ad: L('Title'), v: e.summary || '', zorunlu: 1 },
    { ad: L('Date'), tip: 'date', v: dayStr(z), zorunlu: 1 },
    { ad: L('Time (empty for all day)'), tip: 'time', v: tum ? '' : time24(z) },
  ];
  if (e.recurringEventId)
    alan.push({
      ad: L('Apply to'),
      secenek: {
        tek: L('Only this one'),
        seri: L('All repeats (title only)'),
      },
      v: 'tek',
    });
  const v = await sor(L('Edit event'), alan, L('Save'));
  if (!v || !v[0]) return;
  const [ad, tarih, st, kapsam] = v,
    g: Record<string, unknown> = {
      calendar: e._t,
      id: kapsam === 'seri' ? e.recurringEventId : e.id,
      summary: ad.slice(0, 300),
    };
  if (kapsam !== 'seri' && /^\d{4}-\d\d-\d\d$/.test(tarih)) {
    if (st) {
      const [h, m] = st.split(':'),
        b = new Date(tarih + 'T00:00');
      b.setHours(+h, +m, 0, 0);
      g.start = { dateTime: offsetIso(b), date: null };
      g.end = { dateTime: offsetIso(new Date(b.getTime() + (dk || 60) * 6e4)), date: null };
    } else {
      const s = new Date(tarih + 'T00:00');
      s.setDate(s.getDate() + (tum ? gun : 1));
      g.start = { date: tarih, dateTime: null };
      g.end = { date: dayStr(s), dateTime: null };
    }
  }
  const r = await api('/api/calendar/edit', g);
  if (r.status !== 'ok') return toast(L('Could not save: ') + String(r.status).slice(0, 120));
  toast(L('Event updated'));
  takvimYenile();
}
// Birthday, anniversary or important day: added to Google as an all-day event that repeats every year
export async function onemliEkle(gun?: string | null) {
  const v = await sor(
    L('Add important date'),
    [
      {
        ad: L('Type'),
        secenek: {
          dogum: L('🎂 Birthday'),
          yildonumu: L('💐 Anniversary'),
          onemli: L('⭐ Important day'),
        },
        v: 'dogum',
      },
      { ad: L('Who / what'), zorunlu: 1, ipucu: L('e.g. Alex') },
      {
        ad: L('Date (if you know the birth or start year, pick it; the age is calculated automatically)'),
        tip: 'date',
        v: gun || dayStr(new Date()),
        zorunlu: 1,
      },
      {
        ad: L('Repeat'),
        secenek: { yil: L('Every year'), bir: L('Only once') },
        v: 'yil',
      },
    ],
    L('Add'),
  );
  if (!v) return;
  const [t, ad, tarih, tek] = v;
  if (!ad || !/^\d{4}-\d{2}-\d{2}$/.test(tarih)) return toast(L('Name and date are required'));
  const d = new Date(tarih + 'T00:00'),
    s = new Date(d);
  s.setDate(s.getDate() + 1);
  const baslik = t === 'dogum' ? L('Birthday: ') + ad : t === 'yildonumu' ? L('Anniversary: ') + ad : ad;
  const r = await api('/api/calendar/add', {
    summary: baslik.slice(0, 200),
    start: { date: tarih },
    end: { date: dayStr(s) },
    yearly: tek === 'yil',
    kind: t,
    year: d.getFullYear(),
  });
  if (r.status !== 'ok') return toast(L('Could not add: ') + String(r.status).slice(0, 120));
  toast(TUR[t] + ' ' + ad + L(' added') + (tek === 'yil' ? L(' (every year)') : ''));
  takvimYenile();
}
// wiring, run once by main.ts at startup
export function initEventdialog() {
  $('#olay').addEventListener('click', async (e) => {
    const row = (e.target as Element).closest<HTMLElement>('[data-e]');
    if (row) return detay(+row.dataset.e!);
    if ((e.target as HTMLElement).id === 'onemliEkle') return onemliEkle(secili && dayStr(secili));
    if ((e.target as HTMLElement).id !== 'etkEkle') return;
    const ad = $<HTMLInputElement>('#etkAd')!.value.trim(),
      st = $<HTMLInputElement>('#etkSaat')!.value;
    if (!ad) return $('#etkAd')!.focus();
    let start: Record<string, string>, end: Record<string, string>;
    if (st) {
      const [h, m] = st.split(':'),
        b = new Date(secili!);
      b.setHours(+h, +m, 0, 0);
      const s = new Date(b.getTime() + 36e5);
      start = { dateTime: offsetIso(b) };
      end = { dateTime: offsetIso(s) };
    } else {
      const s = new Date(secili!);
      s.setDate(s.getDate() + 1);
      start = { date: dayStr(secili!) };
      end = { date: dayStr(s) };
    }
    (e.target as HTMLButtonElement).disabled = true;
    const r = await api('/api/calendar/add', { summary: ad, start, end });
    if (r.status !== 'ok') {
      (e.target as HTMLButtonElement).disabled = false;
      return toast(L('Could not add: ') + String(r.status).slice(0, 120));
    }
    toast(L('Event added'));
    setSecili(null);
    (document.activeElement as HTMLElement).blur();
    takvimYenile();
  });
  $('#olay').addEventListener('keydown', (e) => {
    if ((e.target as HTMLElement).id === 'etkAd' && e.key === 'Enter') $('#etkEkle')!.click();
    if (e.key === 'Enter' && (e.target as HTMLElement).dataset.e !== undefined)
      detay(+(e.target as HTMLElement).dataset.e!);
    if (e.key === 'Escape' && secili) {
      setSecili(null);
      izgara();
      formCiz();
    }
  });
}
