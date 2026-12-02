import type { CalEvent, DateN, Field } from './types';
import { $, IKON, SVG, api, esc, gunStr, offTarih, saat, saat24, tost } from './core';
import { kapat, pencere, sor } from './dialog';
import { ekTazele } from './extras';
import { etkAd, evGunde, evler, gunleri, izgara, secili, setSecili, surecYazi, takvimYenile, zaman } from './calendar';
import { TUR, evStil, renk, tBilgi } from './eventstyles';
export function formCiz() {
  const f = $('#etk');
  if (!f) return;
  // events of the selected day (past days included): click opens details; the new event form is below
  const sg = secili && gunStr(secili),
    gunun = secili ? evler.map((e, i): [CalEvent, number] => [e, i]).filter(([e]) => evGunde(e, sg!)) : [];
  f.innerHTML = secili
    ? `<p class="m">${secili.toLocaleDateString(LOC, { day: 'numeric', month: 'long', weekday: 'long' })}${gunun.length ? '' : L(' · etkinlik yok', ' · no events')}</p>` +
      gunun
        .map(
          ([e, i]) =>
            `<div class="row" data-e="${i}" tabindex="0" role="button" aria-label="${esc(etkAd(e))}${L(' ayrıntıları"><span class="dot" style="--c:', ' details"><span class="dot" style="--c:')}${esc(renk(e))}"></span><span title="${esc(etkAd(e))}">${esc(etkAd(e))}</span><small>${e.start.dateTime ? saat(zaman(e)) : gunleri(e).length > 1 ? surecYazi(e) : L('tüm gün', 'all day')}</small></div>`,
        )
        .join('') +
      `${L('<p class="m">Yeni etkinlik</p>\n      <input class="in" id="etkAd" placeholder="Başlık" aria-label="Etkinlik başlığı" maxlength="200">\n      <input class="in" id="etkSaat" type="time" aria-label="Saat (boşsa tüm gün)" title="Saat (boşsa tüm gün)">\n      <button class="btn" id="etkEkle">Ekle</button>', '<p class="m">New event</p>\n      <input class="in" id="etkAd" placeholder="Title" aria-label="Event title" maxlength="200">\n      <input class="in" id="etkSaat" type="time" aria-label="Time (empty for all day)" title="Time (empty for all day)">\n      <button class="btn" id="etkEkle">Add</button>')}`
    : L(
        '<p class="m">Etkinlikler için takvimde bir güne tıklayın.</p>',
        '<p class="m">Click a day in the calendar to see its events.</p>',
      );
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
      ? `${uz(gs[0])} – ${uz(gs.at(-1)!)} · ${gs.length}${Ln(' gün', ' days', gs.length, ' day')}`
      : e.start.dateTime
        ? `${gun}, ${saat(z)}${bit ? ' – ' + saat(bit) : ''}`
        : `${gun}${L(' · tüm gün', ' · all day')}`) +
    (e.recurringEventId ? L(' · tekrarlanan', ' · repeating') : '') +
    (tb.ad ? ' · ' + tb.ad : '');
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
    tb.yaz === false
      ? ''
      : e.recurringEventId
        ? L(
            '<button class="btn tehb" data-sil="tek">Yalnızca bunu sil</button><button class="btn tehb" data-sil="seri">Tüm tekrarları sil</button>',
            '<button class="btn tehb" data-sil="tek">Delete only this</button><button class="btn tehb" data-sil="seri">Delete all repeats</button>',
          )
        : L(
            '<button class="btn tehb" data-sil="tek">Sil</button>',
            '<button class="btn tehb" data-sil="tek">Delete</button>',
          );
  const d =
    pencere(`<div class="ic"><div class="dh"><h1>${esc(etkAd(e))}</h1><button class="rb" data-kapat aria-label="${L('Kapat', 'Close')}" title="${L('Kapat (Esc)', 'Close (Esc)')}">${SVG(IKON.kapat)}</button></div>
    <p class="m">${esc(ne)}</p>${e.location ? `<p class="m">${L('Yer', 'Place')}: ${esc(e.location)}</p>` : ''}${acik.trim() ? `<div class="aciklama">${esc(acik.trim())}</div>` : ''}
    <div class="db">${meet ? `<button class="btn ana" id="eMeet">${L('Toplantıya katıl', 'Join the meeting')}</button>` : ''}${harita ? `<button class="btn" id="eHarita">${L('Haritada aç', 'Open in Maps')}</button>` : ''}${tb.yaz === false ? '' : L('<button class="btn" id="eDuz">Düzenle</button>', '<button class="btn" id="eDuz">Edit</button>')}<button class="btn" id="eStil"><span class="dot" style="--c:${esc(renk(e))}${L('"></span>Renk ve simge</button>', '"></span>Color and icon</button>')}${e.htmlLink ? L('<button class="btn" id="eAc">Google Takvim’de aç</button>', '<button class="btn" id="eAc">Open in Google Calendar</button>') : ''}${sil}</div></div>`);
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
      b.textContent = L('Kalıcı olarak silinsin mi? Tekrar tıkla', 'Delete permanently? Click again');
      return;
    } // Google has no undo
    b.disabled = true;
    const r = await api('/api/calendar/delete', {
      takvim: e._t,
      id: b.dataset.sil === 'seri' ? e.recurringEventId : e.id,
    });
    if (r.durum !== 'ok') {
      b.disabled = false;
      return tost(L('Silinemedi: ', 'Could not delete: ') + String(r.durum).slice(0, 120));
    }
    kapat(d);
    tost(
      b.dataset.sil === 'seri'
        ? L('Tüm tekrarlar silindi', 'All repeats deleted')
        : L('Etkinlik silindi', 'Event deleted'),
    );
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
    { ad: L('Başlık', 'Title'), v: e.summary || '', zorunlu: 1 },
    { ad: L('Tarih', 'Date'), tip: 'date', v: gunStr(z), zorunlu: 1 },
    { ad: L('Saat (boşsa tüm gün)', 'Time (empty for all day)'), tip: 'time', v: tum ? '' : saat24(z) },
  ];
  if (e.recurringEventId)
    alan.push({
      ad: L('Değişiklik', 'Apply to'),
      secenek: {
        tek: L('Yalnızca bu', 'Only this one'),
        seri: L('Tüm tekrarlar (yalnız başlık)', 'All repeats (title only)'),
      },
      v: 'tek',
    });
  const v = await sor(L('Etkinliği düzenle', 'Edit event'), alan, L('Kaydet', 'Save'));
  if (!v || !v[0]) return;
  const [ad, tarih, st, kapsam] = v,
    g: Record<string, unknown> = {
      takvim: e._t,
      id: kapsam === 'seri' ? e.recurringEventId : e.id,
      summary: ad.slice(0, 300),
    };
  if (kapsam !== 'seri' && /^\d{4}-\d\d-\d\d$/.test(tarih)) {
    if (st) {
      const [h, m] = st.split(':'),
        b = new Date(tarih + 'T00:00');
      b.setHours(+h, +m, 0, 0);
      g.start = { dateTime: offTarih(b), date: null };
      g.end = { dateTime: offTarih(new Date(b.getTime() + (dk || 60) * 6e4)), date: null };
    } else {
      const s = new Date(tarih + 'T00:00');
      s.setDate(s.getDate() + (tum ? gun : 1));
      g.start = { date: tarih, dateTime: null };
      g.end = { date: gunStr(s), dateTime: null };
    }
  }
  const r = await api('/api/calendar/edit', g);
  if (r.durum !== 'ok') return tost(L('Kaydedilemedi: ', 'Could not save: ') + String(r.durum).slice(0, 120));
  tost(L('Etkinlik güncellendi', 'Event updated'));
  takvimYenile();
}
// Birthday, anniversary or important day: added to Google as an all-day event that repeats every year
export async function onemliEkle(gun?: string | null) {
  const v = await sor(
    L('Önemli tarih ekle', 'Add important date'),
    [
      {
        ad: L('Tür', 'Type'),
        secenek: {
          dogum: L('🎂 Doğum günü', '🎂 Birthday'),
          yildonumu: L('💐 Yıldönümü', '💐 Anniversary'),
          onemli: L('⭐ Önemli gün', '⭐ Important day'),
        },
        v: 'dogum',
      },
      { ad: L('Kim / ne', 'Who / what'), zorunlu: 1, ipucu: L('ör. Ayşe', 'e.g. Alex') },
      {
        ad: L(
          'Tarih (doğum ya da başlangıç yılını biliyorsan onu seç; yaş otomatik hesaplanır)',
          'Date (if you know the birth or start year, pick it; the age is calculated automatically)',
        ),
        tip: 'date',
        v: gun || gunStr(new Date()),
        zorunlu: 1,
      },
      {
        ad: L('Tekrar', 'Repeat'),
        secenek: { yil: L('Her yıl', 'Every year'), bir: L('Yalnızca bir kez', 'Only once') },
        v: 'yil',
      },
    ],
    L('Ekle', 'Add'),
  );
  if (!v) return;
  const [t, ad, tarih, tek] = v;
  if (!ad || !/^\d{4}-\d{2}-\d{2}$/.test(tarih)) return tost(L('Ad ve tarih gerekli', 'Name and date are required'));
  const d = new Date(tarih + 'T00:00'),
    s = new Date(d);
  s.setDate(s.getDate() + 1);
  const baslik =
    t === 'dogum'
      ? L('Doğum günü: ', 'Birthday: ') + ad
      : t === 'yildonumu'
        ? L('Yıldönümü: ', 'Anniversary: ') + ad
        : ad;
  const r = await api('/api/calendar/add', {
    summary: baslik.slice(0, 200),
    start: { date: tarih },
    end: { date: gunStr(s) },
    yillik: tek === 'yil',
    tur: t,
    yil: d.getFullYear(),
  });
  if (r.durum !== 'ok') return tost(L('Eklenemedi: ', 'Could not add: ') + String(r.durum).slice(0, 120));
  tost(TUR[t] + ' ' + ad + L(' eklendi', ' added') + (tek === 'yil' ? L(' (her yıl)', ' (every year)') : ''));
  takvimYenile();
}
// wiring, run once by main.ts at startup
export function initEventdialog() {
  $('#olay').addEventListener('click', async (e) => {
    const row = (e.target as Element).closest<HTMLElement>('[data-e]');
    if (row) return detay(+row.dataset.e!);
    if ((e.target as HTMLElement).id === 'onemliEkle') return onemliEkle(secili && gunStr(secili));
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
      start = { dateTime: offTarih(b) };
      end = { dateTime: offTarih(s) };
    } else {
      const s = new Date(secili!);
      s.setDate(s.getDate() + 1);
      start = { date: gunStr(secili!) };
      end = { date: gunStr(s) };
    }
    (e.target as HTMLButtonElement).disabled = true;
    const r = await api('/api/calendar/add', { summary: ad, start, end });
    if (r.durum !== 'ok') {
      (e.target as HTMLButtonElement).disabled = false;
      return tost(L('Eklenemedi: ', 'Could not add: ') + String(r.durum).slice(0, 120));
    }
    tost(L('Etkinlik eklendi', 'Event added'));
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
