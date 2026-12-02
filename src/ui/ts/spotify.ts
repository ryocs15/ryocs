import { $, AG_YOK, api, baglan, esc, iki, onbSakla, setSpO, spO, tost } from './core';
import { menu } from './menu';
import { grup, kartAltMenu } from './clock';
import { gizliMi } from './visibility';
import { ekYaz } from './extras';
import { S } from './state';
import { kartAcik } from './cards';
import { setters } from './test';
import type { MenuItem, Reply } from './types';

// Spotify
export const IK: Record<string, string> = {
  previous: 'M6 5h2v14H6zM20 5v14L9 12z',
  next: 'M16 5h2v14h-2zM4 5v14l11-7z',
  play: 'M7 4v16l13-8z',
  pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
};
export const AD: Record<string, string> = {
  previous: L('Önceki parça', 'Previous track'),
  next: L('Sonraki parça', 'Next track'),
  play: L('Oynat', 'Play'),
  pause: L('Duraklat', 'Pause'),
};
export const dugme = (c: string) =>
  `<button class="rb" data-c="${c}" aria-label="${AD[c]}" title="${AD[c]}"><svg viewBox="0 0 24 24"><path d="${IK[c]}"/></svg></button>`;
export const dkSn = (ms: number) => ((ms / 6e4) | 0) + ':' + iki(((ms / 1e3) | 0) % 60);
export let spSon = '',
  spPos: { p: number; d: number; t: number; on: boolean; son?: number } | null = null,
  sesBekle = 0,
  spIstekT = 0;
