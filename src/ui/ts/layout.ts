import { $, K, toast } from './core';
import { KART_AD } from './cardoptions';
import { ekSig } from './extras';
import { setting, S, save } from './state';
import { kaydirarak, tas } from './drag';

// ===== Card layout: every card can be grabbed by its title and dragged elsewhere; sizes adjust by themselves
export const KOLON: Record<string, string> = { sol: '.left', orta: '.orta', sag: '.sag' };
export const VARSAYILAN_YER: Record<string, string[]> = {
  sol: ['saat', 'takvim'],
  orta: ['uygulamalar', 'gorevler', 'notlar', 'haber'],
  sag: ['hava', 'spotify', 'odak', 'kur', 'sistem', 'ekran', 'pano', 'mail'],
};
export const BUYUYEN = new Set(['takvim', 'gorevler', 'notlar', 'spotify', 'odak', 'haber', 'pano', 'mail']); // cards whose content scrolls or is centred
export const GENIS = new Set(['uygulamalar', 'takvim']); // a row of its own in the middle
export const kartAd = (el: HTMLElement): string =>
  (el.classList.contains('tasinan') || el.hidden ? undefined : el.dataset.kart || el.dataset.yer) as string; // a moved or closed card does not count in the layout (a placeholder holds the moved card's place)
export function yerlesim() {
  const y = setting('yerlesim'),
    gorulen = new Set<string>(),
    o: Record<string, string[]> = { sol: [], orta: [], sag: [] };
  if (y && typeof y === 'object')
    for (const k in o)
      for (const id of Array.isArray(y[k]) ? y[k] : [])
        if (VARSAYILAN_YER.sol.concat(VARSAYILAN_YER.orta, VARSAYILAN_YER.sag).includes(id) && !gorulen.has(id)) {
          gorulen.add(id);
          o[k].push(id);
        }
  for (const k in o) for (const id of VARSAYILAN_YER[k]) if (!gorulen.has(id)) o[k].push(id); // a missing card goes to its default place (a broken save does not lose cards)
  return o;
}
export function yerlesimUygula() {
  const y = yerlesim();
  for (const k in y) for (const id of y[k]) $(KOLON[k])!.append($(`[data-kart="${id}"]`)!);
  boyutla();
}
// Card size: S.ayar.kartBoy[card] is the share weight of a growing card (a ratio, not pixels; missing → 1, so old saves look the same),
// S.ayar.sutunEn={sol,sag} side column widths (px). Cards stay in the flow, so they cannot overlap.
export const buyuyenMi = (k: string) => BUYUYEN.has(k) || typeof setting('kartBoy')?.[k] === 'number'; // a card resized by hand also shares the remaining space
export const kb = (k: string) => {
  const v = setting('kartBoy')?.[k];
  return typeof v === 'number' && v > 0 && isFinite(v) ? Math.min(8, Math.max(0.1, v)) : 1;
};
export function sutunUygula() {
  const m = document.querySelector<HTMLElement>('main')!,
    se = setting('sutunEn'),
    px = (v: unknown) => (typeof v === 'number' && v >= 240 && v <= 420 ? Math.round(v) : 0);
  const sol = px(se?.sol),
    sag = px(se?.sag),
    varS = innerWidth <= 1200 ? [276, 250] : [300, 310]; // the defaults in CSS
  // if the middle column would fall below 400 px (small window), the saved width is not applied
  m.style.gridTemplateColumns =
    (sol || sag) && m.clientWidth - (sol || varS[0]) - (sag || varS[1]) - 28 >= 400
      ? `${sol || varS[0]}px minmax(0,1fr) ${sag || varS[1]}px`
      : '';
}
export function kartBoyDeg(k: string, carpan: number) {
  const el = $(`[data-kart="${k}"]`)!,
    eski = [setting('kartBoy')?.[k] ?? null, setting('kartMin')?.[k] ?? null],
    h0 = el.getBoundingClientRect().height;
  kaydirarak(() => {
    const km = (S.ayar.kartMin ??= {});
    delete km[k];
    (S.ayar.kartBoy ??= {})[k] = carpan ? Math.min(8, Math.max(0.1, kb(k) * carpan)) : 1;
    if (!carpan) delete S.ayar.kartBoy![k];
    boyutla();
    if (carpan && h0 * carpan > el.getBoundingClientRect().height + 1) {
      km[k] = Math.round(h0 * carpan);
      boyutla();
    } // no free space: grow with a minimum height
    if (!Object.keys(km).length) delete S.ayar.kartMin;
  });
  save();
  toast(KART_AD[k] + (carpan ? (carpan > 1 ? L(' enlarged') : L(' shrunk')) : L(' at default size')), L('Undo'), () => {
    const [b, m] = eski;
    b === null ? delete S.ayar.kartBoy?.[k] : ((S.ayar.kartBoy ??= {})[k] = b);
    m === null ? delete S.ayar.kartMin?.[k] : ((S.ayar.kartMin ??= {})[k] = m);
    kaydirarak(boyutla);
    save();
  });
}
// Two cards side by side in the middle column: S.ayar.yanOran["left|right"] is the left one's share (default 1:1, 1.35:1 below 1200 px). The grid has 100 slices (no column gap, a 14 px margin between the two cards); each card ≥260 px.
export const ciftAd = (s: HTMLElement[]) => s.map(kartAd).join('|');
export function ortaOran() {
  const W = $(KOLON.orta)!.clientWidth - 12,
    lo = Math.min(50, Math.max(30, Math.ceil((100 * 267) / W)));
  for (const s of (boyutla as BoyutlaEx).cift || []) {
    const v = setting('yanOran')?.[ciftAd(s)],
      f = typeof v === 'number' && isFinite(v) ? v : innerWidth <= 1200 ? 1.35 / 2.35 : 0.5,
      n = Math.min(100 - lo, Math.max(lo, Math.round(f * 100)));
    Object.assign(s[0].style, { gridColumn: `span ${n}`, marginRight: '7px' });
    Object.assign(s[1].style, { gridColumn: `span ${100 - n}`, marginLeft: '7px' });
  }
}
// Drag-resizing: the gap between two stacked/side-by-side cards and the gap between columns are handles.
export const buyuyor = (e: HTMLElement) =>
  e.classList.contains('buyur') || (e.parentElement === $(KOLON.orta) && buyuyenMi(kartAd(e)));
