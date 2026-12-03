// lang: tr
// Spotify card: podcasts, seek, device / shuffle / repeat menu, opening in Spotify, a poll right at the track end
const { equal, truthy, q, wait } = RT;
const requests: any = [];
let state: any = null;
const f0 = window.fetch;
const ep = {
  id: 'e1',
  name: 'Bölüm 12',
  duration_ms: 180000,
  images: [{ url: 'https://i.scdn.co/image/ep' }],
  show: { name: 'Bilim Podcast' },
  external_urls: { spotify: 'https://open.spotify.com/episode/e1' },
};
const track = {
  id: 't1',
  name: 'Şarkı',
  duration_ms: 200000,
  album: { images: [{ url: 'https://i.scdn.co/image/al' }] },
  artists: [{ name: 'Sanatçı' }],
  external_urls: { spotify: 'https://open.spotify.com/track/t1' },
};
state = {
  is_playing: true,
  progress_ms: 60000,
  item: ep,
  shuffle_state: false,
  repeat_state: 'off',
  device: { name: 'Masaüstü', volume_percent: 50 },
};
(window as any).fetch = async (p: any, a: any) => {
  if (p.startsWith('/api/spotify') || p === '/api/open') {
    requests.push([p, a?.body ? JSON.parse(a.body) : null]);
    const v =
      p === '/api/spotify'
        ? state
        : p === '/api/spotify/devices'
          ? {
              devices: [
                { id: 'd1', name: 'Masaüstü', is_active: true },
                { id: 'd2', name: 'Telefon', is_active: false },
                { id: 'd3', name: 'Kısıtlı', is_restricted: true },
              ],
            }
          : p === '/api/spotify/queue'
            ? { queue: [] }
            : null;
    return { json: async () => ({ status: 'ok', data: v }) };
  }
  return f0(p, a);
};
for (const x of document.querySelectorAll('dialog[open]')) x.close();
R.set({ spBusy: false });
await R.spotify('');
await wait(50);
equal(
  'podcast: episode, show, cover',
  [q('#sp .tr b').textContent, q('#sp .tr span').textContent, q('#sp img')?.getAttribute('src')],
  ['Bölüm 12', 'Bilim Podcast', 'https://i.scdn.co/image/ep'],
);
equal('device line', q('#sp .spDevice').textContent, 'Masaüstü');
// open in Spotify
requests.length = 0;
q('#sp .tr b').click();
await wait(20);
equal('title opens Spotify', requests[0], ['/api/open', { url: 'https://open.spotify.com/episode/e1' }]);
// seek: click in the middle, then the arrow key
const bar = q('#spSeek'),
  k = bar.getBoundingClientRect();
requests.length = 0;
bar.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: k.left + k.width / 2, clientY: k.top + 5 }));
await wait(450);
const seek = requests.find((x: any) => x[0] === '/api/spotify/seek');
truthy('click seeks to the middle', seek && Math.abs(seek[1].ms - 90000) < 2000);
equal('bar moves at once', Math.round(parseFloat(q('#spBar').style.width)), 50);
await wait(700);
requests.length = 0;
R.set({ spPos: { p: 90000, d: 180000, t: Date.now(), on: false } });
for (let i = 0; i < 5; i++)
  q('#spSeek').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
await wait(450);
equal(
  'held arrow key: one request, +50 s',
  requests.filter((x: any) => x[0] === '/api/spotify/seek').map((x: any) => x[1]),
  [{ ms: 140000 }],
);
await wait(700);
// menu: shuffle, repeat, devices (active and restricted ones are left out)
state = { ...state, item: track };
R.set({ spLastHtml: '' });
await R.spotify('');
await wait(50);
q('#sp .spDevice').click();
await wait(80);
const items = () => [...q('#menu').querySelectorAll('button')].map((b) => b.textContent);
equal('menu items', items(), ['Karışık çal', 'Listeyi tekrarla', 'Şurada çal: Telefon', 'Spotify’da aç', 'Kart']);
requests.length = 0;
[...q('#menu').querySelectorAll('button')].find((b) => b.textContent === 'Şurada çal: Telefon').click();
await wait(30);
equal('transfer', requests[0], ['/api/spotify/transfer', { id: 'd2' }]);
await wait(700);
requests.length = 0;
R.spMenu(10, 10);
await wait(80);
[...q('#menu').querySelectorAll('button')].find((b) => b.textContent === 'Karışık çal').click();
await wait(30);
equal('shuffle on', requests.find((x: any) => x[0] === '/api/spotify/shuffle')?.[1], { on: true });
await wait(700);
state = { ...state, shuffle_state: true, repeat_state: 'context' };
R.set({ spLastHtml: '' });
await R.spotify('');
equal('device line shows shuffle and repeat', q('#sp .spDevice').textContent, 'Masaüstü · karışık · tekrar');
R.spMenu(10, 10);
await wait(80);
equal('repeat goes on to the track', items().slice(0, 2), ['Karışık çalmayı kapat', 'Bu şarkıyı tekrarla']);
[...q('#menu').querySelectorAll('button')].find((x) => x.textContent === 'Bu şarkıyı tekrarla').click();
await wait(700);
equal('repeat sent', requests.find((x: any) => x[0] === '/api/spotify/repeat')?.[1], { mode: 'track' });
q('#menu').hidePopover();
// right-click: the player opens the same menu, the title bar keeps the card menu
q('#sp .tr span').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 20, clientY: 20 }));
await wait(80);
equal('right-click on the player: player menu', items()[0], 'Karışık çalmayı kapat');
q('#menu').hidePopover();
q('[data-card=spotify] h2').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 20, clientY: 20 }));
await wait(80);
equal('right-click on the title: card menu', items()[0], 'Spotify ayarları…');
q('#menu').hidePopover();
// a refused seek: the real position comes back
{
  const f1 = window.fetch;
  (window as any).fetch = async (p: any, a: any) =>
    p === '/api/spotify/seek' ? { json: async () => ({ status: '403: premium' }) } : f1(p, a);
  state = { ...state, is_playing: false, progress_ms: 20000 };
  R.set({ spLastHtml: '' });
  await R.spotify('');
  R.spSeek(150000);
  await wait(700);
  equal(
    'refused seek: bar back',
    [Math.round(parseFloat(q('#spBar').style.width)), q('#toast').textContent.startsWith('Komut reddedildi')],
    [10, true],
  );
  (window as any).fetch = f1;
}
// a slow device list: the menu opens without it after 1.5 s
{
  const f1 = window.fetch;
  (window as any).fetch = async (p: any, a: any) => (p === '/api/spotify/devices' ? new Promise(() => {}) : f1(p, a));
  const t0 = Date.now();
  await R.spMenu(10, 10);
  equal(
    'slow devices: menu after 1.5 s, no devices',
    [Date.now() - t0 < 2500, items().some((x) => x.startsWith('Şurada çal'))],
    [true, false],
  );
  q('#menu').hidePopover();
  (window as any).fetch = f1;
}
// the track ends: one extra poll right after it
// counted by the timer it sets, not by requests: the normal 5 s poll may also land in the wait (flaky in CI)
{
  const st = window.setTimeout;
  let n = 0;
  window.setTimeout = (f, ms, ...x) => {
    if (ms === 900) n++;
    return st(f, ms, ...x);
  };
  R.set({ spPos: { p: 199500, d: 200000, t: Date.now() - 1000, on: true } });
  R.drawProgress();
  R.drawProgress();
  window.setTimeout = st;
  equal('track end: one extra poll', n, 1);
}
