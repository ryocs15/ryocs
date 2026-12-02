import { $, AG_YOK, IKON, SVG, agYok, api, esc, tekrarB, tost } from './core';
import { menu } from './menu';
import { pencere } from './dialog';
import { grup, kartAltMenu } from './clock';
import { gizliMi } from './visibility';
import { HKAT } from './cardoptions';
import { ekYaz } from './extras';
import { A, S, kaydet } from './state';
import { gecisOynat, satirCik, yeniSatirlar } from './tasks';
import { oncesi } from './apps';
import { tasma } from './links';
import { kartAcik } from './cards';
import { setters } from './test';
import type { MenuEntry, MenuItem } from './types';
export const hGizli = (v: string) => (A('kartGizle')?.haber || []).includes('k' + v);
export const haberK = () => {
  const v0 = DIL === 'tr' ? 'gundem' : DIL + '_top',
    k = A('haberKat') ?? v0;
  return HKAT[k] && !hGizli(k) ? k : Object.keys(HKAT).find((v) => !hGizli(v)) || v0;
};
export const rssMi = (k: string) => k === 'sondakika' || /^(en|es|pl)_/.test(k),
  hKaynak = (k: string) =>
    k === 'sondakika'
      ? hbKaynakSay
        ? hbKaynakSay + Ln(' kaynak', ' sources', hbKaynakSay, ' source')
        : L('Son dakika kaynakları', 'Breaking news sources')
      : k.startsWith('en_')
        ? 'BBC News'
        : k.startsWith('es_')
          ? 'El País'
          : k.startsWith('pl_')
            ? 'Polsat News'
            : 'Bundle'; // if the selected tab was hidden, the first visible one
export interface News {
  o?: string;
  b: string;
  l: string;
  k: string;
  lg: string;
  g: string;
  t: string;
  d?: { k: string; l: string; t: string }[];
}
export let haberV: Record<string, News[]> = {},
  haberT: Record<string, number> = {},
  haberHata: Record<string, boolean> = {},
  hbOkundu: string[] = [],
  hbKaynakSay = 0;
try {
  haberT = JSON.parse(localStorage.hbT || '{}');
  hbOkundu = JSON.parse(localStorage.hbOkundu || '[]');
} catch {}
// publication time in ms; a feed that writes Turkish time but labels it GMT (CNN Türk) lands in the future: taken back 3 hours
export function hbZaman(t: unknown) {
  let v = Date.parse(t as string);
  if (isNaN(v))
    v = Date.parse(
      String(t)
        .replace(/\s+Z$/, ' GMT')
        .replace(/\s{2,}/g, ' '),
    );
  if (isNaN(v)) return 0;
  return v > Date.now() + 3e5 ? v - 108e5 : v;
}
export const trtAyir = (s: string, kay = 'TRT Haber'): News[] =>
  [...new DOMParser().parseFromString(s, 'text/xml').querySelectorAll('item')].map((i) => {
    const g = (n: string) => i.querySelector(n)?.textContent!.trim() || '';
    const z = hbZaman(g('pubDate'));
    return {
      b: g('title'),
      l: g('link'),
      k: kay,
      lg: '',
      g: g('imageUrl') || i.getElementsByTagName('media:thumbnail')[0]?.getAttribute('url') || '',
      t: z ? new Date(z).toISOString() : '',
      o: g('description').slice(0, 300),
    };
  });
// Same story from several outlets: the words of 4+ letters of the two headlines, at least half of the shorter one's (and at least 2)
// in common, published within 3 hours. The first outlet stays as the row, the others go to d: [{k, l, t}].
export const HB_BOS = new Set([
  'için',
  'olarak',
  'sonra',
  'kadar',
  'daha',
  'gibi',
  'değil',
  'oldu',
  'yeni',
  'büyük',
  'önce',
  'ilgili',
  'yaptı',
  'dedi',
  'geldi',
]); // in almost every headline
export const hbKelimeler = (b: string) =>
  new Set(
    trK(b)
      .replace(/son dakika|flaş|haberi|açıklama/g, ' ')
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !HB_BOS.has(w)),
  );
