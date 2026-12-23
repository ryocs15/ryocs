import { $, OFFLINE, api, connectPrompt, esc, pad2, saveCache, setCachedTrack, cachedTrack, toast } from './core';
import { showMenu } from './menu';
import { menuGroup, cardSubmenu } from './clock';
import { isHidden } from './visibility';
import { setHtml } from './extras';
import { S } from './state';
import { cardOpen } from './cards';
import { connectService } from './setup';
import {
  askWindows,
  musicAsPlayer,
  musicCommand,
  musicSource,
  otherPlayers,
  playerAllows,
  setMusicSource,
  setSpotifyConnected,
  spotifyConnected,
} from './music';
import { setters } from './test';
import type { MenuEntry, MenuItem, Reply } from './types';

// Spotify
export const PLAYER_ICONS: Record<string, string> = {
  previous: 'M6 5h2v14H6zM20 5v14L9 12z',
  next: 'M16 5h2v14h-2zM4 5v14l11-7z',
  play: 'M7 4v16l13-8z',
  pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
};
export const PLAYER_NAMES: Record<string, string> = {
  previous: L('Previous track'),
  next: L('Next track'),
  play: L('Play'),
  pause: L('Pause'),
};
export const playerButton = (c: string) =>
  `<button class="rb" data-c="${c}" aria-label="${PLAYER_NAMES[c]}" title="${PLAYER_NAMES[c]}"${playerAllows(c) ? '' : ' disabled'}><svg viewBox="0 0 24 24"><path d="${PLAYER_ICONS[c]}"/></svg></button>`;
export const minSec = (ms: number) => ((ms / 6e4) | 0) + ':' + pad2(((ms / 1e3) | 0) % 60);
export let spLastHtml = '',
  spPos: { p: number; d: number; t: number; on: boolean; ended?: number } | null = null,
  volumeHold = 0,
  spAskedAt = 0;
