// The Music card: what Windows plays without a Spotify sign-in, and beside a Spotify connection
const { equal, truthy, q, wait } = RT;
const can = { play: true, pause: true, next: true, previous: true, seek: true, shuffle: true, repeat: true };
const song = {
  id: 'Spotify.exe',
  app: 'Spotify',
  key: 'k1',
  title: 'Song <b>one</b>',
  artist: 'Someone',
  album: 'Al',
  playing: true,
  position: 30000,
  duration: 200000,
  can,
  shuffle: false,
  repeat: 'off',
  cover: 'data:image/png;base64,AAAA',
};
const video = { ...song, id: 'MSEdge', app: 'Microsoft Edge', key: 'k2', title: 'A video', artist: '', cover: null };
let music: any = { status: 'ok', data: song },
  sp: any = { status: 'no_credentials' };
let asked: any[] = [];
const cached: string[] = [];
const f0 = window.fetch;
(window as any).fetch = async (p: string, o: any) => {
  const body = o?.body ? JSON.parse(o.body) : null;
  if (p.startsWith('/api/music') || p.startsWith('/api/spotify')) {
    asked.push([p, body]);
    return { json: async () => (p.startsWith('/api/music?') ? music : p === '/api/spotify' ? sp : { status: 'ok' }) };
  }
  if (p === '/api/cache' && o?.body) cached.push(o.body);
  return f0(p as any, o);
};
document.querySelectorAll('dialog[open]').forEach((d: any) => d.close());
R.set({ spBusy: false });
const load = async () => {
  asked = [];
  R.set({ spLastHtml: '' });
  await R.spotify('');
  await wait(20);
};
const paths = () => asked.map((x) => x[0]);
const title = () => q('#sp .tr b')?.textContent;
const button = (c: string) => q(`#sp [data-c=${c}]`);

equal('the name', q('[data-card=spotify] h2').firstChild.textContent.trim(), 'Music');
await load();
equal(
  'title, artist and player',
  [title(), q('#sp .tr span').textContent, q('.spDevice').textContent],
  ['Song <b>one</b>', 'Someone', 'Spotify'],
);
equal('the title is text', q('#sp .tr b b'), null);
equal('cover', q('#sp img').getAttribute('src'), song.cover);
equal('no prompt, volume or heart', [q('#sp [data-setup]'), q('#volume').hidden, q('.spLike')], [null, true, null]);
equal('no queue is asked for', paths().filter((p) => p.includes('queue')).length, 0);
equal('the first time without a cover', paths().at(-1), '/api/music?cover=');
truthy('the bar', q('#spTime').textContent.startsWith('0:30 / 3:20'));

// the same song again: the cover is not sent and stays; another one: never the old cover
const { cover: _, ...again } = song;
music = { status: 'ok', data: { ...again, cover: 'data:image/png;base64,BBBB' } };
await load();
equal('just after a new song the cover is asked for again', paths().at(-1), '/api/music?cover=');
equal('a late cover replaces the old one', q('#sp img')?.getAttribute('src'), 'data:image/png;base64,BBBB');
music = { status: 'ok', data: again };
R.coverAge(5000);
await load();
equal('asks with the key it has', paths().at(-1), '/api/music?cover=k1');
equal('the cover stays', q('#sp img')?.getAttribute('src'), 'data:image/png;base64,BBBB');
music = { status: 'ok', data: video };
await load();
equal(
  'another player, without a cover',
  [title(), q('#sp img'), q('.spDevice').textContent],
  ['A video', null, 'Microsoft Edge'],
);

