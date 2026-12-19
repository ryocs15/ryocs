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
// the screen's rate: median gap of 31 frames (a slow first frame does not count); never resolves while the window is hidden
export const frameRate = () =>
  new Promise<number>((done) => {
    const t: number[] = [];
    const step = (now: number) => {
      t.push(now);
      if (t.length < 31) return requestAnimationFrame(step);
      const g = t
        .slice(1)
        .map((x, i) => x - t[i])
        .sort((a, b) => a - b);
      done(1000 / g[g.length >> 1]);
    };
    requestAnimationFrame(step);
  });
// steps that match the screen's own rate fall between frames and stutter: only faster screens are limited
export function limitFrames(fps: number) {
  for (const e of document.querySelectorAll('#backdrop i'))
    for (const a of e.getAnimations()) {
      const ms = Number(a.effect!.getTiming().duration);
      a.effect!.updateTiming({ easing: fps > 90 ? 'steps(' + Math.round((ms / 1000) * 60) + ')' : 'linear' });
    }
}
let measuring = false;
async function measure() {
  if (measuring) return;
  measuring = true;
  try {
    limitFrames(await frameRate());
  } finally {
    measuring = false;
  }
}
// on battery only the pattern stands still (css)
export const batteryChanged = (charging: boolean) => K.classList.toggle('onBattery', !charging);
export function initBackground() {
  document.getElementById('backdrop')!.addEventListener('animationstart', measure);
  window.addEventListener('focus', measure);
  // a missing API or a failed promise changes nothing: the pattern keeps moving
  (
    navigator as Navigator & {
      getBattery?: () => Promise<{ charging: boolean; onchargingchange: (() => void) | null }>;
    }
  )
    .getBattery?.()
    .then((b) => {
      batteryChanged(b.charging);
      b.onchargingchange = () => batteryChanged(b.charging);
    })
    .catch(() => {});
}
