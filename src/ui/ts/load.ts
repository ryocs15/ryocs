import { openedAt } from './titlebar';
import { $, K, cachedName, animMs, api, esc, saveCache, loadCache, setCachedName } from './core';
import { openWindow, askForm } from './dialog';
import { lockScreen, locked, drawProfile } from './profile';
import { tick } from './clock';
import { fetchUpcoming, setLastUpdated, setTopbarLast } from './topbar';
import { setCalendarView, loadCalendar } from './calendar';
import { loadWeather } from './weather';
import { showPlanTip } from './plan';
import { setting, S, save, saveNow, normal, setS } from './state';
import { fromStored } from './stored';
import { drawTasks } from './tasks';
import { drawNotes } from './notes';
import { remind } from './reminders';
import { showSummary } from './summary';
import { drawApps } from './apps';
import { drawLinks } from './links';
import { applySettings } from './theme';
import { loadPicture, drawPictureRow } from './picture';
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
  const d = openWindow(
    `<div class="inner" id="recover"><h1>${L('Could not open the data')}</h1><p class="m">${esc(m)}</p>` +
      (l.length
        ? `<label>${L('Restore from backup')}<select class="in" id="recoverPick">${l.map((a: string) => `<option value="${esc(a)}">${esc(backupName(a))}</option>`).join('')}</select></label>`
        : `<p class="m">${L('No backup opens in this Windows account. If you have an exported file, import it.')}</p>`) +
      `<div class="db"><button class="btn" data-k="folder">${L('Open folder')}</button><button class="btn" data-k="import">${L('Import a file')}</button>` +
      (l.length ? `<button class="btn primary" data-k="backup">${L('Restore')}</button>` : '') +
      '</div></div>',
  );
  d.onclick = (e) => {
    const k = (e.target as HTMLElement).dataset?.k;
    if (k === 'folder') api('/api/folder', {});
    else if (k === 'import') $('#setFile').click();
    else if (k === 'backup') replaceData('/api/backups/restore', { name: $<HTMLSelectElement>('#recoverPick')!.value });
  };
}
export async function loadData() {
  const sync = await api('/api/sync', { startup: true });
  setSyncStatus(sync.data?.status || ''); // if sync is off or fails, continue with the local data
  const [r] = await Promise.all([api('/api/state'), loadCache()]);
  if (r.status !== 'ok')
    recoverData(r.status); // S stays null: do not overwrite data that failed to load
  else {
    const data = normal(fromStored(r.data));
    // a forgotten PIN: "pinReset": true typed into config.json removes it. Asked before the data is in use: nothing can lock in between
    const pinReset = !!data.settings.pin && (await api('/api/config')).data?.pin_reset === true;
    if (pinReset) delete data.settings.pin;
    setS(data);
    // that line goes only after the data is saved without the PIN
    if (pinReset)
      saveNow().then((r) => {
        if (r?.status === 'ok') api('/api/config', { pin_reset: false });
      });
    if (cachedName !== (setting('name') || '')) {
      setCachedName(setting('name') || '');
      saveCache();
    }
    drawProfile();
    if (setting('pin')) lockScreen();
    if (setting('calendarView') === 'week') {
      setCalendarView('week');
      loadCalendar();
    }
    if (!focusRestored) focusRound.kalan = focusSeconds('calisma'); // the work length is in the settings; a round restored from the last run keeps its time
    applyLayout();
    drawTasks();
    drawNotes();
    drawLinks();
    drawApps();
    applySettings();
    if (setting('background') === 'picture') loadPicture().then(() => (applySettings(), drawPictureRow())); // not awaited: a slow database must not hold up the page; Settings may be open already
    remind();
    drawFocus();
    drawFocusStats();
  }
  // let the splash animation finish (at least ~1.7 s), then it fades while the panel entrance plays
  setTimeout(
    () => {
      K.classList.add('ready');
      $('#splash')!.classList.add('finished');
      setTimeout(() => $('#splash')!.remove(), 600);
      if (S && setting('name') === undefined && !locked) askName();
      else if (S && !locked) {
        notifySync();
        showPlanTip(); // before the tips: a first start shows only those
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
  S.settings.name = a;
  setCachedName(a);
  saveCache();
  save();
  tick();
  drawProfile();
}
// A few tips, once (S.settings.tipsShown); people updating from an older version see them once too
export function showTour() {
  if (!S || setting('tipsShown') || locked || $('#ask').open) return;
  S.settings.tipsShown = 1;
  save();
  openWindow(
    `<div class="inner"><h1>${L('A few tips')}</h1><ul class="tips">${[
      L('Drag a card by its title to move it; drag the gap between cards to resize them.'),
      L('Press Ctrl+F to search apps, tasks, notes, events and commands.'),
      L('Right-click an empty spot on a card to open its settings.'),
      L('Connect Google Calendar, Gmail and Spotify in Settings → Accounts.'),
    ]
      .map((t) => `<li>${t}</li>`)
      .join('')}</ul><div class="db"><button class="btn primary" data-close>${L('Got it')}</button></div></div>`,
  );
  $('#ask [data-close]')!.focus();
}
export async function askName() {
  const v = await askForm(
    L('Welcome'),
    [{ label: L('Your name'), hint: L('What should we call you?') }],
    L('Start@welcome'),
    L('RYOCS will greet you by name. You can change it later in Settings → Profile.'),
  );
  saveName(v?.[0]);
  setTimeout(showTour, animMs(200));
}
export async function refreshAll() {
  const b = $('#refresh');
  b.classList.add('spin');
  applyClipboard();
  drawSystem();
  applyScreenTime();
  await Promise.all([
    loadWeather(),
    loadCalendar(true),
    spotify(),
    fetchUpcoming(true),
    loadNews(true),
    loadRates(),
    loadMail(),
  ]);
  b.classList.remove('spin');
  showSummary();
  setLastUpdated(Date.now());
  setTopbarLast('');
}
// wiring, run once by main.ts at startup
export function initLoad() {
  $('#refresh').onclick = refreshAll;
  addEventListener('keydown', (e) => {
    if (e.key === 'F5') {
      e.preventDefault();
      return refreshAll();
    }
    if (!e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
    const k = e.key.toLowerCase();
    if (k === 'f') {
      e.preventDefault();
      $('#search').focus();
      $('#search').select();
    } else if (k === 'n') {
      e.preventDefault();
      $('#newTask').focus();
    } else if (k === ',') {
      e.preventDefault();
      openSettings();
    }
  });
  addEventListener('focus', () => {
    loadCalendar();
    spotify();
    if ($('#settings').open) drawSettings();
  }); // cards refresh after returning from the OAuth consent in the browser
  addEventListener('pagehide', saveNow);
}
