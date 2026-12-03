import { openedAt } from './titlebar';
import { $, K, cachedName, animMs, api, esc, saveCache, loadCache, setCachedName } from './core';
import { pencere, sor } from './dialog';
import { kilitle, kilitli, profilCiz } from './profile';
import { tick } from './clock';
import { ileriAl, setSonGuncel, setUstSon } from './topbar';
import { setGorunum, takvim } from './calendar';
import { loadWeather } from './weather';
import { setting, S, save, saveNow, normal, setS } from './state';
import { fromStored } from './stored';
import { drawTasks } from './tasks';
import { drawNotes } from './notes';
import { remind } from './reminders';
import { showSummary } from './summary';
import { drawApps } from './apps';
import { drawLinks } from './links';
import { applySettings } from './theme';
import { openSettings, drawSettings, backupName } from './settings';
import { replaceData } from './setup';
import { focusRound, drawFocus, focusRestored, drawFocusStats, focusSeconds } from './focus';
import { spotify } from './spotify';
import { loadNews } from './news';
import { loadRates } from './currency';
import { drawSystem } from './system';
import { applyScreenTime } from './screentime';
import { applyClipboard } from './clipboard';
import { loadMail } from './mail';
import { notifySync, setSyncStatus } from './sync';
import { applyLayout } from './layout';

// data.json does not open (damaged, locked, or encrypted in another Windows account). Settings need the data, so the way out is offered here.
export async function recoverData(m: string) {
  $('#todos').innerHTML = `<p class="m">${esc(m)}</p>`;
  const y = await api('/api/backups/list?openable=1'),
    l = y.status === 'ok' ? y.data : []; // only backups that open here (after a Windows reinstall none do)
  const d = pencere(
    `<div class="ic" id="kurtar"><h1>${L('Could not open the data')}</h1><p class="m">${esc(m)}</p>` +
      (l.length
        ? `<label>${L('Restore from backup')}<select class="in" id="kurtarSec">${l.map((a: string) => `<option value="${esc(a)}">${esc(backupName(a))}</option>`).join('')}</select></label>`
        : `<p class="m">${L('No backup opens in this Windows account. If you have an exported file, import it.')}</p>`) +
      `<div class="db"><button class="btn" data-k="klasor">${L('Open folder')}</button><button class="btn" data-k="ice">${L('Import a file')}</button>` +
      (l.length ? `<button class="btn ana" data-k="yedek">${L('Restore')}</button>` : '') +
      '</div></div>',
  );
  d.onclick = (e) => {
    const k = (e.target as HTMLElement).dataset?.k;
    if (k === 'klasor') api('/api/folder', {});
    else if (k === 'ice') $('#aDosya').click();
    else if (k === 'yedek') replaceData('/api/backups/restore', { name: $<HTMLSelectElement>('#kurtarSec')!.value });
  };
}
export async function loadData() {
  const sync = await api('/api/sync', { startup: true });
  setSyncStatus(sync.data?.status || ''); // if sync is off or fails, continue with the local data
  const [r] = await Promise.all([api('/api/state'), loadCache()]);
  if (r.status !== 'ok')
    recoverData(r.status); // S stays null: do not overwrite data that failed to load
  else {
    setS(normal(fromStored(r.data)));
    if (cachedName !== (setting('ad') || '')) {
      setCachedName(setting('ad') || '');
      saveCache();
    }
    profilCiz();
    if (setting('pin')) kilitle();
    if (setting('gorunum') === 'hafta') {
      setGorunum('hafta');
      takvim();
    }
    if (!focusRestored) focusRound.kalan = focusSeconds('calisma'); // the work length is in the settings; a round restored from the last run keeps its time
    applyLayout();
    drawTasks();
    drawNotes();
    drawLinks();
    drawApps();
    applySettings();
    remind();
    drawFocus();
    drawFocusStats();
  }
  // let the splash animation finish (at least ~1.7 s), then it fades while the panel entrance plays
  setTimeout(
    () => {
      K.classList.add('hazir');
      $('#acilis')!.classList.add('bitti');
      setTimeout(() => $('#acilis')!.remove(), 600);
      if (S && setting('ad') === undefined && !kilitli) askName();
      else if (S && !kilitli) {
        notifySync();
        showTour();
      }
    },
    Math.max(0, (K.dataset.anim === 'off' ? 300 : 1700) - (performance.now() - openedAt)),
  );
}
export function saveName(a: string | null | undefined) {
  a = String(a || '')
    .trim()
    .slice(0, 40);
  S.ayar.ad = a;
  setCachedName(a);
  saveCache();
  save();
  tick();
  profilCiz();
}
// A few tips, once (S.ayar.tur); people updating from an older version see them once too
export function showTour() {
  if (!S || setting('tur') || kilitli || $('#sor').open) return;
  S.ayar.tur = 1;
  save();
  pencere(
    `<div class="ic"><h1>${L('A few tips')}</h1><ul class="tur">${[
      L('Drag a card by its title to move it; drag the gap between cards to resize them.'),
      L('Press Ctrl+F to search apps, tasks, notes, events and commands.'),
      L('Right-click an empty spot on a card to open its settings.'),
      L('Connect Google Calendar, Gmail and Spotify in Settings → Accounts.'),
    ]
      .map((t) => `<li>${t}</li>`)
      .join('')}</ul><div class="db"><button class="btn ana" data-kapat>${L('Got it')}</button></div></div>`,
  );
  $('#sor [data-kapat]')!.focus();
}
export async function askName() {
  const v = await sor(
    L('Welcome'),
    [{ ad: L('Your name'), ipucu: L('What should we call you?') }],
    L('Start@welcome'),
    L('RYOCS will greet you by name. You can change it later in Settings → Profile.'),
  );
  saveName(v?.[0]);
  setTimeout(showTour, animMs(200));
}
export async function refreshAll() {
  const b = $('#yenile');
  b.classList.add('don');
  applyClipboard();
  drawSystem();
  applyScreenTime();
  await Promise.all([loadWeather(), takvim(true), spotify(), ileriAl(true), loadNews(true), loadRates(), loadMail()]);
  b.classList.remove('don');
  showSummary();
  setSonGuncel(Date.now());
  setUstSon('');
}
// wiring, run once by main.ts at startup
export function initLoad() {
  $('#yenile').onclick = refreshAll;
  addEventListener('keydown', (e) => {
    if (e.key === 'F5') {
      e.preventDefault();
      return refreshAll();
    }
    if (!e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
    const k = e.key.toLowerCase();
    if (k === 'f') {
      e.preventDefault();
      $('#ara').focus();
      $('#ara').select();
    } else if (k === 'n') {
      e.preventDefault();
      $('#yeni').focus();
    } else if (k === ',') {
      e.preventDefault();
      openSettings();
    }
  });
  addEventListener('focus', () => {
    takvim();
    spotify();
    if ($('#ayarlar').open) drawSettings();
  }); // cards refresh after returning from the OAuth consent in the browser
  addEventListener('pagehide', saveNow);
}
