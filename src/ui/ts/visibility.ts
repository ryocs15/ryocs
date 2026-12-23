import { K, api, notify } from './core';
import { closeDialog } from './dialog';
import { lockScreen } from './profile';
import { setLastMinute, tick } from './clock';
import { setTopbarLast } from './topbar';
import { drawClockExtra, drawCalendarExtra } from './extras';
import { setting, S, saveNow } from './state';
import { noteInfo } from './notes';
import { refreshBackground } from './background';
import { spotify } from './spotify';
import { loadNews, drawNews, newsCategory, trackSeen } from './news';
import { drawSystem } from './system';
import { pollClipboard } from './clipboard';
import { loadMail } from './mail';
import { showPlanTip } from './plan';
import { checkSync } from './sync';
import { setters } from './test';
import type { DialogEl } from './types';
// Hidden window (in the tray, set by Rust through hiddenChanged(), or minimized): reminders, timers and the focus round keep running,
// but nothing is redrawn every second and Spotify / news / mail / system / clipboard are not polled.
export let windowHidden = false;
export const isHidden = () => windowHidden || document.hidden;
// Idle: no mouse or keyboard input for 5 minutes also pauses the moving background and the Spotify bars (the next input resumes them)
export const IDLE_MS = 3e5;
export let lastInput = Date.now(),
  idle = false;
export const updateSleep = () => K.classList.toggle('asleep', windowHidden || idle || !document.hasFocus());
export const onInput = () => {
  lastInput = Date.now();
  if (idle) {
    idle = false;
    updateSleep();
  }
};
export const checkIdle = () => {
  const b = !windowHidden && Date.now() - lastInput >= IDLE_MS;
  if (b !== idle) {
    idle = b;
    updateSleep();
  }
};
export function hiddenChanged(hidden: boolean) {
  windowHidden = hidden;
  if (hidden) refreshBackground();
  if (!hidden) {
    lastInput = Date.now();
    idle = false;
  }
  updateSleep();
  if (hidden && setting('pin')) lockScreen();
  if (!hidden && S) {
    setTopbarLast('');
    setLastMinute(-1);
    tick();
    drawClockExtra();
    drawCalendarExtra();
    noteInfo();
    trackSeen(newsCategory());
    drawNews();
    spotify();
    loadNews();
    loadMail();
    drawSystem();
    pollClipboard();
    checkSync(true).then(showPlanTip); // it saves: a change before the answer would turn newer data elsewhere into a conflict
  }
}
// Rust calls this when the window is closed (hidden to the tray)
export function windowClosed() {
  windowHidden = true;
  updateSleep();
  refreshBackground();
  for (const d of document.querySelectorAll<DialogEl>('dialog[open]')) closeDialog(d);
  if (S && !setting('trayNoticeShown')) {
    S.settings.trayNoticeShown = true;
    api('/api/config').then((c) =>
      notify(
        L('RYOCS is running in the background'),
        `${L('To open it use ')}${c.data?.shortcut ? c.data.shortcut + L(' or ') : ''}${L('the tray icon. To quit completely, right-click the icon and choose Exit.')}`,
      ),
    );
  }
  saveNow();
  if (setting('pin')) lockScreen();
}
// wiring, run once by main.ts at startup
export function initVisibility() {
  for (const o of ['pointermove', 'pointerdown', 'keydown', 'wheel'])
    addEventListener(o, onInput, { passive: true, capture: true });
  setInterval(checkIdle, 3e4);
  setInterval(() => windowHidden && checkSync(false), 3e5);
  addEventListener('blur', updateSleep);
  addEventListener('focus', onInput);
  addEventListener('focus', updateSleep);
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  idle: (v: boolean) => (idle = v),
  windowHidden: (v: boolean) => (windowHidden = v),
  lastInput: (v: number) => (lastInput = v),
});