export async function spotify(error?: boolean | string) {
  if (spBusy && error === undefined) return; // the 5 s poll must not interfere while a command runs
  if (S && !cardOpen('spotify')) return; // closed card: do not ask every 5 s
  spAskedAt = Date.now();
  // connected, but Windows' player is shown because Spotify is silent: Spotify is asked again every 15 s only
  const silent = musicSource === 'windows' && spotifyConnected && Date.now() - silentAt < 14e3 && error === undefined,
    r: Reply = silent ? { status: 'ok', data: null } : await api('/api/spotify');
  if (spBusy && error === undefined) return; // a slow response must not undo the optimistic view of a command given meanwhile
  setSpotifyConnected(r.status !== 'no_credentials' && r.status !== 'not_connected');
  if (!spotifyConnected || (((r.status === 'ok' && !r.data?.item) || r.status === OFFLINE) && otherPlayers())) {
    if (!silent) silentAt = Date.now();
    const w = await askWindows();
    if (spBusy && error === undefined) return;
    if (w.status === 'ok' && w.data) {
      setMusicSource('windows');
      return drawSpotify({ status: 'ok', data: musicAsPlayer(w.data) }, error);
    }
    if (w.status !== 'ok' && w.status !== NO_MEDIA && musicSource === 'windows' && spPos) return; // the player hangs: the last view stays
    setMusicSource(spotifyConnected ? 'spotify' : 'windows');
    if (!spotifyConnected) return drawNoMusic(r, w.status === NO_MEDIA);
  } else setMusicSource('spotify');
  if (r.status === OFFLINE && spPos && error === undefined) {
    spPos.on = false;
    return;
  } // offline: keep the last track in its paused state
  drawSpotify(r, error);
  if (r.status === 'ok' && r.data?.item?.id !== cachedTrack?.data?.item?.id) {
    setCachedTrack(r);
    saveCache();
  } // written when the track changes, not every 5 s
}
const NO_MEDIA = 'no_media'; // Windows before 1809
let silentAt = 0;
// not connected and nothing to show: how to get something
function drawNoMusic(r: Reply, noMedia: boolean) {
  const expired = r.status === 'not_connected',
    h = expired
      ? r.status
      : `<div><p class="m">${noMedia ? L('This Windows cannot tell what is playing. Connect Spotify to see it here.') : L('Nothing is playing right now')}</p><button class="btn k" data-setup="spotify">${L('Connect Spotify')}</button></div>`;
  if (h === spLastHtml) return; // asked every 3 s: the button must not be replaced under the pointer
  drawSpotify({ status: r.status, data: null }); // clears the bar, volume and queue, and offers to reconnect
  $('[data-card=spotify]')!.classList.remove('playing');
  if (!expired) $('#sp').innerHTML = h;
  spLastHtml = h;
}
export function drawSpotify(r: Reply, error?: boolean | string) {
  const el = $('#sp');
  if (connectPrompt(el, r, 'Spotify', 'spotify')) {
    spLastHtml = '';
    spPos = null;
    $('#volume').hidden = true;
    queueTrackId = null;
    setHtml('#spExtra', '');
    return;
  }
  // a podcast episode has the show instead of an album and artists
  const v = r.data,
    it = v && v.item,
    img = it && (it.album?.images?.[0] || it.images?.[0] || it.show?.images?.[0]),
    subText = it ? (it.artists || []).map((a: { name: string }) => a.name).join(', ') || it.show?.name || '' : '';
  const url = /^https:\/\/open\.spotify\.com\//.test(it?.external_urls?.spotify || '') ? it.external_urls.spotify : '';
  spState = v
    ? { shuffle: !!v.shuffle_state, repeat: v.repeat_state || 'off', device: v.device?.name || '', url }
    : null;
  spPos = it ? { p: v.progress_ms || 0, d: it.duration_ms || 0, t: Date.now(), on: !!v.is_playing } : null;
  $('[data-card=spotify]')!.classList.toggle('playing', !!spPos?.on); // sound wave in the title
  const h =
    (img ? `<img src="${esc(img.url)}" alt="">` : '<div class="noart"></div>') +
    `<div class="tr"><b${url ? ` data-u title="${L('Open in Spotify')}"` : ''}>${esc(it ? it.name : L('Nothing is playing right now'))}</b><span>${esc(error || (it ? subText : L('Open Spotify on a device')))}</span>` +
    (it
      ? (it.duration_ms || musicSource === 'spotify'
          ? `<div class="seek" id="spSeek"${playerAllows('seek') ? ` role="slider" tabindex="0" aria-label="${L('Position in the track')}" aria-valuemin="0" aria-valuemax="${Math.round((it.duration_ms || 0) / 1e3)}"` : ''}><span><i id="spBar"></i></span></div>`
          : '') +
        `<div class="spFoot"><small id="spTime"></small><button class="spDevice" title="${L('Device, shuffle and repeat')}">${esc(spDeviceText())}</button></div>`
      : '') +
    `<div class="ctl">${playerButton('previous')}${playerButton(v && v.is_playing ? 'pause' : 'play')}${playerButton('next')}${it?.uri ? `<button class="rb spLike" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M12 20.5s-7.6-4.6-9.3-9.4C1.6 7.8 3.8 4.5 7.1 4.5c2 0 3.5 1.1 4.9 2.9 1.4-1.8 2.9-2.9 4.9-2.9 3.3 0 5.5 3.3 4.4 6.6-1.7 4.8-9.3 9.4-9.3 9.4z"/></svg></button>` : ''}</div></div>`;
  if (h !== spLastHtml) el.innerHTML = spLastHtml = h; // do not touch if unchanged: the cover must not flicker
  const queueOf = musicSource === 'spotify' ? (it?.id ?? null) : null;
  if (queueOf !== queueTrackId) {
    queueTrackId = queueOf;
    drawQueue();
  }
  if ((it?.uri ?? null) !== spLiked.uri) readLiked(it?.uri ?? null);
  else drawLiked();
  const volume = v?.device?.volume_percent,
    s = $('#volume');
  s.hidden = volume == null;
  if (volume != null && document.activeElement !== s && Date.now() > volumeHold) {
    s.value = volume;
    s.title = L('Volume: ') + pct(volume);
  }
  drawProgress();
}
// Spotify extra: upcoming tracks (fetched once per track change). If the old connection lacks the permission, reconnecting is suggested.
export let queueTrackId = null;
export async function drawQueue() {
  let h = '';
  if (queueTrackId) {
    // why any (queue items, devices): Spotify's own payload, only a few fields are read
    const r = await api('/api/spotify/queue', {});
    if (r.status === 'ok') {
      const l = (r.data?.queue || []).slice(0, 5);
      if (l.length)
        h =
          L('<div class="spQueue"><h3>Up next</h3>') +
          l
            .map((t: any) => {
              const im = (t.album || t.show)?.images?.at(-1);
              return `<div class="row">${im ? `<img src="${esc(im.url)}" alt="">` : ''}<span title="${esc(t.name)}">${esc(t.name)}</span><small>${esc((t.artists || []).map((a: { name: string }) => a.name).join(', '))}</small></div>`;
            })
            .join('') +
          '</div>';
    } else if (/^40[13]/.test(r.status))
      h = L(
        '<p class="m">Reconnect Spotify to see upcoming songs. <button class="btn k" data-connect="spotify">Reconnect</button></p>',
      );
  }
  setHtml('#spExtra', h);
}
export const progressNow = () => ({
  ...spPos!,
  p: Math.min(spPos!.d, spPos!.p + (spPos!.on ? Date.now() - spPos!.t : 0)),
  t: Date.now(),
});
export function drawProgress() {
  const b = $('#spBar');
  if (!spPos || !b) return;
  const p = progressNow().p;
  b.style.width = (spPos.d ? (p / spPos.d) * 100 : 0) + '%';
  $('#spTime')!.textContent = minSec(p) + ' / ' + minSec(spPos.d);
  const s = $('#spSeek')!;
  s.ariaValueNow = Math.round(p / 1e3) as unknown as string;
  s.ariaValueText = minSec(p);
  // the track ends before the next 5 s poll: ask once right after it, so the next track shows at once
  if (spPos.on && spPos.d && p >= spPos.d && !spPos.ended) {
    spPos.ended = 1;
    setTimeout(() => isHidden() || spotify(), 900);
  }
}
// Device line: device name, shuffle and repeat; a click (or right-click on the card) opens the player menu
export let spState: { shuffle: boolean; repeat: string; device: string; url: string } | null = null;
export const spDeviceText = () =>
  spState
    ? [
        spState.device,
        spState.shuffle && L('shuffle'),
        spState.repeat === 'track' ? L('repeat: track') : spState.repeat === 'context' && L('repeat'),
      ]
        .filter(Boolean)
        .join(' · ')
    : '';
