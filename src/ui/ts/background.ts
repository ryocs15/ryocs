import { K } from './core';
import { setting, S } from './state';
// "Random" background: a new pattern at start and each time the window goes to the tray (so it never changes in sight),
// never the one shown last (remembered across restarts)
export const ARKALAR = [
  'isik',
  'kabarcik',
  'serit',
  'aurora',
  'geometri',
  'dalga',
  'yildiz',
  'bokeh',
  'lav',
  'kar',
  'ates',
];
export let arkaR = '';
export function arkaRastgele() {
  if (!arkaR) {
    let son = '';
    try {
      son = localStorage.arkaSon || '';
    } catch {}
    const l = ARKALAR.filter((x) => x !== son);
    arkaR = l[Math.floor(Math.random() * l.length)];
    try {
      localStorage.arkaSon = arkaR;
    } catch {}
  }
  return arkaR;
}
export const arkaYenile = () => {
  arkaR = '';
  if (S && setting('arka') === 'rastgele') K.dataset.arka = arkaRastgele();
};
