// dil: tr
// 1.1.5: the moving background pauses after 5 minutes without input and resumes on the next input or when the window is shown
const { esit } = RT;
const uyku = () => document.documentElement.classList.contains('uyku');
R.set({ gorunmez: false });
R.set({ bosta: false });
R.set({ sonGirdi: Date.now() });
R.bostaDenetle();
esit('active: not idle', R.bosta, false);
R.set({ sonGirdi: Date.now() - R.BOSTA_MS - 1000 });
R.bostaDenetle();
esit('5 min without input: idle and paused', [R.bosta, uyku()], [true, true]);
dispatchEvent(new PointerEvent('pointermove'));
esit('mouse moves: awake', R.bosta, false);
R.set({ sonGirdi: Date.now() - R.BOSTA_MS - 1000 });
R.bostaDenetle();
dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
esit('key press: awake', R.bosta, false);
R.set({ sonGirdi: Date.now() - R.BOSTA_MS - 1000 });
R.set({ gorunmez: true });
R.bostaDenetle();
esit('in the tray: not counted as idle (already paused)', R.bosta, false);
R.gizlendi(false);
esit(
  'shown again: the idle clock restarts',
  [R.gorunmez, R.bosta, Date.now() - R.sonGirdi < 1000],
  [false, false, true],
);
