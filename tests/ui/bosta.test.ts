// dil: tr
// 1.1.5: the moving background pauses after 5 minutes without input and resumes on the next input or when the window is shown
const { esit } = RT;
const uyku = () => document.documentElement.classList.contains('asleep');
R.set({ windowHidden: false });
R.set({ idle: false });
R.set({ lastInput: Date.now() });
R.checkIdle();
esit('active: not idle', R.idle, false);
R.set({ lastInput: Date.now() - R.IDLE_MS - 1000 });
R.checkIdle();
esit('5 min without input: idle and paused', [R.idle, uyku()], [true, true]);
dispatchEvent(new PointerEvent('pointermove'));
esit('mouse moves: awake', R.idle, false);
R.set({ lastInput: Date.now() - R.IDLE_MS - 1000 });
R.checkIdle();
dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
esit('key press: awake', R.idle, false);
R.set({ lastInput: Date.now() - R.IDLE_MS - 1000 });
R.set({ windowHidden: true });
R.checkIdle();
esit('in the tray: not counted as idle (already paused)', R.idle, false);
R.hiddenChanged(false);
esit(
  'shown again: the idle clock restarts',
  [R.windowHidden, R.idle, Date.now() - R.lastInput < 1000],
  [false, false, true],
);
