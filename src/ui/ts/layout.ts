import { $, K, toast } from './core';
import { CARD_NAMES } from './cardoptions';
import { fitExtra } from './extras';
import { setting, S, save } from './state';
import { withSlide, cardDrag } from './drag';

// ===== Card layout: every card can be grabbed by its title and dragged elsewhere; sizes adjust by themselves
export const COLUMNS: Record<string, string> = { left: '.left', middle: '.middle', right: '.rightCol' };
export const DEFAULT_LAYOUT: Record<string, string[]> = {
  left: ['saat', 'takvim'],
  middle: ['uygulamalar', 'gorevler', 'notlar', 'haber'],
  right: ['hava', 'plan', 'spotify', 'odak', 'kur', 'sistem', 'ekran', 'pano', 'mail'],
};
export const GROWING = new Set(['takvim', 'gorevler', 'notlar', 'spotify', 'odak', 'haber', 'pano', 'mail', 'plan']); // cards whose content scrolls or is centred
export const WIDE = new Set(['uygulamalar', 'takvim']); // a row of its own in the middle
export const cardName = (el: HTMLElement): string =>
  (el.classList.contains('dragged') || el.hidden ? undefined : el.dataset.card || el.dataset.place) as string; // a moved or closed card does not count in the layout (a placeholder holds the moved card's place)
export function getLayout() {
  const y = setting('layout') as Record<string, unknown> | undefined,
    seen = new Set<string>(),
    o: Record<string, string[]> = { left: [], middle: [], right: [] };
  if (y && typeof y === 'object')
    for (const k in o)
      for (const id of Array.isArray(y[k]) ? y[k] : [])
        if (DEFAULT_LAYOUT.left.concat(DEFAULT_LAYOUT.middle, DEFAULT_LAYOUT.right).includes(id) && !seen.has(id)) {
          seen.add(id);
          o[k].push(id);
        }
  for (const k in o) for (const id of DEFAULT_LAYOUT[k]) if (!seen.has(id)) o[k].push(id); // a missing card goes to its default place (a broken save does not lose cards)
  return o;
}
export function applyLayout() {
  const y = getLayout();
  for (const k in y) for (const id of y[k]) $(COLUMNS[k])!.append($(`[data-card="${id}"]`)!);
  sizeCards();
}
// Card size: S.settings.cardWeights[card] is the share weight of a growing card (a ratio, not pixels; missing → 1, so old saves look the same),
// S.settings.columnWidths={left,right} side column widths (px). Cards stay in the flow, so they cannot overlap.
export const isGrowing = (k: string) => GROWING.has(k) || typeof setting('cardWeights')?.[k] === 'number'; // a card resized by hand also shares the remaining space
export const sizeWeight = (k: string) => {
  const v = setting('cardWeights')?.[k];
  return typeof v === 'number' && v > 0 && isFinite(v) ? Math.min(8, Math.max(0.1, v)) : 1;
};
export function applyColumns() {
  const m = document.querySelector<HTMLElement>('main')!,
    widths = setting('columnWidths'),
    px = (v: unknown) => (typeof v === 'number' && v >= 240 && v <= 420 ? Math.round(v) : 0);
  const left = px(widths?.left),
    right = px(widths?.right),
    defaults = innerWidth <= 1200 ? [276, 250] : [300, 310]; // the defaults in CSS
  // if the middle column would fall below 400 px (small window), the saved width is not applied
  m.style.gridTemplateColumns =
    (left || right) && m.clientWidth - (left || defaults[0]) - (right || defaults[1]) - 2 * gapNow() >= 400
      ? `${left || defaults[0]}px minmax(0,1fr) ${right || defaults[1]}px`
      : '';
}
export function changeCardSize(k: string, factor: number) {
  const el = $(`[data-card="${k}"]`)!,
    old = [setting('cardWeights')?.[k] ?? null, setting('cardMinHeights')?.[k] ?? null],
    h0 = el.getBoundingClientRect().height;
  withSlide(() => {
    const mins = (S.settings.cardMinHeights ??= {});
    delete mins[k];
    (S.settings.cardWeights ??= {})[k] = factor ? Math.min(8, Math.max(0.1, sizeWeight(k) * factor)) : 1;
    if (!factor) delete S.settings.cardWeights![k];
    sizeCards();
    if (factor && h0 * factor > el.getBoundingClientRect().height + 1) {
      mins[k] = Math.round(h0 * factor);
      sizeCards();
    } // no free space: grow with a minimum height
    if (!Object.keys(mins).length) delete S.settings.cardMinHeights;
  });
  save();
  toast(
    CARD_NAMES[k] + (factor ? (factor > 1 ? L(' enlarged') : L(' shrunk')) : L(' at default size')),
    L('Undo'),
    () => {
      const [b, m] = old;
      b === null ? delete S.settings.cardWeights?.[k] : ((S.settings.cardWeights ??= {})[k] = b);
      m === null ? delete S.settings.cardMinHeights?.[k] : ((S.settings.cardMinHeights ??= {})[k] = m);
      withSlide(sizeCards);
      save();
    },
  );
}
// the gap between cards and columns in px: the spacing setting changes it
export const gapNow = () => parseFloat(getComputedStyle(document.querySelector('main')!).columnGap);
// Two cards side by side in the middle column: S.settings.sideRatios["left|right"] is the left one's share (default 1:1, 1.35:1 below 1200 px). The grid has 100 slices (no column gap, the gap between the two cards is their margins); each card ≥260 px.
export const pairName = (s: HTMLElement[]) => s.map(cardName).join('|');
export function applyMiddleRatio() {
  const W = $(COLUMNS.middle)!.clientWidth - 12,
    lo = Math.min(50, Math.max(30, Math.ceil((100 * 267) / W)));
  for (const s of (sizeCards as SizeCardsEx).pairs || []) {
    const v = setting('sideRatios')?.[pairName(s)],
      f = typeof v === 'number' && isFinite(v) ? v : innerWidth <= 1200 ? 1.35 / 2.35 : 0.5,
      n = Math.min(100 - lo, Math.max(lo, Math.round(f * 100)));
    Object.assign(s[0].style, { gridColumn: `span ${n}`, marginRight: 'calc(7px * var(--space))' });
    Object.assign(s[1].style, { gridColumn: `span ${100 - n}`, marginLeft: 'calc(7px * var(--space))' });
  }
}
// Drag-resizing: the gap between two stacked/side-by-side cards and the gap between columns are handles.
export const grows = (e: HTMLElement) =>
  e.classList.contains('grow') || (e.parentElement === $(COLUMNS.middle) && isGrowing(cardName(e)));
