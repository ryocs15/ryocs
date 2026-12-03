import { K } from './core';
import { setting, S } from './state';
// "Random" background: a new pattern at start and each time the window goes to the tray (so it never changes in sight),
// never the one shown last (remembered across restarts)
export const BACKGROUNDS = [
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
export let randomBackground = '';
export function pickBackground() {
  if (!randomBackground) {
    let last = '';
    try {
      last = localStorage.arkaSon || '';
    } catch {}
    const l = BACKGROUNDS.filter((x) => x !== last);
    randomBackground = l[Math.floor(Math.random() * l.length)];
    try {
      localStorage.arkaSon = randomBackground;
    } catch {}
  }
  return randomBackground;
}
export const refreshBackground = () => {
  randomBackground = '';
  if (S && setting('background') === 'rastgele') K.dataset.arka = pickBackground();
};
