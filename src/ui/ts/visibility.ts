import { K, api, notify } from './core';
import { kapat } from './dialog';
import { kilitle } from './profile';
import { setSonDk, tick } from './clock';
import { setUstSon } from './topbar';
import { drawClockExtra, drawCalendarExtra } from './extras';
import { setting, S, saveNow } from './state';
import { noteInfo } from './notes';
import { refreshBackground } from './background';
import { spotify } from './spotify';
import { loadNews, drawNews, newsCategory, trackSeen } from './news';
import { drawSystem } from './system';
import { pollClipboard } from './clipboard';
import { mail } from './mail';
import { setters } from './test';
import type { DialogEl } from './types';
// Hidden window (in the tray, set by Rust through gizlendi(), or minimized): reminders, timers and the focus round keep running,
// but nothing is redrawn every second and Spotify / news / mail / system / clipboard are not polled.
export let gorunmez = false;
export const gizliMi = () => gorunmez || document.hidden;
// Idle: no mouse or keyboard input for 5 minutes also pauses the moving background and the Spotify bars (the next input resumes them)
export const BOSTA_MS = 3e5;
export let sonGirdi = Date.now(),
  bosta = false;
export const uykuYaz = () => K.classList.toggle('uyku', gorunmez || bosta || !document.hasFocus());
export const girdi = () => {
  sonGirdi = Date.now();
  if (bosta) {
    bosta = false;
    uykuYaz();
  }
};
export const bostaDenetle = () => {
  const b = !gorunmez && Date.now() - sonGirdi >= BOSTA_MS;
  if (b !== bosta) {
    bosta = b;
    uykuYaz();
  }
};
export function gizlendi(g: boolean) {
  gorunmez = g;
  if (g) refreshBackground();
  if (!g) {
    sonGirdi = Date.now();
    bosta = false;
  }
  uykuYaz();
  if (!g && S) {
    setUstSon('');
    setSonDk(-1);
    tick();
    drawClockExtra();
    drawCalendarExtra();
    noteInfo();
    trackSeen(newsCategory());
    drawNews();
    spotify();
    loadNews();
    mail();
    drawSystem();
    pollClipboard();
  }
}
// Rust calls this when the window is closed (hidden to the tray)
export function kapandi() {
  gorunmez = true;
  uykuYaz();
  refreshBackground();
  for (const d of document.querySelectorAll<DialogEl>('dialog[open]')) kapat(d);
  if (S && !setting('tepsiBilgi')) {
    S.ayar.tepsiBilgi = true;
    api('/api/config').then((c) =>
      notify(
        L('RYOCS is running in the background'),
        `${L('To open it use ')}${c.data?.shortcut ? c.data.shortcut + L(' or ') : ''}${L('the tray icon. To quit completely, right-click the icon and choose Exit.')}`,
      ),
    );
  }
  saveNow();
  if (setting('pin')) kilitle();
}
// wiring, run once by main.ts at startup
export function initVisibility() {
  for (const o of ['pointermove', 'pointerdown', 'keydown', 'wheel'])
    addEventListener(o, girdi, { passive: true, capture: true });
  setInterval(bostaDenetle, 3e4);
  addEventListener('blur', uykuYaz);
  addEventListener('focus', girdi);
  addEventListener('focus', uykuYaz);
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  bosta: (v: boolean) => (bosta = v),
  gorunmez: (v: boolean) => (gorunmez = v),
  sonGirdi: (v: number) => (sonGirdi = v),
});
