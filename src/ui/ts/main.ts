import { publish } from './publish';
import T from './texts.json';
import { baslikRengi, initTitlebar, pencereDurum } from './titlebar';
import { $, initCore } from './core';
import { initMenu } from './menu';
import { initDialog } from './dialog';
import { initProfile } from './profile';
import { initClock, tick } from './clock';
import { gizlendi, gizliMi, initVisibility, kapandi } from './visibility';
import { ileriAl, setUstSon } from './topbar';
import { initCalendar, takvim } from './calendar';
import { hava, initWeather } from './weather';
import { konumDenetle } from './places';
import { A, kaydetSimdi } from './state';
import { initTasks } from './tasks';
import { initNotes } from './notes';
import { hatirlat } from './reminders';
import { initSearch } from './search';
import { initApps } from './apps';
import { initLinks } from './links';
import { initContextmenu } from './contextmenu';
import { initTheme } from './theme';
import { initSettings } from './settings';
import { initCards } from './cards';
import { bagla, initSetup, kurulum } from './setup';
import { initFocus } from './focus';
import { initEventstyles } from './eventstyles';
import { initEventdialog } from './eventdialog';
import { initSpotify, spIstekT, spPos, spotify } from './spotify';
import { haber, initNews } from './news';
import { initCurrency, kur } from './currency';
import { sistem } from './system';
import { ekran } from './screentime';
import { initClipboard, pano } from './clipboard';
import { initMail, mail } from './mail';
import { initPresets } from './presets';
import { initSync } from './sync';
import { initSlider } from './slider';
import { initMarquee } from './marquee';
import { initLayout } from './layout';
import { initDrag } from './drag';
import { hepsi, initLoad, yukle } from './load';
import { gunDenetle, initUpdate } from './update';
import { setters } from './test';
import * as all from './all';
// set by the inline scripts that run first (boot.ts in <head>, splash.ts at the top of <body>)
// Called by Rust (evaluate_script) and by inline on…="f(…)" handlers in generated HTML. Published first, so a failing
// startup step cannot keep kapandi/kaydetSimdi off window (data would not be saved on close); the arrow defers the const.
publish({ gizlendi, kapandi, pencereDurum, bagla, hepsi, kurulum, kaydetSimdi: () => kaydetSimdi() });
// Static HTML text is written in Turkish; in English it is replaced once at startup (exact text and title/aria-label/placeholder/alt). Dynamic text uses L().
if (DIL !== 'tr') {
  const c = (v: string) => {
    const t = v.trim();
    return (T as Record<string, string>)[t]
      ? v.replace(t, SOZ[(T as Record<string, string>)[t]] ?? (T as Record<string, string>)[t])
      : v;
  };
  for (const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), _ = 0; w.nextNode();)
    if (w.currentNode.nodeValue!.trim()) w.currentNode.nodeValue = c(w.currentNode.nodeValue!);
  for (const e of document.querySelectorAll('[title],[aria-label],[placeholder],[alt]'))
    for (const k of ['title', 'aria-label', 'placeholder', 'alt'])
      if (e.hasAttribute(k)) e.setAttribute(k, c(e.getAttribute(k)!));
}
// the window is shown at once (on hidden start Rust does not show it): the user sees the splash screen in the first frame
baslikRengi();
window.ipc?.postMessage('hazir');
initTitlebar();
initCore();
initMenu();
initDialog();
initClock();
initVisibility();
initWeather();
initTasks();
initNotes();
initSearch();
initApps();
initLinks();
initContextmenu();
initTheme();
initSettings();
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
initLoad();
initUpdate();
tick();
setInterval(tick, 1000);
setInterval(gunDenetle, 36e5);
yukle()
  .then(() => {
    konumDenetle();
    return hepsi();
  })
  .then(gunDenetle); // the city question must not wait for (or be lost with) a slow or failing card
addEventListener('online', hepsi);
setInterval(() => {
  if ($('main .ag')) hepsi();
}, 3e4);
setInterval(sistem, 3000);
setInterval(ekran, 6e4);
setInterval(() => (!gizliMi() || A('mailBildir') !== false) && mail(), 6e4); // in the tray too while new-mail notifications are on (every 5 min)
setInterval(pano, 2000);
setInterval(kur, 18e5);
setInterval(() => gizliMi() || (!spPos?.on && Date.now() - spIstekT < 14e3) || spotify(), 5000); // paused or nothing playing: every 15 s
setInterval(hava, 9e5);
setInterval(() => gizliMi() || haber(), 18e4);
setInterval(() => {
  takvim(true);
  ileriAl();
}, 6e5);
addEventListener('offline', () => setUstSon(''));
setInterval(hatirlat, 15e3);
// Test build only (the shipped build drops this label): R reads every module live, R.set rebinds what tests replace, R.lastMenu is the menu last shown.
TEST: {
  window.R = Object.assign(Object.create(all), {
    set(o: Record<string, unknown>) {
      for (const k in o) {
        if (!setters[k]) throw new Error('R.set: ' + k);
        setters[k](o[k]);
      }
    },
    lastMenu: () => $('#menu').og,
  });
}