export interface Gap {
  side?: string;
  pairs?: HTMLElement[];
  upper?: HTMLElement[];
  lower?: HTMLElement[];
}
export function findGap(e: PointerEvent): Gap | null {
  const m = document.querySelector('main'),
    t = e.target as HTMLElement;
  if (!S || !(t === m || t.parentElement === m)) return null;
  const R = (k: string) => $(COLUMNS[k])!.getBoundingClientRect(),
    o = R('middle'),
    x = e.clientX,
    y = e.clientY;
  if (Math.abs(x - (R('left').right + o.left) / 2) <= 7) return { side: 'left' };
  if (Math.abs(x - (o.right + R('right').left) / 2) <= 7) return { side: 'right' };
  if (t === m) return null;
  for (const s of (sizeCards as SizeCardsEx).pairs || []) {
    const [a, b] = s.map((e: HTMLElement) => e.getBoundingClientRect());
    if (t === $(COLUMNS.middle) && y >= a.top && y <= a.bottom && x >= a.right - 2 && x <= b.left + 2)
      return { pairs: s };
  }
  const l = ([...t.children] as HTMLElement[])
      .filter(cardName)
      .map((el): [HTMLElement, DOMRect] => [el, el.getBoundingClientRect()]),
    above = l.filter(([, r]) => r.bottom <= y + 1),
    under = l.filter(([, r]) => r.top >= y - 1);
  if (!above.length || !under.length) return null;
  const aboveEnd = Math.max(...above.map(([, r]) => r.bottom)),
    underStart = Math.min(...under.map(([, r]) => r.top));
  if (underStart - aboveEnd > 20) return null; // the vertical gap between two side-by-side cards: not a handle
  const upper = above.filter(([, r]) => aboveEnd - r.bottom < 2).map((x) => x[0]),
    lower = under.filter(([, r]) => r.top - underStart < 2).map((x) => x[0]);
  return upper.length && lower.length ? { upper, lower } : null;
}
export const contentHeight = (el: HTMLElement) => {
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
// the upper card then grows with S.settings.cardMinHeights[card] (px, minimum height) and the column scrolls. When shrinking, this record is undone first.
export const validMin = (v: unknown): v is number => typeof v === 'number' && v >= 40 && v <= 4000;
export function applyMin(b: SizeDrag) {
  const mins = (S.settings.cardMinHeights ??= {});
  for (const el of b.upper!) {
    delete mins[cardName(el)];
    el.style.minHeight = '';
  }
  const el = b.upper![0],
    grow = b.hU! + b.dy! - contentHeight(el);
  if (grow > 1) {
    const px = Math.round(el.getBoundingClientRect().height + grow);
    for (const e of b.upper!) {
      mins[cardName(e)] = px;
      e.style.minHeight = px + 'px';
    }
  }
  if (!Object.keys(mins).length) delete S.settings.cardMinHeights;
}
export type SizeDrag = Gap & {
  id: number;
  x: number;
  y: number;
  before: string;
  raf: number;
  aW?: number;
  bW?: number;
  width?: number;
  hU?: number;
  hA?: number;
  top?: number;
  dy?: number;
};
export let sizeDrag: SizeDrag | null = null;
export function endSizeDrag(cancel?: boolean) {
  if (!sizeDrag) return;
  const b = sizeDrag,
    [oldWeights, oldWidths, oldRatios, oldMins] = JSON.parse(b.before);
  sizeDrag = null;
  K.classList.remove('resizing');
  const restore = () => {
    oldWeights ? (S.settings.cardWeights = oldWeights) : delete S.settings.cardWeights;
    oldWidths ? (S.settings.columnWidths = oldWidths) : delete S.settings.columnWidths;
    oldRatios ? (S.settings.sideRatios = oldRatios) : delete S.settings.sideRatios;
    oldMins ? (S.settings.cardMinHeights = oldMins) : delete S.settings.cardMinHeights;
    sizeCards();
    save();
  };
  if (cancel) return restore();
  sizeCards();
  if (
    JSON.stringify([
      setting('cardWeights') || null,
      setting('columnWidths') || null,
      setting('sideRatios') || null,
      setting('cardMinHeights') || null,
    ]) === b.before
  )
    return;
  save();
  toast(L('Size changed'), L('Undo'), restore);
}
type SizeCardsEx = typeof sizeCards & { pairs?: HTMLElement[][]; narrow?: boolean }; // sizeCards remembers the side-by-side pairs and the narrow state on itself
export function sizeCards() {
  // "Fit content" (S.settings.cardHeight='content'): no card stretches into free space; it stays at the bottom of the column. Sizes set by hand (cardMinHeights) still count.
  const byContent = setting('cardHeight') === 'content';
  K.dataset.cardHeight = byContent ? 'content' : '';
  for (const k of ['left', 'right']) {
    const l = ([...$(COLUMNS[k])!.children] as HTMLElement[]).filter(cardName),
      anyGrowing = l.some((e) => isGrowing(cardName(e)));
    l.forEach((e, i) => {
      const b = !byContent && (anyGrowing ? isGrowing(cardName(e)) : i === l.length - 1);
      e.classList.toggle('grow', b);
      e.style.flexGrow = b ? (sizeWeight(cardName(e)) as unknown as string) : '';
    });
  }
  for (const e of document.querySelectorAll<HTMLElement>('main [data-card]')) {
    const v = setting('cardMinHeights')?.[e.dataset.card!];
    e.style.minHeight = validMin(v) ? v + 'px' : '';
  }
  const o = $(COLUMNS.middle)!,
    l = ([...o.children] as HTMLElement[]).filter(cardName),
    rows: HTMLElement[][] = [];
  let half: HTMLElement[] = [];
  const closeHalf = () => {
    if (half.length === 1) half[0].classList.add('whole');
    if (half.length) rows.push(half);
    half = [];
  };
  const narrow = o.clientWidth < 560; // if a half cell is narrower than 260 px, weather/tasks overflow: all full rows
  for (const e of l) {
    e.classList.remove('whole', 'grow');
    e.style.gridColumn = e.style.marginLeft = e.style.marginRight = '';
    if (narrow || WIDE.has(cardName(e))) {
      closeHalf();
      e.classList.add('whole');
      rows.push([e]);
    } else {
      half.push(e);
      if (half.length === 2) {
        rows.push(half);
        half = [];
      }
    }
  }
  closeHalf();
  const anyGrowing = !byContent && rows.some((s) => s.some((e) => isGrowing(cardName(e))));
  // max-content, not auto: when the column overflows, auto rows stay at a card's hand-set minimum (cardMinHeights) below its content and the next card overlaps it
  if (byContent) {
    o.style.gridTemplateRows = rows.map(() => 'max-content').join(' ');
    (sizeCards as SizeCardsEx).pairs = rows.filter((s) => s.length === 2);
    applyMiddleRatio();
    return applyColumns();
  }
  if (!anyGrowing) rows.at(-1)?.forEach((e) => e.classList.add('grow')); // if nothing grows, the last row fills the space
  const rowWeight = (s: HTMLElement[]) =>
    Math.max(...s.filter((e) => !anyGrowing || isGrowing(cardName(e))).map((e) => sizeWeight(cardName(e)))); // row weight: the largest of its growing cards
  o.style.gridTemplateRows = rows
    .map((s, i) =>
      (anyGrowing ? s.some((e) => isGrowing(cardName(e))) : i === rows.length - 1)
        ? `minmax(auto,${rowWeight(s)}fr)`
        : 'auto',
    )
    .join(' ');
  (sizeCards as SizeCardsEx).pairs = rows.filter((s) => s.length === 2);
  applyMiddleRatio();
  applyColumns();
}
export const extraObserver = new ResizeObserver((l) => l.forEach((e) => fitExtra(e.target as HTMLElement)));
// wiring, run once by main.ts at startup
export function initLayout() {
  // Heights: growing cards in a side column share the remaining space (if none, the last one); in the middle, wide cards and an unpaired card take a full row
  addEventListener('resize', () => {
    applyColumns();
    applyMiddleRatio();
    const d = $(COLUMNS.middle)!.clientWidth < 560;
    if (d !== (sizeCards as SizeCardsEx).narrow) {
      (sizeCards as SizeCardsEx).narrow = d;
      sizeCards();
    }
  });
  {
    const m = document.querySelector<HTMLElement>('main')!;
    m.addEventListener('pointermove', (e) => {
      if (!sizeDrag && !cardDrag?.started) {
        const b = findGap(e);
        m.style.cursor = b ? (b.side || b.pairs ? 'col-resize' : 'row-resize') : '';
      }
    });
    m.addEventListener('pointerdown', (e) => {
      const b = !e.button && findGap(e);
      if (!b) return;
      e.preventDefault();
      const h = contentHeight,
        heightOf = (l: HTMLElement[]) => h(l[0]);
      // the starting weight of a non-growing card comes from its current height: cards do not jump when the drag starts
      const refCard =
          b.upper &&
          ([...b.upper[0].parentElement!.children] as HTMLElement[]).find(
            (el) => cardName(el) && isGrowing(cardName(el)) && grows(el),
          ),
        unit = refCard
          ? h(refCard) / sizeWeight(cardName(refCard))
          : b.upper && (heightOf(b.upper) + heightOf(b.lower!)) / 2;
      const weightOf = (l: HTMLElement[]) =>
        Math.max(...l.map((el) => (isGrowing(cardName(el)) ? sizeWeight(cardName(el)) : h(el) / unit!)));
      sizeDrag = {
        ...b,
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        before: JSON.stringify([
          setting('cardWeights') || null,
          setting('columnWidths') || null,
          setting('sideRatios') || null,
          setting('cardMinHeights') || null,
        ]),
        raf: 0,
        ...(b.pairs
          ? { aW: b.pairs[0].getBoundingClientRect().width, bW: b.pairs[1].getBoundingClientRect().width }
          : b.side
            ? { width: $(COLUMNS[b.side])!.getBoundingClientRect().width - 12 }
            : { hU: heightOf(b.upper!), hA: heightOf(b.lower!), top: weightOf(b.upper!) + weightOf(b.lower!) }),
      };
      K.classList.add('resizing');
    });
  }
  addEventListener('pointermove', (e) => {
    if (!sizeDrag || e.pointerId !== sizeDrag.id) return;
    const b = sizeDrag as SizeDrag;
    if (b.pairs)
      (S.settings.sideRatios ??= {})[pairName(b.pairs)] = +Math.min(
        0.7,
        Math.max(0.3, (b.aW! + e.clientX - b.x) / (b.aW! + b.bW!)),
      ).toFixed(3);
    else if (b.side) {
      const m = document.querySelector<HTMLElement>('main')!,
        otherWidth = $(COLUMNS[b.side === 'left' ? 'right' : 'left'])!.getBoundingClientRect().width - 12;
      (S.settings.columnWidths ??= {})[b.side as 'left' | 'right'] = Math.round(
        Math.max(
          240,
          Math.min(
            420,
            m.clientWidth - otherWidth - 2 * gapNow() - 480,
            b.width! + (b.side === 'left' ? 1 : -1) * (e.clientX - b.x),
          ),
        ),
      ); // the middle column does not go below 480 px
    } else {
      const f = Math.min(0.92, Math.max(0.08, (b.hU! + e.clientY - b.y) / (b.hU! + b.hA!))),
        u = Math.min(8, Math.max(0.1, b.top! * f)),
        a = Math.min(8, Math.max(0.1, b.top! - u));
      S.settings.cardWeights ??= {};
      for (const el of b.upper!) S.settings.cardWeights[cardName(el)] = +u.toFixed(3);
      for (const el of b.lower!) S.settings.cardWeights[cardName(el)] = +a.toFixed(3);
    }
    b.dy = e.clientY - b.y;
    b.raf ||= requestAnimationFrame(() => {
      b.raf = 0;
      const scrolls = Object.values(COLUMNS).map((x): [HTMLElement, number] => [$(x)!, $(x)!.scrollTop]);
      sizeCards();
      if (b.upper) applyMin(b);
      for (const [x, t] of scrolls) x.scrollTop = t;
    }); // a column scrolled down must not jump to the top // one layout per frame; the card contents are not redrawn
  });
  // Keyboard: Alt+Shift+↑/↓ makes the focused card taller/shorter, Alt+Shift+←/→ the side column narrower/wider (same settings as dragging)
  addEventListener('keydown', (e) => {
    if (!S || !e.altKey || !e.shiftKey || e.ctrlKey || !/^Arrow(Up|Down|Left|Right)$/.test(e.key)) return;
    const el = document.activeElement?.closest?.('main [data-card]') as HTMLElement | null | undefined;
    if (!el) return;
    e.preventDefault();
    const k = cardName(el),
      side = Object.keys(COLUMNS).find((x) => (x === 'left' || x === 'right') && el.parentElement === $(COLUMNS[x]));
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      (S.settings.cardWeights ??= {})[k] = +Math.min(
        8,
        Math.max(0.1, sizeWeight(k) + (e.key === 'ArrowUp' ? 0.25 : -0.25)),
      ).toFixed(3);
      delete S.settings.cardMinHeights?.[k];
    } else if (side) {
      const width = $(COLUMNS[side])!.getBoundingClientRect().width - 12,
        d = (e.key === 'ArrowRight') === (side === 'left') ? 20 : -20;
      (S.settings.columnWidths ??= {})[side as 'left' | 'right'] = Math.round(Math.max(240, Math.min(420, width + d)));
    } else return;
    sizeCards();
    save();
  });
  addEventListener('pointerup', () => endSizeDrag());
  addEventListener('pointercancel', () => endSizeDrag(true));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sizeDrag) endSizeDrag(true);
  });
  document.querySelectorAll('main [data-card]').forEach((k) => extraObserver.observe(k));
}
