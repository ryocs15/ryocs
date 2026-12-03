// lang: en
// time: 25000
// Window in the tray: no per-second redraws and no Spotify polling, but a focus round still ends with its notification
const { equal, truthy, q, wait } = RT;
const f0 = window.fetch,
  requests: any = [];
(window as any).fetch = async (p: any, a: any) => {
  requests.push(p);
  if (p === '/api/notify' || (p === '/api/state' && a?.method === 'POST'))
    return { json: async () => ({ status: 'ok' }) };
  return f0(p, a);
};
R.windowClosed();
q('#clockTime').textContent = 'x';
requests.length = 0;
await wait(6500);
equal(
  'hidden: clock not redrawn, Spotify not polled',
  [q('#clockTime').textContent, requests.filter((p: any) => p === '/api/spotify').length],
  ['x', 0],
);
R.set({ focusRound: { mod: 'calisma', kalan: 0, bitis: Date.now() - 1000 } });
R.tick();
await wait(50);
truthy('hidden: the focus round still ends', R.focusRound.mod === 'mola' && requests.includes('/api/notify'));
R.hiddenChanged(false);
await wait(100);
truthy('shown again: redrawn and polled', q('#clockTime').textContent !== 'x' && requests.includes('/api/spotify'));