const refused = (r: Reply) =>
  musicSource === 'windows'
    ? String(r.status).slice(0, 120)
    : L('Command refused (needs Premium and an active device)');
export async function spCommand(c: string, b: unknown, doneText?: string) {
  const r = await musicCommand(c, (b || {}) as object);
  if (r.status !== 'ok') toast(refused(r));
  else if (doneText) toast(doneText);
  if (r.status === 'ok') await new Promise((t) => setTimeout(t, 500)); // Spotify reports the new state a little later
  spLastHtml = '';
  spotify(''); // refused too: the bar or the menu state shown in advance goes back to the real one
}
export async function spMenu(x: number, y: number) {
  if (!spState) return;
  // why any: a Spotify device
  const r = await Promise.race([
      musicSource === 'spotify' ? api('/api/spotify/devices') : Promise.resolve({} as Reply),
      new Promise<Reply>((t) => setTimeout(() => t({} as Reply), 1500)),
    ]),
    devices =
      r.status === 'ok' ? (r.data?.devices || []).filter((d: any) => d.id && !d.is_active && !d.is_restricted) : [];
  const nextRepeat = {
    off: ['context', L('Repeat the list')],
    context: ['track', L('Repeat this track')],
    track: ['off', L('Turn repeat off')],
  }[spState.repeat] || ['off', L('Turn repeat off')];
  const items: (MenuEntry | false)[] = [
    playerAllows('shuffle') || playerAllows('repeat') ? L('Playback') : 0,
    playerAllows('shuffle') && [
      spState!.shuffle ? L('Turn shuffle off') : L('Shuffle'),
      () => spCommand('shuffle', { on: !spState!.shuffle }),
    ],
    playerAllows('repeat') && [nextRepeat[1], () => spCommand('repeat', { mode: nextRepeat[0] })],
    ...menuGroup(
      L('Device'),
      ...devices.map((d: any): MenuItem => [
        L('Play on ') + d.name,
        () => spCommand('transfer', { id: d.id }, L('Playback moved to ') + d.name),
      ]),
    ),
    spotifyConnected ? 0 : [L('Connect Spotify for likes, queue and other devices'), () => connectService('spotify')],
    spState.url ? null : 0,
    spState.url ? [L('Open in Spotify'), () => api('/api/open', { url: spState!.url })] : 0,
    null,
    cardSubmenu('spotify'),
  ];
  showMenu(
    x,
    y,
    items.filter((o): o is MenuEntry => o !== false),
  );
}
// Seek: click on the bar or the arrow keys (±10 s); the bar moves at once
type SpSeekEx = typeof spSeek & { t?: ReturnType<typeof setTimeout> };
export function spSeek(ms: number) {
  if (!spPos?.d || !playerAllows('seek')) return;
  ms = Math.max(0, Math.min(spPos.d - 1000, Math.round(ms)));
  spPos = { ...progressNow(), p: ms, ended: 0 };
  drawProgress();
  clearTimeout((spSeek as SpSeekEx).t);
  (spSeek as SpSeekEx).t = setTimeout(() => spCommand('seek', { ms }), 400); // a held arrow key: one request, not 30 a second
}
export let spBusy = false;
// Like (save to Your Library): asked once per track, not every 5 s; null = not known yet (or no permission)
export let spLiked: { uri: string | null; on: boolean | null } = { uri: null, on: null };
export function drawLiked() {
  const b = $('#sp .spLike');
  if (!b) return;
  const on = !!spLiked.on;
  b.setAttribute('aria-pressed', on);
  b.title = b.ariaLabel = on ? L('Remove from Liked Songs') : L('Add to Liked Songs');
}
export async function readLiked(uri: string) {
  spLiked = { uri, on: null };
  drawLiked();
  if (!uri) return;
  const r = await api('/api/spotify/liked', { uri });
  if (spLiked.uri === uri && r.status === 'ok' && Array.isArray(r.data)) {
    spLiked.on = !!r.data[0];
    drawLiked();
  }
}
export async function toggleLiked() {
  const { uri } = spLiked,
    on = !spLiked.on;
  if (!uri) return;
  spLiked.on = on;
  drawLiked(); // shown at once; put back if Spotify refuses
  const r = await api('/api/spotify/' + (on ? 'like' : 'unlike'), { uri });
  if (r.status === 'ok') {
    if (spLiked.uri === uri) toast(on ? L('Added to Liked Songs') : L('Removed from Liked Songs'));
    return;
  }
  if (spLiked.uri === uri) {
    spLiked.on = !on;
    drawLiked();
  }
  toast(
    r.status === 'no_permission'
      ? L('To like songs, connect Spotify again once (Settings → Accounts)')
      : L('Spotify could not save the like'),
  );
}
// wiring, run once by main.ts at startup
export function initSpotify() {
  $('#sp').onclick = async (e) => {
    if ((e.target as Element).closest<HTMLElement>('.spLike')) return toggleLiked();
    const progressBar = (e.target as Element).closest<HTMLElement>('#spSeek');
    if (progressBar && spPos) {
      const k = progressBar.getBoundingClientRect();
      return spSeek(((e.clientX - k.left) / k.width) * spPos.d);
    }
    if ((e.target as Element).closest<HTMLElement>('.spDevice')) {
      const k = (e.target as HTMLElement).getBoundingClientRect();
      return spMenu(k.left, k.bottom + 4);
    }
    if ((e.target as Element).closest<HTMLElement>('.tr b[data-u]') && spState?.url)
      return api('/api/open', { url: spState.url });
    const b = (e.target as Element).closest<HTMLElement>('[data-c]');
    if (!b || spBusy) return;
    spBusy = true;
    // optimistic view: the button responds at once without waiting for the answer on a slow network; on error the refresh below corrects it
    const c = b.dataset.c;
    if (spPos && (c === 'play' || c === 'pause')) {
      spPos = { ...progressNow(), on: c === 'play' };
      $('[data-card=spotify]')!.classList.toggle('playing', c === 'play');
      b.dataset.c = c === 'play' ? 'pause' : 'play';
      b.title = b.ariaLabel = PLAYER_NAMES[b.dataset.c];
      b.querySelector('path')!.setAttribute('d', PLAYER_ICONS[b.dataset.c]);
      spLastHtml = '';
    } else if (c === 'next' || c === 'previous') $('#sp .tr')?.classList.add('waiting');
    for (const x of $('#sp').querySelectorAll<HTMLButtonElement>('[data-c]')) x.disabled = true;
    try {
      const r = await musicCommand(c!);
      await new Promise((t) => setTimeout(t, 500)); // Spotify does not report the new state right away
      spLastHtml = '';
      await spotify(r.status === 'ok' ? '' : refused(r));
    } finally {
      spBusy = false;
      for (const x of $('#sp').querySelectorAll<HTMLButtonElement>('[data-c]'))
        x.disabled = !playerAllows(x.dataset.c!);
    }
  };
  $('#sp').addEventListener('keydown', (e) => {
    if ((e.target as HTMLElement).id !== 'spSeek' || !spPos) return;
    const a = ({ ArrowRight: 1e4, ArrowLeft: -1e4, ArrowUp: 1e4, ArrowDown: -1e4 } as Record<string, number>)[e.key];
    if (a) {
      e.preventDefault();
      spSeek(progressNow().p + a);
    } else if (e.key === 'Home') {
      e.preventDefault();
      spSeek(0);
    }
  });
  $('#volume').oninput = (e) =>
    ((e.target as HTMLInputElement).title = L('Volume: ') + pct((e.target as HTMLInputElement).value));
  $('#volume').onchange = async (e) => {
    volumeHold = Date.now() + 3000; // Spotify can take a few seconds to report the new value: the slider must not jump back
    const r = await api('/api/spotify/volume', { v: +(e.target as HTMLInputElement).value });
    if (r.status !== 'ok') toast(L('Could not change the volume (needs Premium and a device that supports it)'));
  };
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  spState: (v: typeof spState) => (spState = v),
  spBusy: (v: boolean) => (spBusy = v),
  spPos: (v: typeof spPos) => (spPos = v),
  spLastHtml: (v: string) => (spLastHtml = v),
});
