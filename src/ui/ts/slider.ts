// Sliding selection indicator: .seg transitions and note tabs. Even when the card is redrawn (weather, notes) the indicator
// starts from the last position of the same set, so it slides on every click.
export const lastSlider = new Map<string, number[]>();
export function updateSliders() {
  for (const g of document.querySelectorAll<HTMLElement>('.seg,#noteTabs')) {
    const a = g.querySelector<HTMLElement>('[aria-pressed=true]'),
      k = g.id || g.getAttribute('aria-label') || '';
    if (!a || !a.offsetWidth) {
      g.classList.remove('sliding');
      delete g.dataset.kp;
      continue;
    } // no selection, or in a closed dialog
    const p = [a.offsetLeft, a.offsetWidth, a.offsetTop, a.offsetHeight],
      next = p.join();
    if (g.dataset.kp === next) continue;
    const write = (q: number[]) => {
      g.style.setProperty('--slideX', q[0] + 'px');
      g.style.setProperty('--slideW', q[1] + 'px');
      g.style.setProperty('--slideY', q[2] + 'px');
      g.style.setProperty('--slideH', q[3] + 'px');
    };
    if (!g.dataset.kp) {
      // a freshly drawn set: start from the previous position (otherwise settle without animation)
      const o = lastSlider.get(k);
      g.classList.add('sliding', 'placed');
      write(o || p);
      void g.offsetWidth;
      g.classList.remove('placed');
    }
    write(p);
    g.dataset.kp = next;
    lastSlider.set(k, p);
  }
}
export let sliderFrame = 0;
export const planSliders = () => {
  if (!sliderFrame)
    sliderFrame = requestAnimationFrame(() => {
      sliderFrame = 0;
      updateSliders();
    });
};
// wiring, run once by main.ts at startup
export function initSlider() {
  new MutationObserver(planSliders).observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['aria-pressed', 'open'],
  });
  addEventListener('resize', planSliders);
  document.fonts?.ready.then(planSliders);
}
