import { $, K } from './core';
import { S, save } from './state';
import { planSliders } from './slider';
import { COLUMNS, sizeCards, applyLayout } from './layout';
// FLIP: cards that change place slide in from their old positions
export function withSlide(fn: () => void) {
  const els = [...document.querySelectorAll<HTMLElement>('main [data-card],main .cardSpot')].filter(
    (e) => !e.classList.contains('dragged'),
  );
  const before = new Map(els.map((e) => [e, e.getBoundingClientRect()]));
  fn();
  if (K.dataset.anim === 'off') return;
  for (const [e, r] of before) {
    if (!e.isConnected) continue;
    const n = e.getBoundingClientRect(),
      dx = r.left - n.left,
      dy = r.top - n.top;
    if (Math.abs(dx) + Math.abs(dy) > 1)
      e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], {
        duration: 300,
        easing: 'cubic-bezier(.2,.75,.3,1)',
      });
  }
}
// the dragged card; placeholder, r, startColumn, hx and hy are set once the drag has started (started)
export interface CardDrag {
  k: HTMLElement;
  x: number;
  y: number;
  started: boolean;
  id: number;
  r: DOMRect;
  placeholder: HTMLElement;
  startColumn: HTMLElement | null;
  target?: HTMLElement | null;
  hx: number;
  hy: number;
}
export let cardDrag: CardDrag | null = null;
export const draggable = (e: Event, k: HTMLElement) =>
  !(e.target as Element).closest<HTMLElement>('button,input,textarea,select,a,.seg,label') &&
  (e.target === k || !!(e.target as Element).closest<HTMLElement>('h2,.head h1,.clockTop'));
