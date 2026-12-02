import { $, K } from './core';
import { S, kaydet } from './state';
import { kayanPlanla } from './slider';
import { KOLON, boyutla, yerlesimUygula } from './layout';
// FLIP: cards that change place slide in from their old positions
export function kaydirarak(fn: () => void) {
  const els = [...document.querySelectorAll<HTMLElement>('main [data-kart],main .kartYer')].filter(
    (e) => !e.classList.contains('tasinan'),
  );
  const once = new Map(els.map((e) => [e, e.getBoundingClientRect()]));
  fn();
  if (K.dataset.anim === 'off') return;
  for (const [e, r] of once) {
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
// the dragged card; yer, r, kol0, hx and hy are set once the drag has started (basladi)
export interface Tas {
  k: HTMLElement;
  x: number;
  y: number;
  basladi: boolean;
  id: number;
  r: DOMRect;
  yer: HTMLElement;
  kol0: HTMLElement | null;
  hedef?: HTMLElement | null;
  hx: number;
  hy: number;
}
export let tas: Tas | null = null;
export const tutulabilir = (e: Event, k: HTMLElement) =>
  !(e.target as Element).closest<HTMLElement>('button,input,textarea,select,a,.seg,label') &&
  (e.target === k || !!(e.target as Element).closest<HTMLElement>('h2,.head h1,.saatUst'));
export const tasBitir = (e?: PointerEvent) => {
  if (!tas || (e && e.pointerId !== tas!.id)) return;
  const t = tas;
  tas = null;
  if (!t.basladi) return;
  const { k, yer, hedef } = t,
    r = k.getBoundingClientRect();
  hedef?.classList.remove('degisHedef');
  kaydirarak(() => {
    if (hedef) {
      const m = document.createComment('');
      hedef.before(m);
      yer.replaceWith(hedef);
      m.replaceWith(k);
    } // swap: the target takes the moved card's place
    else yer.replaceWith(k);
    k.classList.remove('tasinan');
    K.classList.remove('tasiyor');
    k.style.cssText = '';
    boyutla();
  });
  S.ayar.yerlesim = Object.fromEntries(
    Object.entries(KOLON).map(([n, sel]) => [
      n,
      ([...$(sel)!.children] as HTMLElement[]).map((x) => x.dataset.kart).filter(Boolean) as string[],
    ]),
  );
  kaydet();
  const n = k.getBoundingClientRect();
  if (K.dataset.anim !== 'off')
    k.animate([{ transform: `translate(${r.left - n.left}px,${r.top - n.top}px)` }, { transform: 'none' }], {
      duration: 280,
      easing: 'cubic-bezier(.2,.75,.3,1)',
    });
  tasBitti = performance.now();
  kayanPlanla();
};
export let tasBitti = 0;
// wiring, run once by main.ts at startup
export function initDrag() {
  document.querySelector<HTMLElement>('main')!.addEventListener('pointerdown', (e) => {
    const k = (e.target as Element).closest<HTMLElement>('[data-kart]');
    if (e.button || !k || !S || !tutulabilir(e, k)) return;
    tas = { k, x: e.clientX, y: e.clientY, basladi: false, id: e.pointerId } as Tas;
  });
  addEventListener('pointermove', (e) => {
    if (!tas || e.pointerId !== tas!.id) return;
    const { k } = tas;
    if (!tas!.basladi) {
      if (Math.hypot(e.clientX - tas!.x, e.clientY - tas!.y) < 6) return;
      tas!.basladi = true;
      getSelection()?.removeAllRanges();
      const r = k.getBoundingClientRect();
      tas!.r = r;
      const yer = document.createElement('div');
      yer.className =
        'kartYer' + (k.classList.contains('tam') ? ' tam' : '') + (k.classList.contains('buyur') ? ' buyur' : '');
      yer.dataset.yer = k.dataset.kart;
      if (!k.classList.contains('buyur')) yer.style.height = r.height + 'px';
      tas!.yer = yer;
      tas!.kol0 = k.parentElement;
      k.before(yer);
      Object.assign(k.style, {
        left: r.left + 'px',
        top: r.top + 'px',
        width: r.width + 'px',
        height: r.height + 'px',
      });
      k.classList.add('tasinan');
      K.classList.add('tasiyor');
      boyutla();
    }
    k.style.translate = `${e.clientX - tas!.x}px ${e.clientY - tas!.y}px`;
    // target column: the one under the cursor, otherwise the nearest
    const kollar = Object.values(KOLON).map((x) => $(x)!),
      mx = e.clientX,
      my = e.clientY;
    // over the middle of another card: on drop it swaps with that card (near its edges it is inserted between)
    const alt = document.elementFromPoint(mx, my)?.closest<HTMLElement>('main [data-kart]');
    let degis: HTMLElement | null = null;
    if (alt && alt !== k) {
      const r = alt.getBoundingClientRect(),
        py = Math.min(r.height * 0.25, 60);
      if (mx > r.left + r.width * 0.15 && mx < r.right - r.width * 0.15 && my > r.top + py && my < r.bottom - py)
        degis = alt;
    }
    // the chosen card stays chosen while hovered or until the cursor moves 40 px: no flicker when cards shift as the gap returns
    if (!degis && tas!.hedef && (alt === tas!.hedef || Math.hypot(mx - tas!.hx, my - tas!.hy) < 40)) degis = tas!.hedef;
    if (degis !== tas!.hedef) {
      tas!.hedef?.classList.remove('degisHedef');
      degis?.classList.add('degisHedef');
      tas!.hedef = degis;
      tas!.hx = mx;
      tas!.hy = my;
    }
    if (degis) {
      // a swap is relative to the card's original place: if it was inserted on the way, the gap returns to the original place
      if (tas!.yer.nextElementSibling !== k)
        kaydirarak(() => {
          k.before(tas!.yer);
          boyutla();
          tas!.yer.style.height = tas!.yer.classList.contains('buyur') ? '' : tas!.r.height + 'px';
        });
      return;
    }
    const kol =
      kollar.find((c) => {
        const r = c.getBoundingClientRect();
        return mx >= r.left && mx <= r.right;
      }) ||
      kollar.reduce(
        (a, c) => {
          const r = c.getBoundingClientRect(),
            d = Math.abs(mx - (r.left + r.right) / 2);
          return !a || d < a.d ? { c, d } : a;
        },
        null as { c: HTMLElement; d: number } | null,
      )!.c;
    const orta = kol === $(KOLON.orta),
      l = ([...kol.children] as HTMLElement[]).filter((x) => x.dataset.kart && x !== k && !x.hidden);
    // cards before the cursor: by vertical midpoint in the sides, by left/right half within a row in the middle
    const once = l.filter((x) => {
      const r = x.getBoundingClientRect();
      if (!orta || x.classList.contains('tam')) return my > r.top + r.height / 2;
      return my > r.bottom || (my >= r.top && mx > r.left + r.width / 2);
    }).length;
    const hedef = l[once] ?? null;
    let sonra = tas!.yer.nextElementSibling;
    if (sonra === k) sonra = k.nextElementSibling;
    if (tas!.yer.parentNode === kol && sonra === hedef) return; // place did not change: cards must not jump
    kaydirarak(() => {
      kol.insertBefore(tas!.yer, hedef);
      boyutla();
      tas!.yer.style.height =
        tas!.yer.classList.contains('buyur') || (orta && kol !== tas!.kol0) ? '' : tas!.r.height + 'px';
    });
  });
  addEventListener(
    'click',
    (e) => {
      if (performance.now() - tasBitti < 80) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true,
  ); // the thing underneath must not be clicked on drop
  addEventListener('pointerup', tasBitir);
  addEventListener('pointercancel', tasBitir);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && tas?.basladi) {
      const t = tas;
      tas = null;
      t.hedef?.classList.remove('degisHedef');
      t.k.classList.remove('tasinan');
      K.classList.remove('tasiyor');
      t.k.style.cssText = '';
      t.yer.remove();
      yerlesimUygula();
    }
  });
}
