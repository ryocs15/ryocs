// lang: tr
// 1.1.5: the moving background pauses after 5 minutes without input and resumes on the next input or when the window is shown
const { equal } = RT;
const asleep = () => document.documentElement.classList.contains('asleep');
R.set({ windowHidden: false });
R.set({ idle: false });
R.set({ lastInput: Date.now() });
R.checkIdle();
equal('active: not idle', R.idle, false);
R.set({ lastInput: Date.now() - R.IDLE_MS - 1000 });
R.checkIdle();
equal('5 min without input: idle and paused', [R.idle, asleep()], [true, true]);
dispatchEvent(new PointerEvent('pointermove'));
equal('mouse moves: awake', R.idle, false);
R.set({ lastInput: Date.now() - R.IDLE_MS - 1000 });
R.checkIdle();
dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
equal('key press: awake', R.idle, false);
R.set({ lastInput: Date.now() - R.IDLE_MS - 1000 });
R.set({ windowHidden: true });
R.checkIdle();
equal('in the tray: not counted as idle (already paused)', R.idle, false);
R.hiddenChanged(false);
equal(
  'shown again: the idle clock restarts',
  [R.windowHidden, R.idle, Date.now() - R.lastInput < 1000],
  [false, false, true],
);