// what a drag and the pairs of the middle column set; the colour of a tinted card stays
function clearPlace(k: HTMLElement) {
  for (const p of ['left', 'top', 'width', 'height', 'translate', 'grid-column', 'margin-left', 'margin-right'])
    k.style.removeProperty(p);
}
export const endCardDrag = (e?: PointerEvent) => {
  if (!cardDrag || (e && e.pointerId !== cardDrag!.id)) return;
  const t = cardDrag;
  cardDrag = null;
  if (!t.started) return;
  const { k, placeholder, target } = t,
    r = k.getBoundingClientRect();
  target?.classList.remove('swapTarget');
  withSlide(() => {
    if (target) {
      const m = document.createComment('');
      target.before(m);
      placeholder.replaceWith(target);
      m.replaceWith(k);
    } // swap: the target takes the moved card's place
    else placeholder.replaceWith(k);
    k.classList.remove('dragged');
    K.classList.remove('dragging');
    clearPlace(k);
    sizeCards();
  });
  S.settings.layout = Object.fromEntries(
    Object.entries(COLUMNS).map(([n, sel]) => [
      n,
      ([...$(sel)!.children] as HTMLElement[]).map((x) => x.dataset.card).filter(Boolean) as string[],
    ]),
  );
  save();
  const n = k.getBoundingClientRect();
  if (K.dataset.anim !== 'off')
    k.animate([{ transform: `translate(${r.left - n.left}px,${r.top - n.top}px)` }, { transform: 'none' }], {
      duration: 280,
      easing: 'cubic-bezier(.2,.75,.3,1)',
    });
  cardDragEnded = performance.now();
  planSliders();
};
export let cardDragEnded = 0;
// wiring, run once by main.ts at startup
export function initDrag() {
  document.querySelector<HTMLElement>('main')!.addEventListener('pointerdown', (e) => {
    const k = (e.target as Element).closest<HTMLElement>('[data-card]');
    if (e.button || !k || !S || !draggable(e, k)) return;
    cardDrag = { k, x: e.clientX, y: e.clientY, started: false, id: e.pointerId } as CardDrag;
  });
  addEventListener('pointermove', (e) => {
    if (!cardDrag || e.pointerId !== cardDrag!.id) return;
    const { k } = cardDrag;
    if (!cardDrag!.started) {
      if (Math.hypot(e.clientX - cardDrag!.x, e.clientY - cardDrag!.y) < 6) return;
      cardDrag!.started = true;
      getSelection()?.removeAllRanges();
      const r = k.getBoundingClientRect();
      cardDrag!.r = r;
      const placeholder = document.createElement('div');
      placeholder.className =
        'cardSpot' + (k.classList.contains('whole') ? ' whole' : '') + (k.classList.contains('grow') ? ' grow' : '');
      placeholder.dataset.place = k.dataset.card;
      if (!k.classList.contains('grow')) placeholder.style.height = r.height + 'px';
      cardDrag!.placeholder = placeholder;
      cardDrag!.startColumn = k.parentElement;
      k.before(placeholder);
      Object.assign(k.style, {
        left: r.left + 'px',
        top: r.top + 'px',
        width: r.width + 'px',
        height: r.height + 'px',
      });
      k.classList.add('dragged');
      K.classList.add('dragging');
      sizeCards();
    }
    k.style.translate = `${e.clientX - cardDrag!.x}px ${e.clientY - cardDrag!.y}px`;
    // target column: the one under the cursor, otherwise the nearest
    const columns = Object.values(COLUMNS).map((x) => $(x)!),
      mx = e.clientX,
      my = e.clientY;
    // over the middle of another card: on drop it swaps with that card (near its edges it is inserted between)
    const below = document.elementFromPoint(mx, my)?.closest<HTMLElement>('main [data-card]');
    let swapWith: HTMLElement | null = null;
    if (below && below !== k) {
      const r = below.getBoundingClientRect(),
        py = Math.min(r.height * 0.25, 60);
      if (mx > r.left + r.width * 0.15 && mx < r.right - r.width * 0.15 && my > r.top + py && my < r.bottom - py)
        swapWith = below;
    }
    // the chosen card stays chosen while hovered or until the cursor moves 40 px: no flicker when cards shift as the gap returns
    if (
      !swapWith &&
      cardDrag!.target &&
      (below === cardDrag!.target || Math.hypot(mx - cardDrag!.hx, my - cardDrag!.hy) < 40)
    )
      swapWith = cardDrag!.target;
    if (swapWith !== cardDrag!.target) {
      cardDrag!.target?.classList.remove('swapTarget');
      swapWith?.classList.add('swapTarget');
      cardDrag!.target = swapWith;
      cardDrag!.hx = mx;
      cardDrag!.hy = my;
    }
    if (swapWith) {
      // a swap is relative to the card's original place: if it was inserted on the way, the gap returns to the original place
      if (cardDrag!.placeholder.nextElementSibling !== k)
        withSlide(() => {
          k.before(cardDrag!.placeholder);
          sizeCards();
          cardDrag!.placeholder.style.height = cardDrag!.placeholder.classList.contains('grow')
            ? ''
            : cardDrag!.r.height + 'px';
        });
      return;
    }
    const column =
      columns.find((c) => {
        const r = c.getBoundingClientRect();
        return mx >= r.left && mx <= r.right;
      }) ||
      columns.reduce(
        (a, c) => {
          const r = c.getBoundingClientRect(),
            d = Math.abs(mx - (r.left + r.right) / 2);
          return !a || d < a.d ? { c, d } : a;
        },
        null as { c: HTMLElement; d: number } | null,
      )!.c;
    const isMiddle = column === $(COLUMNS.middle),
      l = ([...column.children] as HTMLElement[]).filter((x) => x.dataset.card && x !== k && !x.hidden);
    // cards before the cursor: by vertical midpoint in the sides, by left/right half within a row in the middle
    const before = l.filter((x) => {
      const r = x.getBoundingClientRect();
      if (!isMiddle || x.classList.contains('whole')) return my > r.top + r.height / 2;
      return my > r.bottom || (my >= r.top && mx > r.left + r.width / 2);
    }).length;
    const target = l[before] ?? null;
    let after = cardDrag!.placeholder.nextElementSibling;
    if (after === k) after = k.nextElementSibling;
    if (cardDrag!.placeholder.parentNode === column && after === target) return; // place did not change: cards must not jump
    withSlide(() => {
      column.insertBefore(cardDrag!.placeholder, target);
      sizeCards();
      cardDrag!.placeholder.style.height =
        cardDrag!.placeholder.classList.contains('grow') || (isMiddle && column !== cardDrag!.startColumn)
          ? ''
          : cardDrag!.r.height + 'px';
    });
  });
  addEventListener(
    'click',
    (e) => {
      if (performance.now() - cardDragEnded < 80) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true,
  ); // the thing underneath must not be clicked on drop
  addEventListener('pointerup', endCardDrag);
  addEventListener('pointercancel', endCardDrag);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cardDrag?.started) {
      const t = cardDrag;
      cardDrag = null;
      t.target?.classList.remove('swapTarget');
      t.k.classList.remove('dragged');
      K.classList.remove('dragging');
      clearPlace(t.k);
      t.placeholder.remove();
      applyLayout();
    }
  });
}
