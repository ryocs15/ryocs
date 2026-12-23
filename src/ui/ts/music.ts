import { api } from './core';
import { setting } from './state';
import type { Reply } from './types';
// Music without a Spotify sign-in: what Windows plays, in the shape of Spotify's own answer, so the card draws both the same way
export interface WindowsPlayer {
  id: string;
  app: string;
  key: string; // changes with the track
  title: string;
  artist: string;
  album: string;
  playing: boolean;
  position: number;
  duration: number;
  can: {
    play: boolean;
    pause: boolean;
    next: boolean;
    previous: boolean;
    seek: boolean;
    shuffle: boolean;
    repeat: boolean;
  };
  shuffle: boolean;
  repeat: string;
  cover?: string | null; // only sent for another key than the one asked with
}
export let musicSource: 'spotify' | 'windows' = 'spotify',
  windowsPlayer: WindowsPlayer | null = null,
  spotifyConnected = false;
export const setMusicSource = (v: typeof musicSource) => {
    musicSource = v;
  },
  setSpotifyConnected = (v: boolean) => {
    spotifyConnected = v;
  }; // other modules assign through these (an imported binding is read-only)
// other players than Spotify: on without a Spotify connection; with one only when the user turns them on
export const otherPlayers = () => setting('otherPlayers') ?? !spotifyConnected;
let cover: { key: string; url: string | null; since: number } = { key: '', url: null, since: 0 };
// A new song often comes before its picture (none yet, or still the last one): the first seconds ask for it again each time
const coverSettled = () => Date.now() - cover.since > (cover.url ? 4e3 : 15e3);
export const coverAge = (ms: number) => {
  cover.since = Date.now() - ms;
};
export async function askWindows(): Promise<Reply<WindowsPlayer | null>> {
  const r = await api(
    `/api/music?cover=${encodeURIComponent(coverSettled() ? cover.key : '')}${otherPlayers() ? '' : '&spotify=1'}`,
  );
  if (r.status !== 'ok') return r;
  const v: WindowsPlayer | null = r.data;
  if (v && v.key !== cover.key) cover = { key: v.key, url: v.cover || null, since: Date.now() };
  else if (v?.cover) cover.url = v.cover;
  windowsPlayer = v;
  return r;
}
export const musicAsPlayer = (v: WindowsPlayer) => ({
  is_playing: v.playing,
  progress_ms: v.position,
  shuffle_state: v.shuffle,
  repeat_state: v.repeat,
  device: { name: v.app },
  item: {
    id: 'windows:' + v.key,
    name: v.title,
    duration_ms: v.duration,
    artists: v.artist ? [{ name: v.artist }] : [],
    album: { images: cover.url ? [{ url: cover.url }] : [] },
  },
});
// a button of the player that is shown
export const playerAllows = (c: string) =>
  musicSource === 'spotify' || !!windowsPlayer?.can[c as keyof WindowsPlayer['can']];
export const musicCommand = (c: string, b: object = {}): Promise<Reply> =>
  musicSource === 'windows' ? api('/api/music/' + c, { ...b, id: windowsPlayer?.id }) : api('/api/spotify/' + c, b);
