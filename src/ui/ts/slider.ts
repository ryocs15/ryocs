// Sliding selection indicator: .seg transitions and note tabs. Even when the card is redrawn (weather, notes) the indicator
// starts from the last position of the same set, so it slides on every click.
export const kayanSon = new Map<string, number[]>();
export function kayanGuncelle() {
  for (const g of document.querySelectorAll<HTMLElement>('.seg,#nsek')) {
    const a = g.querySelector<HTMLElement>('[aria-pressed=true]'),
      k = g.id || g.getAttribute('aria-label') || '';
    if (!a || !a.offsetWidth) {
      g.classList.remove('kayan');
      delete g.dataset.kp;
      continue;
    } // no selection, or in a closed dialog
    const p = [a.offsetLeft, a.offsetWidth, a.offsetTop, a.offsetHeight],
      yeni = p.join();
    if (g.dataset.kp === yeni) continue;
    const yaz = (q: number[]) => {
      g.style.setProperty('--kx', q[0] + 'px');
      g.style.setProperty('--kw', q[1] + 'px');
      g.style.setProperty('--ky', q[2] + 'px');
      g.style.setProperty('--kh', q[3] + 'px');
    };
    if (!g.dataset.kp) {
      // a freshly drawn set: start from the previous position (otherwise settle without animation)
      const o = kayanSon.get(k);
      g.classList.add('kayan', 'ilk');
      yaz(o || p);
      void g.offsetWidth;
      g.classList.remove('ilk');
    }
    yaz(p);
    g.dataset.kp = yeni;
    kayanSon.set(k, p);
  }
}
export let kayanIstek = 0;
export const kayanPlanla = () => {
  if (!kayanIstek)
    kayanIstek = requestAnimationFrame(() => {
      kayanIstek = 0;
      kayanGuncelle();
    });
};
// wiring, run once by main.ts at startup
export function initSlider() {
  new MutationObserver(kayanPlanla).observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['aria-pressed', 'open'],
  });
  addEventListener('resize', kayanPlanla);
  document.fonts?.ready.then(kayanPlanla);
}
