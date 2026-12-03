// Spotify like button: liked state asked once per track, toggles with the library calls, goes back when Spotify refuses
const { equal, truthy, q, wait } = RT;
const requests: any = [];
let replies: any = {};
const f0 = window.fetch;
const track = (id: any) => ({
  id,
  uri: 'spotify:track:' + id,
  name: 'Song ' + id,
  duration_ms: 200000,
  album: { images: [] },
  artists: [{ name: 'Artist' }],
  external_urls: { spotify: 'https://open.spotify.com/track/' + id },
});
let state: any = {
  is_playing: true,
  progress_ms: 1000,
  item: track('A1'),
  shuffle_state: false,
  repeat_state: 'off',
  device: { name: 'PC', volume_percent: 50 },
};
(window as any).fetch = async (p: any, a: any) => {
  if (p.startsWith('/api/spotify')) {
    const b = a?.body ? JSON.parse(a.body) : null;
    requests.push([p, b]);
    const c = p.slice(13),
      v =
        p === '/api/spotify'
          ? { status: 'ok', data: state }
          : p === '/api/spotify/queue'
            ? { status: 'ok', data: { queue: [] } }
            : replies[c] || { status: 'ok', data: null };
    return { json: async () => v };
  }
  return f0(p, a);
};
for (const x of document.querySelectorAll('dialog[open]')) x.close();
const liked = () => q('#sp .spLike')?.getAttribute('aria-pressed'),
  calls = (c: any) => requests.filter(([p]: any) => p === '/api/spotify/' + c);
replies.liked = { status: 'ok', data: [true] };
R.set({ spBusy: false });
await R.spotify('');
await wait(50);
equal(
  'liked state comes from the library',
  [liked(), calls('liked').map((x: any) => x[1])],
  ['true', [{ uri: 'spotify:track:A1' }]],
);
await R.spotify('');
await wait(50);
equal('asked once per track, not on every poll', calls('liked').length, 1);
q('#sp .spLike').click();
await wait(50);
equal('click removes it', [liked(), calls('unlike').map((x: any) => x[1].uri)], ['false', ['spotify:track:A1']]);
replies.like = { status: 'no_permission' };
q('#sp .spLike').click();
await wait(50);
truthy(
  'refused: back to not liked, and the user is told to connect again',
  liked() === 'false' && /connect Spotify again/.test(document.body.innerText),
);
state = { ...state, item: track('B2') };
replies.liked = { status: 'ok', data: [false] };
await R.spotify('');
await wait(50);
equal('next track asks again', [liked(), calls('liked').at(-1)[1].uri], ['false', 'spotify:track:B2']);
state = { ...state, item: null };
await R.spotify('');
await wait(50);
truthy('no button when nothing is playing', !q('#sp .spLike'));