// buttons
music = { status: 'ok', data: song };
await load();
asked = [];
button('pause').click();
await wait(700);
equal('pause goes to that player', asked[0], ['/api/music/pause', { id: 'Spotify.exe' }]);
asked = [];
R.spSeek(60000);
await wait(600);
equal('seek', asked[0], ['/api/music/seek', { ms: 60000, id: 'Spotify.exe' }]);
music = {
  status: 'ok',
  data: {
    ...video,
    duration: 0,
    can: { ...can, next: false, previous: false, seek: false, shuffle: false, repeat: false },
  },
};
await load();
equal(
  'what the player does not allow is off',
  [button('next').disabled, button('previous').disabled, button('pause').disabled],
  [true, true, false],
);
equal('no length: no bar', q('#spSeek'), null);
music.data.duration = 90000;
await load();
equal('no seeking: the bar is no control', q('#spSeek').getAttribute('role'), null);
asked = [];
R.spSeek(1000);
await wait(500);
equal('and does nothing', paths().filter((p) => p.includes('seek')).length, 0);
await R.spMenu(5, 5);
const names = () =>
  R.lastMenu()
    .filter(Array.isArray)
    .map((o: any) => o[0]);
equal(
  'no shuffle or repeat in its menu',
  names().some((n: string) => /huffle|epeat/.test(n)),
  false,
);
truthy('the menu offers the connection', names().includes('Connect Spotify for likes, queue and other devices'));
music = { status: 'ok', data: song };
await load();
await R.spMenu(5, 5);
asked = [];
R.lastMenu().find((o: any) => o?.[0] === 'Shuffle')[1]();
await wait(20);
equal('shuffle', asked[0], ['/api/music/shuffle', { on: true, id: 'Spotify.exe' }]);
await wait(600);

// nothing, an old Windows, a player that hangs
music = { status: 'ok', data: null };
await load();
equal('the sound wave stops', q('[data-card=spotify]').classList.contains('playing'), false);
truthy('nothing plays', q('#sp').textContent.includes('Nothing is playing right now'));
truthy('the connection is offered', !!q('#sp [data-setup=spotify]'));
music = { status: 'no_media' };
await load();
truthy('old Windows', q('#sp').textContent.includes('This Windows cannot tell what is playing'));
music = { status: 'ok', data: song };
await load();
music = { status: 'The player does not answer' };
await load();
equal('a hanging player: the last view stays', title(), 'Song <b>one</b>');

// other players switched off
R.S.settings.otherPlayers = false;
music = { status: 'ok', data: song };
await load();
truthy('asks for Spotify only', paths().at(-1).endsWith('&spotify=1'));
delete R.S.settings.otherPlayers;

// closed card
R.setCardOpen('spotify', false);
asked = [];
await R.spotify();
equal('closed: nothing is asked', asked.length, 0);
R.setCardOpen('spotify', true);
await wait(50);
R.saveCache();
await wait(2500);
equal(
  'titles are not kept',
  cached.some((c) => c.includes('Someone')),
  false,
);

// with a Spotify connection
const track = { id: 't', name: 'From Spotify', duration_ms: 1000, artists: [], uri: 'spotify:track:t' };
sp = { status: 'ok', data: { is_playing: true, item: track, device: { name: 'Phone', volume_percent: 5 } } };
await load();
equal('connected: Spotify itself', [title(), paths().some((p) => p.startsWith('/api/music'))], ['From Spotify', false]);
equal('with volume and heart', [q('#volume').hidden, !!q('.spLike')], [false, true]);
sp = { status: 'ok', data: null };
await load();
equal(
  'connected, silent: other players stay off',
  [paths().some((p) => p.startsWith('/api/music')), title()],
  [false, 'Nothing is playing right now'],
);
R.S.settings.otherPlayers = true;
await load();
equal('switched on: the other player', title(), 'Song <b>one</b>');
asked = [];
await R.spotify();
equal('Spotify is not asked every 3 seconds then', paths().length === 1 && paths()[0].startsWith('/api/music?'), true);
sp = { status: R.OFFLINE };
await load();
asked = [];
button('pause').click();
await wait(20);
equal('offline: the buttons stay with the player shown', asked[0]?.[0], '/api/music/pause');
await wait(700);
delete R.S.settings.otherPlayers;

// an expired connection
sp = { status: 'not_connected' };
await load();
equal('expired: what plays is shown', title(), 'Song <b>one</b>');
music = { status: 'ok', data: null };
await load();
truthy('expired, silent: reconnect', !!q('#sp [data-connect=spotify]'));