export function hbBirlestir(l: News[]) {
  const gruplar: { x: News & { d: { k: string; l: string; t: string }[] }; w: Set<string>; z: number }[] = [];
  for (const x of [...l].sort((a, b) => (hbZaman(a.t) || 0) - (hbZaman(b.t) || 0))) {
    const w = hbKelimeler(x.b),
      t = hbZaman(x.t);
    const g =
      w.size >= 2 &&
      gruplar.find((g) => {
        if (Math.abs((g.z || t) - t) > 108e5) return false;
        let o = 0;
        for (const k of w) if (g.w.has(k)) o++;
        return o >= 2 && o >= Math.min(w.size, g.w.size) / 2;
      });
    if (!g) {
      gruplar.push({ x: { ...x, d: [] }, w, z: t });
      continue;
    }
    if (g.x.k !== x.k && !g.x.d.some((y) => y.k === x.k)) g.x.d.push({ k: x.k, l: x.l, t: x.t });
  }
  return gruplar.map((g) => g.x);
}
// what a row shows once hidden sources are left out: the first outlet that is not hidden; null if all are
export function hbGoster(x: News, gz: string[]) {
  const l = [x, ...(x.d || [])].filter((y) => !gz.includes(y.k));
  return l.length ? { ...x, k: l[0].k, l: l[0].l, d: l.slice(1) } : null;
}
// "New" dot: a story counts as seen once it was on screen while the window was visible; that is taken into account on the next
// refresh (or when the window comes back), so the dot stays for that look. hbGor: {category: seen links (500)}, hbBek: shown, not yet counted.
export let hbGor: Record<string, string[]> = {};
export const hbBek: Record<string, Set<string>> = {};
try {
  hbGor = JSON.parse(localStorage.hbGorulen || '{}') || {};
} catch {}
export const hbGorYaz = () => {
  try {
    localStorage.hbGorulen = JSON.stringify(hbGor);
  } catch {}
};
export function hbIsle(k: string) {
  const b = hbBek[k];
  if (!b?.size) return;
  hbGor[k] = [...b, ...(hbGor[k] || []).filter((u) => !b.has(u))].slice(0, 500);
  hbBek[k] = new Set();
  hbGorYaz();
}
export async function haber(zorla?: boolean) {
  if (!S || !kartAcik('haber')) return;
  const k = haberK(); // no request for a closed card
  for (const b of $('#hKat').children as HTMLCollectionOf<HTMLElement>)
    b.setAttribute('aria-pressed', b.dataset.v === k);
  if (!haberV[k])
    try {
      const o = JSON.parse(localStorage['haber_' + k] || 'null');
      if (o) haberV[k] = o;
    } catch {}
  if (haberV[k]) haberCiz();
  else ekYaz('#haberler', L('<p class="m yuk">Haberler yükleniyor…</p>', '<p class="m yuk">Loading news…</p>'));
  if (!zorla && Date.now() - (haberT[k] || 0) < (k === 'sondakika' ? 18e4 : 9e5)) return; // breaking news 3 min, the others 15 min
  $('#hYenile').classList.add('don');
  const r = await api('/api/haber', { kat: k });
  $('#hYenile').classList.remove('don');
  if (k !== haberK()) return; // the category changed in the meantime
  const l = (
    r.durum !== 'ok'
      ? null
      : k === 'sondakika'
        ? Array.isArray(r.veri) &&
          ((hbKaynakSay = r.veri.length),
          hbBirlestir(r.veri.flatMap((f) => (typeof f?.x === 'string' ? trtAyir(f.x, String(f.k || '')) : []))))
        : rssMi(k)
          ? typeof r.veri === 'string' && trtAyir(r.veri, hKaynak(k))
          : // why any: raw feed entries from the server (title, link, channelName, ... vary by source)
            Array.isArray(r.veri) &&
            r.veri.map((x: any) => ({
              b: String(x.title || ''),
              l: String(x.link || ''),
              k: String(x.channelName || x.channel_name || ''),
              lg: x.channel_logo_src || '',
              g: x.imageLink || '',
              t: /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?$/.test(x.pubDate) ? x.pubDate + 'Z' : x.pubDate || '',
            }))
  ) as News[] | null;
  haberHata[k] = !l?.length;
  if (l?.length) {
    const zt = (x: News) => Date.parse(x.t) || 0;
    l.sort((a, b) => zt(b) - zt(a));
    hbIsle(k); // what was on screen until now counts as seen: only what arrived since gets the dot
    haberT[k] = Date.now();
    haberV[k] = l.slice(0, 30);
    try {
      localStorage['haber_' + k] = JSON.stringify(haberV[k]);
      localStorage.hbT = JSON.stringify(haberT);
    } catch {}
  } else if (!haberV[k])
    return ekYaz(
      '#haberler',
      r.durum === AG_YOK
        ? agYok()
        : `${L('<p class="m">Haberler alınamadı. ', '<p class="m">Could not load the news. ')}${hKaynak(k)}${L(' akışı değişmiş olabilir.</p>', ' feed may have changed.</p>')}${tekrarB()}`,
    );
  haberCiz();
}
// tr-TR lowercasing: İ→i, I→ı; "MAGAZİN" matches "magazin"
export const trK = (s: unknown) => String(s).toLocaleLowerCase(LOC);
export const hbKelime = () =>
  trK(A('haberKelime') || '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
export function haberCiz() {
  const k = haberK(),
    l = haberV[k],
    gz = A('haberGizli') || [],
    kl = hbKelime();
  $('#hbAlt').textContent =
    hKaynak(k) +
    (haberT[k] ? ' · ' + Lf('{0} güncellendi', 'updated {0}', oncesi(haberT[k])) : '') +
    (haberHata[k] && haberV[k] ? L(' · yenilenemedi', ' · could not refresh') : '');
  if (!l) return;
  if (!hbGor[k]) {
    hbGor[k] = l.map((x) => x.l).slice(0, 500);
    hbGorYaz();
  } // first time in this category: nothing is "new"
  const gor = new Set(hbGor[k]);
  if (!gizliMi()) hbBek[k] = new Set(l.map((x) => x.l));
  ekYaz(
    '#haberler',
    l
      .map((y, i) => {
        const x = hbGoster(y, gz);
        if (!x) return '';
        if (kl.length) {
          const m = trK(x.b + ' ' + (x.o || ''));
          if (kl.some((w) => m.includes(w))) return '';
        }
        const t = x.t ? new Date(x.t).getTime() : 0;
        return (
          `<button class="hb${hbOkundu.includes(x.l) ? ' okundu' : ''}" data-h="${i}" title="${esc(x.b)} — ${esc([x.k, ...x.d.map((d) => d.k)].join(', '))}">` +
          (x.lg ? `<img class="hbLogo" src="${esc(x.lg)}" alt="" loading="lazy">` : '') +
          `<span><b>${gor.has(y.l) ? '' : `<i class="hbNokta" role="img" aria-label="${L('yeni', 'new')}"></i>`}${esc(x.b)}</b><small>${esc(x.k)}${x.d.length ? ' +' + x.d.length + (x.d.length > 1 ? Ln(' kaynak', ' sources', x.d.length, ' source') : L(' kaynak', ' source')) : ''}${t ? ' · ' + oncesi(t) : ''}</small></span>` +
          (x.g ? `<img class="hbGorsel" src="${esc(x.g)}" alt="" loading="lazy">` : '') +
          '</button>'
        );
      })
      .join('') ||
      (l.length
        ? `<p class="m">${l.length}${L(' haberin hepsi gizlenen kaynaklara ya da kelimelere takıldı.', ' stories are all hidden by your sources or words.')}</p>`
        : L('<p class="m">Bu kategoride haber yok.</p>', '<p class="m">No news in this category.</p>')),
  );
  yeniSatirlar(
    'haber:' + k,
    [...$('#haberler').querySelectorAll<HTMLElement>('[data-h]')].map((b): [HTMLElement, string] => [
      b,
      l[+b.dataset.h!].l,
    ]),
  );
}
// Saved for later: S.haberKayit = [{b,l,k,t}] (newest first, at most 50); read from the card's menu
export const hbKayitli = (x: { l: string }) => (S.haberKayit || []).some((y) => y.l === x.l);
export function haberMenu(x: number, y: number, h: News) {
  const ok = /^https?:\/\//i.test(h.l);
  if (!ok && !h.k && !S.haberKayit?.length) return; // nothing to offer: no empty menu
  menu(
    x,
    y,
    (
      [
        ok
          ? [
              hbKayitli(h) ? L('Kaydedilenlerden çıkar', 'Remove from saved') : L('Sonra oku', 'Save for later'),
              () => {
                S.haberKayit = hbKayitli(h)
                  ? S.haberKayit.filter((y) => y.l !== h.l)
                  : [{ b: h.b.slice(0, 300), l: h.l, k: h.k, t: Date.now() }, ...(S.haberKayit || [])].slice(0, 50);
                kaydet();
                tost(
                  hbKayitli(h)
                    ? L('Sonra okumak için kaydedildi', 'Saved for later')
                    : L('Kaydedilenlerden çıkarıldı', 'Removed from saved'),
                );
              },
            ]
          : 0,
        ok
          ? [
              L('Bağlantıyı kopyala', 'Copy link'),
              () =>
                navigator.clipboard.writeText(h.l).then(
                  () => tost(L('Bağlantı kopyalandı', 'Link copied')),
                  () => tost(L('Kopyalanamadı', 'Could not copy')),
                ),
            ]
          : 0,
        ...kaynakOgeleri(h),
        h.k ? null : 0,
        h.k ? [h.k + L(' haberlerini gizle', ' – hide its news'), () => hbKaynakGizle(h.k)] : 0,
        S.haberKayit?.length ? null : 0,
        S.haberKayit?.length
          ? [L('Sonra okunacaklar', 'Saved for later') + ` (${S.haberKayit.length})…`, hbKayitPencere]
          : 0,
        null,
        kartAltMenu('haber'),
      ] as MenuEntry[]
    ).filter((o) => o !== 0),
  );
}
// "Open at <source>": up to 2 flat, 3+ in a submenu so the menu stays short
export function kaynakOgeleri(h: News): MenuEntry[] {
  const k = (h.d || []).filter((d) => /^https?:\/\//i.test(d.l)),
    ack = (d: { l: string }) => () => api('/api/open', { url: d.l });
  return k.length > 2
    ? [null, [L('Kaynakta aç', 'Open at source'), k.map((d): MenuItem => [d.k, ack(d)])]]
    : grup(
        L('Kaynakta aç', 'Open at source'),
        ...k.map((d): MenuItem => [L('Kaynakta aç: ', 'Open at ') + d.k, ack(d)]),
      );
}
export function hbKayitPencere() {
  const l = S.haberKayit || [];
  const d = pencere(
    `<div class="ic"><div class="dh"><h1>${L('Sonra okunacaklar', 'Saved for later')}</h1><button class="rb" data-kapat aria-label="${L('Kapat', 'Close')}" title="${L('Kapat (Esc)', 'Close (Esc)')}">${SVG(IKON.kapat)}</button></div>` +
      (l
        .map(
          (x, i) =>
            `<div class="ar"><span>${esc(x.b)}<small>${esc(x.k)}${x.k ? ' · ' : ''}${L('kaydedildi ', 'saved ')}${oncesi(x.t!)}</small></span><div class="grp"><button class="btn k" data-ka="${i}">${L('Aç', 'Open')}</button><button class="btn k tehb" data-ks="${i}">${L('Kaldır', 'Remove')}</button></div></div>`,
        )
        .join('') ||
        `<p class="m">${L('Kaydedilen haber yok. Bir habere sağ tıkla → Sonra oku.', 'Nothing saved. Right-click a story → Save for later.')}</p>`) +
      '</div>',
  );
  d.onclick = (e) => {
    const a = (e.target as HTMLElement).dataset.ka,
      s = (e.target as HTMLElement).dataset.ks;
    if (a !== undefined) {
      const x = l[+a];
      if (/^https?:\/\//i.test(x?.l)) api('/api/open', { url: x.l });
      return;
    }
    if (s !== undefined) {
      S.haberKayit = l.filter((_, i) => i !== +s);
      kaydet();
      hbKayitPencere();
    }
  };
}
// every story of the open category counts as read (the dimmed look); kept to the same 300 as clicks
export function hbTumOkundu() {
  const l = (haberV[haberK()] || []).map((x) => x.l).filter((u) => u && !hbOkundu.includes(u));
  hbOkundu = [...l, ...hbOkundu].slice(0, 300);
  try {
    localStorage.hbOkundu = JSON.stringify(hbOkundu);
  } catch {}
  haberCiz();
}
export function hbKaynakGizle(k: string) {
  const gz = A('haberGizli') || [],
    l = haberV[haberK()] || [];
  satirCik(
    [...$('#haberler').querySelectorAll<HTMLElement>('[data-h]')].filter((b) => {
      const y = l[+b.dataset.h!];
      return y && hbGoster(y, gz)?.k === k;
    }),
    () => hbKaynakGizle2(k),
  );
}
export function hbKaynakGizle2(k: string) {
  S.ayar.haberGizli = [...new Set([...(A('haberGizli') || []), k])];
  kaydet();
  haberCiz();
  tost(k + L(' haberleri gizlendi', ' news hidden'), L('Geri al', 'Undo'), () => {
    S.ayar.haberGizli = (A('haberGizli') || []).filter((x) => x !== k);
    kaydet();
    haberCiz();
  });
}
export const hbSatir = (b: HTMLElement | null) => {
  const y = b && haberV[haberK()]?.[+b.dataset.h!];
  return y && hbGoster(y, A('haberGizli') || []);
};
// wiring, run once by main.ts at startup
export function initNews() {
  // News (Bundle feed through Rust /api/haber): per category in memory and the last fetched in localStorage; refreshed every 15 min.
  // Clicking a row opens the story at its original source in the browser.
  $('#hKat').innerHTML = Object.entries(HKAT)
    .map(([v, ad]) => `<button data-v="${v}">${ad}</button>`)
    .join('');
  tasma($('#hKat'));
  $('#hYenile').onclick = () => {
    $('#haberler').scrollTop = 0;
    haber(true);
  };
  $('#hKat').onclick = (e) => {
    const v = (e.target as HTMLElement).dataset.v;
    if (!v || !S || v === haberK()) return;
    S.ayar.haberKat = v;
    kaydet();
    $('#haberler').scrollTop = 0;
    haber();
    gecisOynat('#haberler');
  };
  $('#haberler').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-h]'),
      x = hbSatir(b);
    if (!x || !/^https?:\/\//i.test(x.l)) return;
    api('/api/open', { url: x.l });
    if (!hbOkundu.includes(x.l)) {
      hbOkundu = [x.l, ...hbOkundu].slice(0, 300);
      try {
        localStorage.hbOkundu = JSON.stringify(hbOkundu);
      } catch {}
      b!.classList.add('okundu');
    }
  };
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  hbGor: (v: typeof hbGor) => (hbGor = v),
  hbOkundu: (v: string[]) => (hbOkundu = v),
});