export interface Gap {
  yan?: string;
  cift?: HTMLElement[];
  ust?: HTMLElement[];
  alt?: HTMLElement[];
}
export function boslukBul(e: PointerEvent): Gap | null {
  const m = document.querySelector('main'),
    t = e.target as HTMLElement;
  if (!S || !(t === m || t.parentElement === m)) return null;
  const R = (k: string) => $(KOLON[k])!.getBoundingClientRect(),
    o = R('orta'),
    x = e.clientX,
    y = e.clientY;
  if (Math.abs(x - (R('sol').right + o.left) / 2) <= 7) return { yan: 'sol' };
  if (Math.abs(x - (o.right + R('sag').left) / 2) <= 7) return { yan: 'sag' };
  if (t === m) return null;
  for (const s of (boyutla as BoyutlaEx).cift || []) {
    const [a, b] = s.map((e: HTMLElement) => e.getBoundingClientRect());
    if (t === $(KOLON.orta) && y >= a.top && y <= a.bottom && x >= a.right - 2 && x <= b.left + 2) return { cift: s };
  }
  const l = ([...t.children] as HTMLElement[])
      .filter(kartAd)
      .map((el): [HTMLElement, DOMRect] => [el, el.getBoundingClientRect()]),
    us = l.filter(([, r]) => r.bottom <= y + 1),
    al = l.filter(([, r]) => r.top >= y - 1);
  if (!us.length || !al.length) return null;
  const ub = Math.max(...us.map(([, r]) => r.bottom)),
    at = Math.min(...al.map(([, r]) => r.top));
  if (at - ub > 20) return null; // the vertical gap between two side-by-side cards: not a handle
  const ust = us.filter(([, r]) => ub - r.bottom < 2).map((x) => x[0]),
    alt = al.filter(([, r]) => r.top - at < 2).map((x) => x[0]);
  return ust.length && alt.length ? { ust, alt } : null;
}
export const icYuk = (el: HTMLElement) => {
  const c = getComputedStyle(el);
  return (
    el.getBoundingClientRect().height -
    parseFloat(c.paddingTop) -
    parseFloat(c.paddingBottom) -
    parseFloat(c.borderTopWidth) -
    parseFloat(c.borderBottomWidth)
  );
}; // padding is not divided by weight
// If there is no free space to share (the column overflows or the card below is at its minimum), the weight does nothing:
// the upper card then grows with S.ayar.kartMin[card] (px, minimum height) and the column scrolls. When shrinking, this record is undone first.
export const kmGecerli = (v: unknown): v is number => typeof v === 'number' && v >= 40 && v <= 4000;
export function minUygula(b: BoyS) {
  const km = (S.ayar.kartMin ??= {});
  for (const el of b.ust!) {
    delete km[kartAd(el)];
    el.style.minHeight = '';
  }
  const el = b.ust![0],
    ek = b.hU! + b.dy! - icYuk(el);
  if (ek > 1) {
    const px = Math.round(el.getBoundingClientRect().height + ek);
    for (const e of b.ust!) {
      km[kartAd(e)] = px;
      e.style.minHeight = px + 'px';
    }
  }
  if (!Object.keys(km).length) delete S.ayar.kartMin;
}
export type BoyS = Gap & {
  id: number;
  x: number;
  y: number;
  eski: string;
  raf: number;
  aW?: number;
  bW?: number;
  en?: number;
  hU?: number;
  hA?: number;
  top?: number;
  dy?: number;
};
export let boyS: BoyS | null = null;
export function boyBitir(iptal?: boolean) {
  if (!boyS) return;
  const b = boyS,
    [kb0, se0, yo0, km0] = JSON.parse(b.eski);
  boyS = null;
  K.classList.remove('boyutlaniyor');
  const geri = () => {
    kb0 ? (S.ayar.kartBoy = kb0) : delete S.ayar.kartBoy;
    se0 ? (S.ayar.sutunEn = se0) : delete S.ayar.sutunEn;
    yo0 ? (S.ayar.yanOran = yo0) : delete S.ayar.yanOran;
    km0 ? (S.ayar.kartMin = km0) : delete S.ayar.kartMin;
    boyutla();
    save();
  };
  if (iptal) return geri();
  boyutla();
  if (
    JSON.stringify([
      setting('kartBoy') || null,
      setting('sutunEn') || null,
      setting('yanOran') || null,
      setting('kartMin') || null,
    ]) === b.eski
  )
    return;
  save();
  toast(L('Size changed'), L('Undo'), geri);
}
type BoyutlaEx = typeof boyutla & { cift?: HTMLElement[][]; dar?: boolean }; // boyutla remembers the side-by-side pairs and the narrow state on itself
export function boyutla() {
  // "Fit content" (S.ayar.kartYuk='icerik'): no card stretches into free space; it stays at the bottom of the column. Sizes set by hand (kartMin) still count.
  const icerik = setting('kartYuk') === 'icerik';
  K.dataset.kartYuk = icerik ? 'icerik' : '';
  for (const k of ['sol', 'sag']) {
    const l = ([...$(KOLON[k])!.children] as HTMLElement[]).filter(kartAd),
      buy = l.some((e) => buyuyenMi(kartAd(e)));
    l.forEach((e, i) => {
      const b = !icerik && (buy ? buyuyenMi(kartAd(e)) : i === l.length - 1);
      e.classList.toggle('buyur', b);
      e.style.flexGrow = b ? (kb(kartAd(e)) as unknown as string) : '';
    });
  }
  for (const e of document.querySelectorAll<HTMLElement>('main [data-kart]')) {
    const v = setting('kartMin')?.[e.dataset.kart!];
    e.style.minHeight = kmGecerli(v) ? v + 'px' : '';
  }
  const o = $(KOLON.orta)!,
    l = ([...o.children] as HTMLElement[]).filter(kartAd),
    satir: HTMLElement[][] = [];
  let yarim: HTMLElement[] = [];
  const bitir = () => {
    if (yarim.length === 1) yarim[0].classList.add('tam');
    if (yarim.length) satir.push(yarim);
    yarim = [];
  };
  const dar = o.clientWidth < 560; // if a half cell is narrower than 260 px, weather/tasks overflow: all full rows
  for (const e of l) {
    e.classList.remove('tam', 'buyur');
    e.style.gridColumn = e.style.marginLeft = e.style.marginRight = '';
    if (dar || GENIS.has(kartAd(e))) {
      bitir();
      e.classList.add('tam');
      satir.push([e]);
    } else {
      yarim.push(e);
      if (yarim.length === 2) {
        satir.push(yarim);
        yarim = [];
      }
    }
  }
  bitir();
  const buy = !icerik && satir.some((s) => s.some((e) => buyuyenMi(kartAd(e))));
  // max-content, not auto: when the column overflows, auto rows stay at a card's hand-set minimum (kartMin) below its content and the next card overlaps it
  if (icerik) {
    o.style.gridTemplateRows = satir.map(() => 'max-content').join(' ');
    (boyutla as BoyutlaEx).cift = satir.filter((s) => s.length === 2);
    ortaOran();
    return sutunUygula();
  }
  if (!buy) satir.at(-1)?.forEach((e) => e.classList.add('buyur')); // if nothing grows, the last row fills the space
  const ag = (s: HTMLElement[]) => Math.max(...s.filter((e) => !buy || buyuyenMi(kartAd(e))).map((e) => kb(kartAd(e)))); // row weight: the largest of its growing cards
  o.style.gridTemplateRows = satir
    .map((s, i) =>
      (buy ? s.some((e) => buyuyenMi(kartAd(e))) : i === satir.length - 1) ? `minmax(auto,${ag(s)}fr)` : 'auto',
    )
    .join(' ');
  (boyutla as BoyutlaEx).cift = satir.filter((s) => s.length === 2);
  ortaOran();
  sutunUygula();
}
export const ekRO = new ResizeObserver((l) => l.forEach((e) => ekSig(e.target as HTMLElement)));
// wiring, run once by main.ts at startup
export function initLayout() {
  // Heights: growing cards in a side column share the remaining space (if none, the last one); in the middle, wide cards and an unpaired card take a full row
  addEventListener('resize', () => {
    sutunUygula();
    ortaOran();
    const d = $(KOLON.orta)!.clientWidth < 560;
    if (d !== (boyutla as BoyutlaEx).dar) {
      (boyutla as BoyutlaEx).dar = d;
      boyutla();
    }
  });
  {
    const m = document.querySelector<HTMLElement>('main')!;
    m.addEventListener('pointermove', (e) => {
      if (!boyS && !tas?.basladi) {
        const b = boslukBul(e);
        m.style.cursor = b ? (b.yan || b.cift ? 'col-resize' : 'row-resize') : '';
      }
    });
    m.addEventListener('pointerdown', (e) => {
      const b = !e.button && boslukBul(e);
      if (!b) return;
      e.preventDefault();
      const h = icYuk,
        yuk = (l: HTMLElement[]) => h(l[0]);
      // the starting weight of a non-growing card comes from its current height: cards do not jump when the drag starts
      const ref =
          b.ust &&
          ([...b.ust[0].parentElement!.children] as HTMLElement[]).find(
            (el) => kartAd(el) && buyuyenMi(kartAd(el)) && buyuyor(el),
          ),
        birim = ref ? h(ref) / kb(kartAd(ref)) : b.ust && (yuk(b.ust) + yuk(b.alt!)) / 2;
      const ag = (l: HTMLElement[]) =>
        Math.max(...l.map((el) => (buyuyenMi(kartAd(el)) ? kb(kartAd(el)) : h(el) / birim!)));
      boyS = {
        ...b,
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        eski: JSON.stringify([
          setting('kartBoy') || null,
          setting('sutunEn') || null,
          setting('yanOran') || null,
          setting('kartMin') || null,
        ]),
        raf: 0,
        ...(b.cift
          ? { aW: b.cift[0].getBoundingClientRect().width, bW: b.cift[1].getBoundingClientRect().width }
          : b.yan
            ? { en: $(KOLON[b.yan])!.getBoundingClientRect().width - 12 }
            : { hU: yuk(b.ust!), hA: yuk(b.alt!), top: ag(b.ust!) + ag(b.alt!) }),
      };
      K.classList.add('boyutlaniyor');
    });
  }
  addEventListener('pointermove', (e) => {
    if (!boyS || e.pointerId !== boyS.id) return;
    const b = boyS as BoyS;
    if (b.cift)
      (S.ayar.yanOran ??= {})[ciftAd(b.cift)] = +Math.min(
        0.7,
        Math.max(0.3, (b.aW! + e.clientX - b.x) / (b.aW! + b.bW!)),
      ).toFixed(3);
    else if (b.yan) {
      const m = document.querySelector<HTMLElement>('main')!,
        diger = $(KOLON[b.yan === 'sol' ? 'sag' : 'sol'])!.getBoundingClientRect().width - 12;
      (S.ayar.sutunEn ??= {})[b.yan as 'sol' | 'sag'] = Math.round(
        Math.max(
          240,
          Math.min(420, m.clientWidth - diger - 28 - 480, b.en! + (b.yan === 'sol' ? 1 : -1) * (e.clientX - b.x)),
        ),
      ); // the middle column does not go below 480 px
    } else {
      const f = Math.min(0.92, Math.max(0.08, (b.hU! + e.clientY - b.y) / (b.hU! + b.hA!))),
        u = Math.min(8, Math.max(0.1, b.top! * f)),
        a = Math.min(8, Math.max(0.1, b.top! - u));
      S.ayar.kartBoy ??= {};
      for (const el of b.ust!) S.ayar.kartBoy[kartAd(el)] = +u.toFixed(3);
      for (const el of b.alt!) S.ayar.kartBoy[kartAd(el)] = +a.toFixed(3);
    }
    b.dy = e.clientY - b.y;
    b.raf ||= requestAnimationFrame(() => {
      b.raf = 0;
      const kt = Object.values(KOLON).map((x): [HTMLElement, number] => [$(x)!, $(x)!.scrollTop]);
      boyutla();
      if (b.ust) minUygula(b);
      for (const [x, t] of kt) x.scrollTop = t;
    }); // a column scrolled down must not jump to the top // one layout per frame; the card contents are not redrawn
  });
  // Keyboard: Alt+Shift+↑/↓ makes the focused card taller/shorter, Alt+Shift+←/→ the side column narrower/wider (same settings as dragging)
  addEventListener('keydown', (e) => {
    if (!S || !e.altKey || !e.shiftKey || e.ctrlKey || !/^Arrow(Up|Down|Left|Right)$/.test(e.key)) return;
    const el = document.activeElement?.closest?.('main [data-kart]') as HTMLElement | null | undefined;
    if (!el) return;
    e.preventDefault();
    const k = kartAd(el),
      yan = Object.keys(KOLON).find((x) => (x === 'sol' || x === 'sag') && el.parentElement === $(KOLON[x]));
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      (S.ayar.kartBoy ??= {})[k] = +Math.min(8, Math.max(0.1, kb(k) + (e.key === 'ArrowUp' ? 0.25 : -0.25))).toFixed(3);
      delete S.ayar.kartMin?.[k];
    } else if (yan) {
      const en = $(KOLON[yan])!.getBoundingClientRect().width - 12,
        d = (e.key === 'ArrowRight') === (yan === 'sol') ? 20 : -20;
      (S.ayar.sutunEn ??= {})[yan as 'sol' | 'sag'] = Math.round(Math.max(240, Math.min(420, en + d)));
    } else return;
    boyutla();
    save();
  });
  addEventListener('pointerup', () => boyBitir());
  addEventListener('pointercancel', () => boyBitir(true));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && boyS) boyBitir(true);
  });
  document.querySelectorAll('main [data-kart]').forEach((k) => ekRO.observe(k));
}