export async function spotify(hata?: boolean | string) {
  if (spMesgul && hata === undefined) return; // the 5 s poll must not interfere while a command runs
  if (S && !kartAcik('spotify')) return; // closed card: do not ask every 5 s
  spIstekT = Date.now();
  const r = await api('/api/spotify');
  if (spMesgul && hata === undefined) return; // a slow response must not undo the optimistic view of a command given meanwhile
  if (r.durum === AG_YOK && spPos && hata === undefined) {
    spPos.on = false;
    return;
  } // offline: keep the last track in its paused state
  spCiz(r, hata);
  if (r.durum === 'ok' && r.veri?.item?.id !== spO?.veri?.item?.id) {
    setSpO(r);
    onbSakla();
  } // written when the track changes, not every 5 s
}
export function spCiz(r: Reply, hata?: boolean | string) {
  const el = $('#sp');
  if (baglan(el, r, 'Spotify', 'spotify')) {
    spSon = '';
    spPos = null;
    $('#ses').hidden = true;
    spSiraId = null;
    ekYaz('#spEk', '');
    return;
  }
  // a podcast episode has the show instead of an album and artists
  const v = r.veri,
    it = v && v.item,
    img = it && (it.album?.images?.[0] || it.images?.[0] || it.show?.images?.[0]),
    alt = it ? (it.artists || []).map((a: { name: string }) => a.name).join(', ') || it.show?.name || '' : '';
  const url = /^https:\/\/open\.spotify\.com\//.test(it?.external_urls?.spotify || '') ? it.external_urls.spotify : '';
  spDurum = v
    ? { shuffle: !!v.shuffle_state, repeat: v.repeat_state || 'off', cihaz: v.device?.name || '', url }
    : null;
  spPos = it ? { p: v.progress_ms || 0, d: it.duration_ms || 0, t: Date.now(), on: !!v.is_playing } : null;
  $('[data-kart=spotify]')!.classList.toggle('calar', !!spPos?.on); // sound wave in the title
  const h =
    (img ? `<img src="${esc(img.url)}" alt="">` : '<div class="noart"></div>') +
    `<div class="tr"><b${url ? ` data-u title="${L('Spotify’da aç', 'Open in Spotify')}"` : ''}>${esc(it ? it.name : L('Şu an çalan bir şey yok', 'Nothing is playing right now'))}</b><span>${esc(hata || (it ? alt : L("Spotify'ı bir cihazda açın", 'Open Spotify on a device')))}</span>` +
    (it
      ? `<div class="ilerle" id="spIlerle" role="slider" tabindex="0" aria-label="${L('Şarkıda konum', 'Position in the track')}" aria-valuemin="0" aria-valuemax="${Math.round((it.duration_ms || 0) / 1e3)}"><span><i id="spBar"></i></span></div>` +
        `<div class="spAlt"><small id="spZaman"></small><button class="spCihaz" title="${L('Cihaz, karışık çalma ve tekrar', 'Device, shuffle and repeat')}">${esc(spCihazYazi())}</button></div>`
      : '') +
    `<div class="ctl">${dugme('previous')}${dugme(v && v.is_playing ? 'pause' : 'play')}${dugme('next')}${it?.uri ? `<button class="rb spBegen" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M12 20.5s-7.6-4.6-9.3-9.4C1.6 7.8 3.8 4.5 7.1 4.5c2 0 3.5 1.1 4.9 2.9 1.4-1.8 2.9-2.9 4.9-2.9 3.3 0 5.5 3.3 4.4 6.6-1.7 4.8-9.3 9.4-9.3 9.4z"/></svg></button>` : ''}</div></div>`;
  if (h !== spSon) el.innerHTML = spSon = h; // do not touch if unchanged: the cover must not flicker
  if ((it?.id ?? null) !== spSiraId) {
    spSiraId = it?.id ?? null;
    spSira();
  }
  if ((it?.uri ?? null) !== spBegen.uri) spBegenOku(it?.uri ?? null);
  else begenCiz();
  const ses = v?.device?.volume_percent,
    s = $('#ses');
  s.hidden = ses == null;
  if (ses != null && document.activeElement !== s && Date.now() > sesBekle) {
    s.value = ses;
    s.title = L('Ses düzeyi: ', 'Volume: ') + yz(ses);
  }
  spIlerle();
}
// Spotify extra: upcoming tracks (fetched once per track change). If the old connection lacks the permission, reconnecting is suggested.
export let spSiraId = null;
export async function spSira() {
  let h = '';
  if (spSiraId) {
    // why any (queue items, devices): Spotify's own payload, only a few fields are read
    const r = await api('/api/spotify/queue', {});
    if (r.durum === 'ok') {
      const l = (r.veri?.queue || []).slice(0, 5);
      if (l.length)
        h =
          L('<div class="spSira"><h3>Sıradaki</h3>', '<div class="spSira"><h3>Up next</h3>') +
          l
            .map((t: any) => {
              const im = (t.album || t.show)?.images?.at(-1);
              return `<div class="row">${im ? `<img src="${esc(im.url)}" alt="">` : ''}<span title="${esc(t.name)}">${esc(t.name)}</span><small>${esc((t.artists || []).map((a: { name: string }) => a.name).join(', '))}</small></div>`;
            })
            .join('') +
          '</div>';
    } else if (/^40[13]/.test(r.durum))
      h = L(
        '<p class="m">Sıradaki şarkıları görmek için Spotify’ı yeniden bağla. <button class="btn k" onclick="bagla(\'spotify\')">Yeniden bağla</button></p>',
        '<p class="m">Reconnect Spotify to see upcoming songs. <button class="btn k" onclick="bagla(\'spotify\')">Reconnect</button></p>',
      );
  }
  ekYaz('#spEk', h);
}
export const spIlerleAn = () => ({
  ...spPos!,
  p: Math.min(spPos!.d, spPos!.p + (spPos!.on ? Date.now() - spPos!.t : 0)),
  t: Date.now(),
});
export function spIlerle() {
  const b = $('#spBar');
  if (!spPos || !b) return;
  const p = spIlerleAn().p;
  b.style.width = (spPos.d ? (p / spPos.d) * 100 : 0) + '%';
  $('#spZaman')!.textContent = dkSn(p) + ' / ' + dkSn(spPos.d);
  const s = $('#spIlerle')!;
  s.ariaValueNow = Math.round(p / 1e3) as unknown as string;
  s.ariaValueText = dkSn(p);
  // the track ends before the next 5 s poll: ask once right after it, so the next track shows at once
  if (spPos.on && spPos.d && p >= spPos.d && !spPos.son) {
    spPos.son = 1;
    setTimeout(() => gizliMi() || spotify(), 900);
  }
}
// Device line: device name, shuffle and repeat; a click (or right-click on the card) opens the player menu
export let spDurum: { shuffle: boolean; repeat: string; cihaz: string; url: string } | null = null;
export const spCihazYazi = () =>
  spDurum
    ? [
        spDurum.cihaz,
        spDurum.shuffle && L('karışık', 'shuffle'),
        spDurum.repeat === 'track'
          ? L('tekrar: şarkı', 'repeat: track')
          : spDurum.repeat === 'context' && L('tekrar', 'repeat'),
      ]
        .filter(Boolean)
        .join(' · ')
    : '';
