import { K } from './core';
import { setting, S } from './state';
import { VALUES, fromWord, toWord } from './stored';
// "Random" background: a new pattern at start and each time the window goes to the tray (so it never changes in sight),
// never the one shown last (remembered across restarts)
export const BACKGROUNDS = [
  'light',
  'bubbles',
  'ribbon',
  'aurora',
  'geometry',
  'waves',
  'stars',
  'bokeh',
  'lava',
  'snow',
  'fireflies',
];
export let randomBackground = '';
export function pickBackground() {
  if (!randomBackground) {
    let last = '';
    try {
      last = fromWord(VALUES.background, localStorage[STORAGE.lastBackground] || ''); // the storage keeps the saved words
    } catch {}
    const l = BACKGROUNDS.filter((x) => x !== last);
    randomBackground = l[Math.floor(Math.random() * l.length)];
    try {
      localStorage[STORAGE.lastBackground] = toWord(VALUES.background, randomBackground);
    } catch {}
  }
  return randomBackground;
}
export const refreshBackground = () => {
  randomBackground = '';
  if (S && setting('background') === 'random') K.dataset.background = pickBackground();
};
