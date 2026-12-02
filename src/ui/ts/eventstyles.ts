import { $, IKON, SVG, esc } from './core';
import { kapat, pencere } from './dialog';
import { setUstSon } from './topbar';
import { aralik, evler, tAnahtar, tCache, takvimCiz, takvimler } from './calendar';
import { A, S, kaydet } from './state';
import { detay } from './eventdialog';
import type { CalEvent, CalInfo, DialogEl, EventStyle } from './types';
export const TUR: Record<string, string> = { dogum: '🎂', yildonumu: '💐', onemli: '⭐', tatil: '🎉' };
export const tur = (e: CalEvent) =>
  e.extendedProperties?.private?.ryocs ||
  (e.eventType === 'birthday' || String(e._t).startsWith('addressbook#')
    ? 'dogum'
    : String(e._t).includes('#holiday')
      ? 'tatil'
      : '');
export const tBilgi = (e: CalEvent): Partial<CalInfo> => takvimler.find((t) => t.id === e._t) || {};
// the colour tells the event type (Google's calendar colours did not match the app palette)
export const RENK: Record<string, string> = {
  onemli: '#e9a25b',
  tatil: '#e6c35c',
  dogum: '#e8b4b8',
  yildonumu: '#e8b4b8',
  '': '#8fb996',
};
// Colour/icon chosen by the user: first the event's own (for repeating ones the whole series), then its type's
export const evAnahtar = (e: CalEvent) => e.recurringEventId || e.id;
export const stilAl = (e: CalEvent) => ({ ...A('stil')?.tur?.[tur(e) || 'diger'], ...A('stil')?.ev?.[evAnahtar(e)] });
export const renk = (e: CalEvent) => stilAl(e).c || RENK[tur(e)] || RENK[''];
export const simge = (e: CalEvent) => {
  const s = stilAl(e);
  return s.i !== undefined ? s.i : TUR[tur(e)] || '';
};
export const TUR_AD: Record<string, string> = {
  dogum: L('Doğum günleri', 'Birthdays'),
  yildonumu: L('Yıldönümleri', 'Anniversaries'),
  onemli: L('Önemli tarihler', 'Important dates'),
  tatil: L('Tatiller', 'Holidays'),
  diger: L('Diğer etkinlikler', 'Other events'),
};
export const PALET = [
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
export const SIMGE = [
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
// Colour/icon picker: {c,i} | 'sifir' | null (cancel)
export function stilSec(
  baslik: string,
  s: EventStyle,
  ornek: { c: string; i: string; ad: string },
): Promise<EventStyle | 'sifir' | null> {
  let c = s.c,
    i = s.i;
  const d: DialogEl = pencere(
    `<div class="ic"><div class="dh"><h1>${esc(baslik)}</h1><button class="rb" data-kapat aria-label="${L('Kapat', 'Close')}" title="${L('Kapat (Esc)', 'Close (Esc)')}">${SVG(IKON.kapat)}${L('</button></div>\n    <div class="row onizle"><span class="dot"></span><span></span></div>\n    <h3>Renk</h3><div class="palet">', '</button></div>\n    <div class="row onizle"><span class="dot"></span><span></span></div>\n    <h3>Color</h3><div class="palet">')}${PALET.map((p) => `<button class="renkB" data-c="${p}" style="--c:${p}" aria-label="${L('Renk', 'Color')} ${p}"></button>`).join('')}${L('</div>\n    <h3>Simge</h3><div class="simgeler">', '</div>\n    <h3>Icon</h3><div class="simgeler">')}${SIMGE.map((x) => `<button class="simB" data-i="${x}" aria-label="${x ? L('Simge ', 'Icon ') + x : L('Simge yok', 'No icon')}"${x ? '' : L(' title="Simge yok"', ' title="No icon"')}>${x || '—'}</button>`).join('')}${L('</div>\n    <div class="db"><button class="btn" data-sifir>Varsayılana dön</button><button class="btn ana" data-tamam>Kaydet</button></div></div>', '</div>\n    <div class="db"><button class="btn" data-sifir>Reset to default</button><button class="btn ana" data-tamam>Save</button></div></div>')}`,
  );
  const ciz = () => {
    const r = c || ornek.c,
      sm = i !== undefined ? i : ornek.i;
    d.querySelector<HTMLElement>('.onizle .dot')!.style.setProperty('--c', r);
    d.querySelector('.onizle span:last-child')!.textContent = (sm ? sm + ' ' : '') + ornek.ad;
    for (const b of d.querySelectorAll<HTMLElement>('.renkB')) b.setAttribute('aria-pressed', b.dataset.c === r);
    for (const b of d.querySelectorAll<HTMLElement>('.simB')) b.setAttribute('aria-pressed', b.dataset.i === sm);
  };
  ciz();
  d.querySelector<HTMLElement>('[data-tamam]')!.focus();
  d.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b || b.dataset.kapat !== undefined) return;
    if (b.dataset.c) c = b.dataset.c;
    else if (b.dataset.i !== undefined) i = b.dataset.i;
    else if (b.dataset.sifir !== undefined) return kapat(d, 'sifir');
    else if (b.dataset.tamam !== undefined) return kapat(d, 'ok');
    ciz();
  };
  return new Promise<EventStyle | 'sifir' | null>(
    (t) =>
      (d.bitti = (v) => {
        d.onclick = null;
        t(v === 'ok' ? { c, i } : v === 'sifir' ? 'sifir' : null);
      }),
  );
}
export function stilYaz(alan: 'tur' | 'ev', k: string, v: EventStyle | 'sifir') {
  const st = (S.ayar.stil ??= {});
  const o = (st[alan] ??= {});
  if (v === 'sifir') delete o[k];
  else {
    o[k] = {};
    if (v.c) o[k].c = v.c;
    if (v.i !== undefined) o[k].i = v.i;
  }
  kaydet();
  const a = aralik(),
    c = tCache.get(tAnahtar(a.bas, a.son));
  if (c) takvimCiz(c.r, a.bas, a.son);
  setUstSon('');
  if ($('#ayarlar').open) stilAyarCiz();
}
export async function evStil(e: CalEvent) {
  const ts = A('stil')?.tur?.[tur(e) || 'diger'] || {};
  const v = await stilSec(L('Renk ve simge', 'Color and icon'), A('stil')?.ev?.[evAnahtar(e)] || {}, {
    c: ts.c || RENK[tur(e)] || RENK[''],
    i: ts.i ?? TUR[tur(e)] ?? '',
    ad: e.summary || L('(başlıksız)', '(untitled)'),
  });
  if (v) stilYaz('ev', evAnahtar(e), v);
  const i = evler.findIndex((x) => x.id === e.id && x._t === e._t);
  if (i >= 0) detay(i);
}
export function stilAyarCiz() {
  $('#aStil').innerHTML = Object.entries(TUR_AD)
    .map(([t, ad]) => {
      const s = A('stil')?.tur?.[t] || {},
        sm = s.i !== undefined ? s.i : TUR[t] || '';
      return `<button class="btn stilB" data-t="${t}"><span class="dot" style="--c:${s.c || RENK[t === 'diger' ? '' : t]}"></span>${sm ? sm + ' ' : ''}${ad}</button>`;
    })
    .join('');
}
// wiring, run once by main.ts at startup
export function initEventstyles() {
  $('#aStil').onclick = async (e) => {
    const t = (e.target as Element).closest<HTMLElement>('[data-t]')?.dataset.t;
    if (!t) return;
    const v = await stilSec(TUR_AD[t], A('stil')?.tur?.[t] || {}, {
      c: RENK[t === 'diger' ? '' : t],
      i: TUR[t] || '',
      ad: TUR_AD[t],
    });
    if (v) stilYaz('tur', t, v);
  };
}
