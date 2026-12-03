// dil: en
// sure: 25000
// Window in the tray: no per-second redraws and no Spotify polling, but a focus round still ends with its notification
const { esit, dogru, q, bek } = RT;
const f0 = window.fetch,
  istek: any = [];
(window as any).fetch = async (p: any, a: any) => {
  istek.push(p);
  if (p === '/api/notify' || (p === '/api/state' && a?.method === 'POST'))
    return { json: async () => ({ status: 'ok' }) };
  return f0(p, a);
};
R.windowClosed();
q('#clockTime').textContent = 'x';
istek.length = 0;
await bek(6500);
esit(
  'hidden: clock not redrawn, Spotify not polled',
  [q('#clockTime').textContent, istek.filter((p: any) => p === '/api/spotify').length],
  ['x', 0],
);
R.set({ focusRound: { mod: 'calisma', kalan: 0, bitis: Date.now() - 1000 } });
R.tick();
await bek(50);
dogru('hidden: the focus round still ends', R.focusRound.mod === 'mola' && istek.includes('/api/notify'));
R.hiddenChanged(false);
await bek(100);
dogru('shown again: redrawn and polled', q('#clockTime').textContent !== 'x' && istek.includes('/api/spotify'));
