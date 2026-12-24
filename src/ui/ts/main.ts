import { publish } from './publish';
import { sendTitleColor, initTitlebar, windowState } from './titlebar';
import { $, initCore } from './core';
import { initMenu } from './menu';
import { initDialog } from './dialog';
import { initProfile } from './profile';
import { initPicture } from './picture';
import { initClock, tick } from './clock';
import { hiddenChanged, isHidden, initVisibility, windowClosed } from './visibility';
import { initBackground } from './background';
import { fetchUpcoming, setTopbarLast } from './topbar';
import { initCalendar, loadCalendar } from './calendar';
import { loadWeather, initWeather } from './weather';
import { checkPlace } from './places';
import { setting, saveNow } from './state';
import { initTasks } from './tasks';
import { initPlan } from './plan';
import { initNotes } from './notes';
import { remind } from './reminders';
import { initSearch } from './search';
import { initApps } from './apps';
import { initLinks } from './links';
import { addLinkWindow, initLinkdialog } from './linkdialog';
import { initContextmenu } from './contextmenu';
import { initTheme } from './theme';
import { initStyles } from './styles';
import { initLooks } from './looks';
import { initSettings } from './settings';
import { initOwnThemes } from './ownthemes';
import { initCards } from './cards';
import { connectService, initSetup, setupService } from './setup';
import { initFocus } from './focus';
import { initEventstyles } from './eventstyles';
import { initEventdialog } from './eventdialog';
import { initSpotify, spAskedAt, spPos, spotify } from './spotify';
import { musicSource } from './music';
import { loadNews, initNews } from './news';
import { initCurrency, loadRates } from './currency';
import { drawSystem } from './system';
import { pollScreenTime } from './screentime';
import { initClipboard, pollClipboard } from './clipboard';
import { initMail, loadMail } from './mail';
import { initPresets } from './presets';
import { initSync } from './sync';
import { initSlider } from './slider';
import { initMarquee } from './marquee';
import { initLayout } from './layout';
import { initDrag } from './drag';
import { refreshAll, initLoad, loadData } from './load';
import { checkUpdateDaily, initUpdate } from './update';
import { setters } from './test';
import * as all from './all';
// Called by Rust (evaluate_script) and by inline on…="f(…)" handlers in generated HTML. Published before the init
// steps (the imported modules have already run), so a failing step cannot keep windowClosed/saveNow off window (data would not be saved on close); the arrow defers the const.
publish({
  hiddenChanged,
  windowClosed,
  windowState,
  connectService,
  refreshAll,
  setupService,
  saveNow: () => saveNow(),
});
// Translate the page's static text once; the title bar was done before it was painted (splash.ts). Dynamic text uses L().
if (LANG !== 'en')
  for (const e of document.body.children) if (!e.matches('#titlebar, #splash, script')) translateStatic(e);
// the window is shown at once (on hidden start Rust does not show it): the user sees the splash screen in the first frame
sendTitleColor();
window.ipc?.postMessage('ready');
initTitlebar();
initCore();
initMenu();
initDialog();
initClock();
initVisibility();
initBackground();
initWeather();
initTasks();
initPlan();
initNotes();
initSearch();
initApps();
initLinks();
initLinkdialog();
initContextmenu();
initTheme();
initStyles();
initLooks();
initSettings();
initOwnThemes();
initCards();
initSetup();
initFocus();
initEventstyles();
initCalendar();
initEventdialog();
initNews();
initCurrency();
initClipboard();
initMail();
initPresets();
initSync();
initSpotify();
initSlider();
initMarquee();
initLayout();
initDrag();
initProfile();
initPicture();
initLoad();
initUpdate();
tick();
setInterval(tick, 1000);
setInterval(checkUpdateDaily, 36e5);
loadData()
  .then(() => {
    checkPlace();
    return refreshAll();
  })
  .then(checkUpdateDaily); // the city question must not wait for (or be lost with) a slow or failing card
addEventListener('online', refreshAll);
// Buttons drawn into cards (connect, set up, try again) and favicons that fail: listened to here, because the page's security policy
// lets no inline handler (onclick="…") run
document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-connect],[data-setup],[data-retry],[data-addlink]');
  if (b?.dataset.connect) connectService(b.dataset.connect);
  else if (b?.dataset.setup) setupService(b.dataset.setup);
  else if (b?.dataset.addlink !== undefined) addLinkWindow();
  else if (b) refreshAll();
});
addEventListener(
  'error',
  (e) => e.target instanceof HTMLImageElement && e.target.closest('#links') && e.target.remove(),
  true,
);
setInterval(() => {
  if ($('main .offlineNote')) refreshAll();
}, 3e4);
setInterval(drawSystem, 3000);
setInterval(pollScreenTime, 6e4);
setInterval(() => (!isHidden() || setting('mailNotices') !== false) && loadMail(), 6e4); // in the tray too while new-mail notifications are on (every 5 min)
setInterval(pollClipboard, 2000);
setInterval(loadRates, 18e5);
setInterval(
  () => isHidden() || musicSource === 'windows' || (!spPos?.on && Date.now() - spAskedAt < 14e3) || spotify(),
  5000,
); // paused or nothing playing: every 15 s
setInterval(() => isHidden() || musicSource !== 'windows' || spotify(), 3000); // asked on this PC only
setInterval(loadWeather, 9e5);
setInterval(() => isHidden() || loadNews(), 18e4);
setInterval(() => {
  loadCalendar(true);
  fetchUpcoming();
}, 6e5);
addEventListener('offline', () => setTopbarLast(''));
setInterval(remind, 15e3);
// Test build only (the shipped build drops this label): R reads every module live, R.set rebinds what tests replace, R.lastMenu is the menu last shown.
TEST: {
  window.R = Object.assign(Object.create(all), {
    set(o: Record<string, unknown>) {
      for (const k in o) {
        if (!setters[k]) throw new Error('R.set: ' + k);
        setters[k](o[k]);
      }
    },
    lastMenu: () => $('#menu').items,
  });
}
