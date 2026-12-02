import { $, AG_YOK, IKON, K, SVG, api, esc, tost } from './core';
import { menu } from './menu';
import { sor } from './dialog';
import { ayGit, gBagli, izgara, secili, setSecili } from './calendar';
import { S, kaydet } from './state';
import { sekme } from './tasks';
import { formCiz, onemliEkle } from './eventdialog';
import { setters } from './test';
import type { Link } from './types';

// Quick links
// Site icons: fetched once per host by Rust from the site itself and kept in localStorage; a failed host is tried again after a day.
// The letter stays under the icon and shows if there is no icon or the image cannot be drawn.
export let FAV: Record<string, { v: string; t: number }> = {};
try {
  FAV = JSON.parse(localStorage.fav || '{}');
} catch {}
export const favHost = (u: string) => {
    try {
      const x = new URL(u);
      return /^https?:$/.test(x.protocol) ? x.host : '';
    } catch {
      return '';
    }
  },
  favSor = new Set();
export function linkCiz() {
  $('#linkler').innerHTML =
    S.links
      .map((l, i) => {
        const f = FAV[favHost(l.u)]?.v;
        return `<button class="rb" data-l="${i}" title="${esc(l.a)} — ${esc(l.u)}" aria-label="${esc(l.a)}${L(' aç">', ' open">')}${f ? `<img src="${esc(f)}" alt="" onerror="this.remove()">` : ''}<span>${esc((l.a[0] || '?').toLocaleUpperCase(LOC))}</span></button>`;
      })
      .join('') +
    `<button class="rb" data-l="+" title="${L('Hızlı ekle', 'Quick add')}" aria-label="${L('Hızlı ekle', 'Quick add')}" aria-haspopup="menu">${SVG(IKON.arti)}</button>`;
  tasma($('#linkler'));
  for (const l of S.links) {
    const h = favHost(l.u),
      o = FAV[h];
    if (!h || favSor.has(h) || (o && (o.v || Date.now() - o.t < 864e5))) continue;
    favSor.add(h);
    api('/api/favicon?u=' + encodeURIComponent(l.u)).then((r) => {
      const v =
        r.durum === 'ok' && typeof r.veri === 'string' && r.veri.startsWith('data:image/') && r.veri.length < 2e5
          ? r.veri
          : '';
      if (r.durum === AG_YOK) return favSor.delete(h); // offline: try again next time
      FAV[h] = { v, t: Date.now() };
      try {
        localStorage.fav = JSON.stringify(FAV);
      } catch {}
      if (v) linkCiz();
    });
  }
}
export const tasma = (l: HTMLElement) =>
  l.classList.toggle('tasar', l.scrollWidth > l.clientWidth + 1 && l.scrollLeft + l.clientWidth < l.scrollWidth - 2);
