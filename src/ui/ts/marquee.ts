import { K } from './core';

// Marquee: text cut with "…" scrolls to show all of it on hover (or keyboard focus)
export let kayYazi: { el: HTMLElement; kap: Element; a: Animation } | null = null;
export const kisa = (x: HTMLElement) =>
  x.nodeType === 1 && x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).textOverflow === 'ellipsis';
export function yaziKaydir(e: Pick<Event, 'target'>) {
  const t = e.target as HTMLElement;
  if (t.nodeType !== 1 || kayYazi?.kap.contains(t)) return;
  const sat = t.closest<HTMLElement>('button,[role=button],[role=option],.row,li,a,h2,label,.cip'),
    kap = sat || t;
  let el: HTMLElement | null | undefined = null;
  for (let x: HTMLElement | null = t; x && x !== kap.parentElement; x = x.parentElement)
    if (kisa(x)) {
      el = x;
      break;
    }
  if (!el && sat) el = [...sat.querySelectorAll<HTMLElement>('*')].find(kisa); // hovering anywhere on the row scrolls the truncated text inside it
  yaziDur();
  if (!el || K.dataset.anim === 'off') return;
  const d = el.scrollWidth - el.clientWidth;
  el.style.textOverflow = 'clip';
  kayYazi = {
    el,
    kap,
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
export function yaziDur() {
  if (!kayYazi) return;
  kayYazi.a.cancel();
  kayYazi.el.style.textOverflow = '';
  kayYazi = null;
}
// wiring, run once by main.ts at startup
export function initMarquee() {
  document.addEventListener('mouseover', yaziKaydir);
  document.addEventListener('focusin', yaziKaydir);
  document.addEventListener('mouseout', (e) => {
    if (kayYazi && !kayYazi.kap.contains(e.relatedTarget as Node)) yaziDur();
  });
  document.addEventListener('focusout', (e) => {
    if (kayYazi && !kayYazi.kap.contains(e.relatedTarget as Node)) yaziDur();
  });
}