export async function spKomut(c: string, b: unknown, tamam?: string) {
  const r = await api('/api/spotify/' + c, b || {});
  if (r.durum !== 'ok')
    tost(
      L('Komut reddedildi (Premium ve açık bir cihaz gerekir)', 'Command refused (needs Premium and an active device)'),
    );
  else if (tamam) tost(tamam);
  if (r.durum === 'ok') await new Promise((t) => setTimeout(t, 500)); // Spotify reports the new state a little later
  spSon = '';
  spotify(''); // refused too: the bar or the menu state shown in advance goes back to the real one
}
export async function spMenu(x: number, y: number) {
  if (!spDurum) return;
  // why any: a Spotify device
  const r = await Promise.race([
      api('/api/spotify/devices'),
      new Promise<Reply>((t) => setTimeout(() => t({} as Reply), 1500)),
    ]),
    cihazlar =
      r.durum === 'ok' ? (r.veri?.devices || []).filter((d: any) => d.id && !d.is_active && !d.is_restricted) : [];
  const sonraki = {
    off: ['context', L('Listeyi tekrarla', 'Repeat the list')],
    context: ['track', L('Bu şarkıyı tekrarla', 'Repeat this track')],
    track: ['off', L('Tekrarı kapat', 'Turn repeat off')],
  }[spDurum.repeat] || ['off', L('Tekrarı kapat', 'Turn repeat off')];
  menu(x, y, [
    L('Çalma', 'Playback'),
    [
      spDurum!.shuffle ? L('Karışık çalmayı kapat', 'Turn shuffle off') : L('Karışık çal', 'Shuffle'),
      () => spKomut('shuffle', { on: !spDurum!.shuffle }),
    ],
    [sonraki[1], () => spKomut('repeat', { mod: sonraki[0] })],
    ...grup(
      L('Cihaz', 'Device'),
      ...cihazlar.map((d: any): MenuItem => [
        L('Şurada çal: ', 'Play on ') + d.name,
        () => spKomut('transfer', { id: d.id }, L('Çalma aktarıldı: ', 'Playback moved to ') + d.name),
      ]),
    ),
    spDurum.url ? null : 0,
    spDurum.url ? [L('Spotify’da aç', 'Open in Spotify'), () => api('/api/open', { url: spDurum!.url })] : 0,
    null,
    kartAltMenu('spotify'),
  ]);
}
// Seek: click on the bar or the arrow keys (±10 s); the bar moves at once
type SpAtlaEx = typeof spAtla & { t?: ReturnType<typeof setTimeout> };
export function spAtla(ms: number) {
  if (!spPos?.d) return;
  ms = Math.max(0, Math.min(spPos.d - 1000, Math.round(ms)));
  spPos = { ...spIlerleAn(), p: ms, son: 0 };
  spIlerle();
  clearTimeout((spAtla as SpAtlaEx).t);
  (spAtla as SpAtlaEx).t = setTimeout(() => spKomut('seek', { ms }), 400); // a held arrow key: one request, not 30 a second
}
export let spMesgul = false;
// Like (save to Your Library): asked once per track, not every 5 s; null = not known yet (or no permission)
export let spBegen: { uri: string | null; on: boolean | null } = { uri: null, on: null };
export function begenCiz() {
  const b = $('#sp .spBegen');
  if (!b) return;
  const on = !!spBegen.on;
  b.setAttribute('aria-pressed', on);
  b.title = b.ariaLabel = on
    ? L('Beğenilenlerden çıkar', 'Remove from Liked Songs')
    : L('Beğenilenlere ekle', 'Add to Liked Songs');
}
export async function spBegenOku(uri: string) {
  spBegen = { uri, on: null };
  begenCiz();
  if (!uri) return;
  const r = await api('/api/spotify/begen_mi', { uri });
  if (spBegen.uri === uri && r.durum === 'ok' && Array.isArray(r.veri)) {
    spBegen.on = !!r.veri[0];
    begenCiz();
  }
}
export async function spBegenDegistir() {
  const { uri } = spBegen,
    on = !spBegen.on;
  if (!uri) return;
  spBegen.on = on;
  begenCiz(); // shown at once; put back if Spotify refuses
  const r = await api('/api/spotify/' + (on ? 'begen' : 'begenme'), { uri });
  if (r.durum === 'ok') {
    if (spBegen.uri === uri)
      tost(
        on
          ? L('Beğenilen Şarkılar’a eklendi', 'Added to Liked Songs')
          : L('Beğenilen Şarkılar’dan çıkarıldı', 'Removed from Liked Songs'),
      );
    return;
  }
  if (spBegen.uri === uri) {
    spBegen.on = !on;
    begenCiz();
  }
  tost(
    r.durum === 'izin_yok'
      ? L(
          'Beğenmek için Spotify’ı bir kez yeniden bağlayın (Ayarlar → Hesaplar)',
          'To like songs, connect Spotify again once (Settings → Accounts)',
        )
      : L('Spotify beğeniyi kaydedemedi', 'Spotify could not save the like'),
  );
}
// wiring, run once by main.ts at startup
export function initSpotify() {
  $('#sp').onclick = async (e) => {
    if ((e.target as Element).closest<HTMLElement>('.spBegen')) return spBegenDegistir();
    const il = (e.target as Element).closest<HTMLElement>('#spIlerle');
    if (il && spPos) {
      const k = il.getBoundingClientRect();
      return spAtla(((e.clientX - k.left) / k.width) * spPos.d);
    }
    if ((e.target as Element).closest<HTMLElement>('.spCihaz')) {
      const k = (e.target as HTMLElement).getBoundingClientRect();
      return spMenu(k.left, k.bottom + 4);
    }
    if ((e.target as Element).closest<HTMLElement>('.tr b[data-u]') && spDurum?.url)
      return api('/api/open', { url: spDurum.url });
    const b = (e.target as Element).closest<HTMLElement>('[data-c]');
    if (!b || spMesgul) return;
    spMesgul = true;
    // optimistic view: the button responds at once without waiting for the answer on a slow network; on error the refresh below corrects it
    const c = b.dataset.c;
    if (spPos && (c === 'play' || c === 'pause')) {
      spPos = { ...spIlerleAn(), on: c === 'play' };
      $('[data-kart=spotify]')!.classList.toggle('calar', c === 'play');
      b.dataset.c = c === 'play' ? 'pause' : 'play';
      b.title = b.ariaLabel = AD[b.dataset.c];
      b.querySelector('path')!.setAttribute('d', IK[b.dataset.c]);
      spSon = '';
    } else if (c === 'next' || c === 'previous') $('#sp .tr')?.classList.add('bekle');
    for (const x of $('#sp').querySelectorAll<HTMLButtonElement>('[data-c]')) x.disabled = true;
    try {
      const r = await api('/api/spotify/' + c, {});
      await new Promise((t) => setTimeout(t, 500)); // Spotify yeni durumu hemen bildirmez
      spSon = '';
      await spotify(
        r.durum === 'ok'
          ? ''
          : L(
              'Komut reddedildi (Premium ve açık bir cihaz gerekir)',
              'Command refused (needs Premium and an active device)',
            ),
      );
    } finally {
      spMesgul = false;
      for (const x of $('#sp').querySelectorAll<HTMLButtonElement>('[data-c]')) x.disabled = false;
    }
  };
  $('#sp').addEventListener('keydown', (e) => {
    if ((e.target as HTMLElement).id !== 'spIlerle' || !spPos) return;
    const a = ({ ArrowRight: 1e4, ArrowLeft: -1e4, ArrowUp: 1e4, ArrowDown: -1e4 } as Record<string, number>)[e.key];
    if (a) {
      e.preventDefault();
      spAtla(spIlerleAn().p + a);
    } else if (e.key === 'Home') {
      e.preventDefault();
      spAtla(0);
    }
  });
  $('#ses').oninput = (e) =>
    ((e.target as HTMLInputElement).title = L('Ses düzeyi: ', 'Volume: ') + yz((e.target as HTMLInputElement).value));
  $('#ses').onchange = async (e) => {
    sesBekle = Date.now() + 3000; // Spotify can take a few seconds to report the new value: the slider must not jump back
    const r = await api('/api/spotify/volume', { v: +(e.target as HTMLInputElement).value });
    if (r.durum !== 'ok')
      tost(
        L(
          'Ses değiştirilemedi (Premium ve sesi destekleyen bir cihaz gerekir)',
          'Could not change the volume (needs Premium and a device that supports it)',
        ),
      );
  };
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  spDurum: (v: typeof spDurum) => (spDurum = v),
  spMesgul: (v: boolean) => (spMesgul = v),
  spPos: (v: typeof spPos) => (spPos = v),
  spSon: (v: string) => (spSon = v),
});
