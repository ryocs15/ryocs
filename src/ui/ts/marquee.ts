import { K } from './core';

// Marquee: text cut with "…" scrolls to show all of it on hover (or keyboard focus)
export let movingText: { el: HTMLElement; holder: Element; a: Animation } | null = null;
export const isCut = (x: HTMLElement) =>
  x.nodeType === 1 && x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).textOverflow === 'ellipsis';
export function startMarquee(e: Pick<Event, 'target'>) {
  const t = e.target as HTMLElement;
  if (t.nodeType !== 1 || movingText?.holder.contains(t)) return;
  const rowEl = t.closest<HTMLElement>('button,[role=button],[role=option],.row,li,a,h2,label,.chip'),
    holder = rowEl || t;
  let el: HTMLElement | null | undefined = null;
  for (let x: HTMLElement | null = t; x && x !== holder.parentElement; x = x.parentElement)
    if (isCut(x)) {
      el = x;
      break;
    }
  if (!el && rowEl) el = [...rowEl.querySelectorAll<HTMLElement>('*')].find(isCut); // hovering anywhere on the row scrolls the truncated text inside it
  stopMarquee();
  if (!el || K.dataset.anim === 'off') return;
  const d = el.scrollWidth - el.clientWidth;
  el.style.textOverflow = 'clip';
  movingText = {
    el,
    holder,
    a: el.animate(
      [
        { textIndent: '0' },
        { textIndent: '0', offset: 0.12 },
        { textIndent: -d + 'px', offset: 0.88 },
        { textIndent: -d + 'px' },
      ],
      { duration: 1400 + d * 28, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' },
    ),
  };
}
export function stopMarquee() {
  if (!movingText) return;
  movingText.a.cancel();
  movingText.el.style.textOverflow = '';
  movingText = null;
}
// wiring, run once by main.ts at startup
export function initMarquee() {
  document.addEventListener('mouseover', startMarquee);
  document.addEventListener('focusin', startMarquee);
  document.addEventListener('mouseout', (e) => {
    if (movingText && !movingText.holder.contains(e.relatedTarget as Node)) stopMarquee();
  });
  document.addEventListener('focusout', (e) => {
    if (movingText && !movingText.holder.contains(e.relatedTarget as Node)) stopMarquee();
  });
}