// a ResizeObserver also catches a card resized by hand, not only the window
export const tasmaRO = new ResizeObserver((l) => l.forEach((e) => tasma(e.target as HTMLElement)));
export async function linkDuzenle(i: number) {
  const l: Partial<Link> = S.links[i] || {},
    v = await sor(
      l.a ? L('Bağlantıyı düzenle', 'Edit link') : L('Bağlantı ekle', 'Add link'),
      [
        { ad: L('Ad', 'Name'), v: l.a, zorunlu: 1, ipucu: L('Posta', 'Mail') },
        { ad: L('Adres', 'Address'), v: l.u, zorunlu: 1, ipucu: 'mail.google.com' },
      ],
      l.a ? L('Kaydet', 'Save') : L('Ekle', 'Add'),
    );
  if (!v || !v[0] || !v[1]) return;
  const yeni = { a: v[0], u: /^https?:\/\//i.test(v[1]) ? v[1] : 'https://' + v[1] };
  if (l.a) S.links[i] = yeni;
  else S.links.push(yeni);
  linkCiz();
  kaydet();
}
export const linkAc = (i: number) =>
  api('/api/open', { url: S.links[i].u }).then((r) => {
    if (r.durum !== 'ok') tost(String(r.durum).slice(0, 120));
  });
export const linkMenu = (x: number, y: number, i: number) =>
  menu(x, y, [
    [L('Aç', 'Open'), () => linkAc(i)],
    [L('Düzenle…', 'Edit…'), () => linkDuzenle(i)],
    null,
    [
      L('Sil', 'Delete'),
      () => {
        const l = S.links.splice(i, 1)[0];
        linkCiz();
        kaydet();
        tost(`"${l.a}" ${L('silindi', 'deleted')}`, L('Geri al', 'Undo'), () => {
          S.links.splice(i, 0, l);
          linkCiz();
          kaydet();
        });
      },
      'teh',
    ],
  ]);
// Smooth scrolling: one mouse wheel step glides over a few frames instead of jumping at once.
// Small touchpad steps and disabled animation (Settings / reduced motion in the system) are left as they are.
export let kay: { el: HTMLElement; p: 'scrollLeft' | 'scrollTop'; h: number; raf: number } | null = null;
export function yumusak(el: HTMLElement, yatay: boolean, px: number) {
  const p = yatay ? 'scrollLeft' : 'scrollTop',
    max = yatay ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight;
  if (K.dataset.anim === 'off' || Math.abs(px) < 50) {
    el[p] += px;
    return;
  }
  if (kay?.el !== el || kay.p !== p || !kay.raf) {
    if (kay?.raf) cancelAnimationFrame(kay.raf);
    kay = { el, p, h: el[p], raf: 0 };
  }
  kay!.h = Math.max(0, Math.min(max, kay!.h + px)); // consecutive steps are added to the target
  const k = kay!,
    adim = () => {
      const d = k.h - el[p],
        o = el[p];
      if (Math.abs(d) < 1) return (k.raf = 0);
      el[p] += Math.sign(d) * Math.max(1, Math.abs(d) * 0.22);
      k.raf = el[p] === o ? 0 : requestAnimationFrame(adim);
    }; // stop if it does not move: no endless loop
  if (!k.raf) k.raf = requestAnimationFrame(adim);
}
// wiring, run once by main.ts at startup
export function initLinks() {
  for (const s of ['#linkler', '#hKat']) {
    tasmaRO.observe($(s)!);
    $(s)!.addEventListener('scroll', (e) => tasma(e.currentTarget as HTMLElement));
  }
  for (const s of ['#linkler', '#nsek', '#hKat'])
    $(s)!.addEventListener(
      'wheel',
      (e) => {
        const el = e.currentTarget as HTMLElement;
        if (el.scrollWidth > el.clientWidth && e.deltaY) {
          yumusak(el, true, e.deltaY);
          e.preventDefault();
        }
      },
      { passive: false },
    );
  addEventListener(
    'wheel',
    (e) => {
      if (
        e.defaultPrevented ||
        e.ctrlKey ||
        e.shiftKey ||
        K.dataset.anim === 'off' ||
        Math.abs(e.deltaX) > Math.abs(e.deltaY)
      )
        return;
      const px = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
      if (Math.abs(px) < 50) return;
      let el = e.target;
      for (; el instanceof Element; el = el.parentElement)
        if (/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1) break;
      if (!(el instanceof Element)) return;
      if (
        !(kay?.el === el && kay.raf) &&
        (px < 0 ? el.scrollTop <= 0 : el.scrollTop >= el.scrollHeight - el.clientHeight - 1)
      )
        return; // at the edge, leave it to the browser
      e.preventDefault();
      yumusak(el as HTMLElement, false, px);
    },
    { passive: false },
  );
  $('#linkler').onclick = (e) => {
    const l = (e.target as HTMLElement).dataset.l;
    if (l === undefined || !S) return;
    if (l !== '+') return linkAc(+l);
    const k = (e.target as Element).closest<HTMLElement>('button')!.getBoundingClientRect();
    menu(k.left, k.bottom + 6, [
      L('Ekle', 'Add'),
      [
        L('Görev ekle', 'Add task'),
        () => {
          if (sekme !== 'gorev') $('#sekme [data-v=gorev]')!.click();
          $('#yeni').focus();
        },
      ],
      [
        L('Etkinlik ekle', 'Add event'),
        async () => {
          if (!gBagli)
            return tost(
              L('Etkinlik eklemek için önce Google Takvim’i bağlayın', 'Connect Google Calendar first to add events'),
            );
          await ayGit(0);
          setSecili(new Date());
          secili!.setHours(0, 0, 0, 0);
          izgara();
          formCiz();
          $('#etkAd')?.focus();
        },
      ],
      [
        L('Önemli tarih ekle', 'Add important date'),
        () => (gBagli ? onemliEkle() : tost(L('Önce Google Takvim’i bağlayın', 'Connect Google Calendar first'))),
      ],
      [L('Yeni not', 'New note'), () => $('#nsek [data-n="+"]')!.click()],
      null,
      [L('Hızlı bağlantı ekle…', 'Add quick link…'), () => linkDuzenle(-1)],
    ]);
  };
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  FAV: (v: typeof FAV) => (FAV = v),
});
