import type { Settings } from './types';
import { $, ICONS, SVG, esc, saveCache, setCachedWeather, toast } from './core';
import { openWindow } from './dialog';
import { drawDial, tick } from './clock';
import { CARD_NAMES, CARD_OPTIONS, type CardSetting } from './cardoptions';
import { setTopbarLast, drawTopbar } from './topbar';
import { fitExtra } from './extras';
import { setCalendarView, setSelectedDate, loadCalendar, reloadCalendar } from './calendar';
import { loadWeather, drawWeather, weatherData, setWeatherStrip } from './weather';
import { pickPlace, saveCity, extraCities, saveCities, setWeatherCache, placeLabel } from './places';
import { setting, S, save } from './state';
import { drawTasks } from './tasks';
import { filterApps } from './apps';
import { applySettings } from './theme';
import { focusRound, drawFocus, drawFocusStats, setFocusRound, focusSeconds, longBreakMinutes } from './focus';
import { spotify } from './spotify';
import { loadNews, drawNews } from './news';
import { loadRates, drawRates, rateCodes, rates } from './currency';
import { drawSystem } from './system';
import { applyScreenTime } from './screentime';
import { applyClipboard } from './clipboard';
import { loadMail } from './mail';
import { sizeCards } from './layout';
import { withSlide } from './drag';
export const partHidden = (el: HTMLElement, id: string) => (el.dataset.gizle || '').split(' ').includes(id);
export function applyCardSettings() {
  for (const el of document.querySelectorAll<HTMLElement>('main [data-kart]')) {
    el.dataset.gizle = (setting('kartGizle')?.[el.dataset.kart!] || []).join(' ');
    if (el.dataset.kart === 'notlar') el.dataset.yazi = setting('notYazi') || '';
    el.hidden = (setting('kartKapali') || []).includes(el.dataset.kart!);
  }
} // a closed card keeps its place in the layout and returns there when opened
export const cardOpen = (k: string) => !(setting('kartKapali') || []).includes(k);
export function setCardOpen(k: string, on: boolean) {
  const l = new Set(setting('kartKapali') || []);
  on ? l.delete(k) : l.add(k);
  S.settings.kartKapali = [...l];
  save();
  withSlide(() => {
    applyCardSettings();
    sizeCards();
  });
  if (on && k === 'haber') loadNews(true);
  if (on && k === 'spotify') spotify();
  if (on && k === 'kur') loadRates(true);
  if (on && k === 'sistem') drawSystem();
  if (on && k === 'mail') loadMail(true);
  if (k === 'pano') applyClipboard();
  if (k === 'ekran') applyScreenTime();
  if ($('#ayarlar').open) drawCardList();
  if (!on) toast(CARD_NAMES[k] + L(' card closed'), L('Undo'), () => setCardOpen(k, true));
}
// Settings → Cards: an on/off switch and own settings for each card
export function drawCardList() {
  $('#aKartlar').innerHTML = Object.entries(CARD_NAMES)
    .map(
      ([k, name]) =>
        `<div class="ar"><span>${name}</span><div class="grp"><button class="btn" data-ka="${k}${L('">Settings</button><button class="sw" role="switch" data-kg="')}${k}" aria-checked="${cardOpen(k)}" aria-label="${name}${L(' card"></button></div></div>')}`,
    )
    .join('');
}
// the card updates itself when a value changes
// why any: each setting passes its own kind of value
export const AFTER_CHANGE: Record<string, (v: any) => void> = {
  saatBicim: () => {
    setTopbarLast('');
    tick();
    drawTasks();
    setWeatherStrip('');
    drawWeather();
    $('#grid').dataset.ay = '';
    loadCalendar();
  },
  haftaBasi: () => {
    setSelectedDate(null);
    $('#grid').dataset.ay = '';
    loadCalendar();
  },
  birim: () => {
    setWeatherCache({});
    setCachedWeather(null);
    saveCache();
    loadWeather();
  },
  tatil: () => reloadCalendar(),
  saatModel: () => {
    drawDial();
    tick();
  },
  saniye: () => drawDial(),
  saat2: () => {
    setTopbarLast('');
    drawTopbar();
  },
  gorunum: (v) => {
    setCalendarView(v);
    setSelectedDate(null);
    loadCalendar();
  },
  uygBoyut: () => applySettings(),
  bitenGizle: () => drawTasks(),
  notYazi: () => applyCardSettings(),
  havaGun: () => drawWeather(),
  hedef: () => drawFocusStats(),
  haberKat: () => {
    $('#haberler').scrollTop = 0;
    loadNews();
  },
  haberKelime: () => drawNews(),
  mailSayi: () => loadMail(true),
  kurTaban: () => loadRates(true),
  kurListe: () => {
    drawRates();
    if (rateCodes().some((c) => rates && !rates.k[c])) loadRates(true);
  },
  kurTur: () => drawRates(),
  altinBirim: () => drawRates(),
  gumus: (v) => (v ? loadRates(true) : drawRates()),
  kurDegisim: () => drawRates(),
  calisma: () => {
    if (!focusRound.bitis) setFocusRound({ mod: 'calisma', kalan: focusSeconds('calisma'), bitis: 0 });
    drawFocus();
  },
  mola: () => {
    if (!focusRound.bitis) setFocusRound({ mod: 'calisma', kalan: focusSeconds('calisma'), bitis: 0 });
    drawFocus();
  },
  // a long break waiting to start takes the new length; 0 turns it into a normal break
  uzunMola: () => {
    if (!focusRound.bitis && focusRound.uzun)
      setFocusRound(
        longBreakMinutes() > 0
          ? { ...focusRound, kalan: longBreakMinutes() * 60 }
          : { mod: 'mola', kalan: focusSeconds('mola'), bitis: 0 },
      );
    drawFocus();
  },
};
export function cardSettings(k: string) {
  const a = CARD_OPTIONS[k],
    hidden = setting('kartGizle')?.[k] || [],
    valueFor = (key: string, fallback: unknown): unknown =>
      key === 'sehir'
        ? weatherData
          ? placeLabel({ ad: weatherData.city, bolge: weatherData.region })
          : ''
        : key === 'sehirler'
          ? extraCities().map(placeLabel).join(', ')
          : (setting(key as keyof Settings) ?? fallback);
  const settingRow = ([key, name, kind, choices, fallback]: CardSetting) => {
    const v = valueFor(key, fallback),
      s = v === true ? 'gun' : v === false ? '' : String(v);
    /* single logical seg: havaGun */ return (
      `<div class="ar"><span>${name}</span>` +
      (kind === 'sw'
        ? `<button class="sw" role="switch" data-a="${key}" aria-checked="${!!v}" aria-label="${name}"></button>`
        : kind === 'sec'
          ? `<select class="in" data-a="${key}" aria-label="${name}">${Object.entries(choices)
              .map(([o, t]) => `<option value="${o}"${s === o ? ' selected' : ''}>${t}</option>`)
              .join('')}</select>`
          : kind === 'seg'
            ? `<div class="seg" role="group" aria-label="${name}">${Object.entries(choices)
                .map(([o, t]) => `<button data-a="${key}" data-v="${o}" aria-pressed="${s === o}">${t}</button>`)
                .join('')}</div>`
            : kind === 'sayi'
              ? `<input class="in" type="number" data-a="${key}" min="${choices[0]}" max="${choices[1]}" value="${v}" aria-label="${name}">`
              : key === 'sehir' || key === 'sehirler'
                ? `<div class="arL"><input class="in" data-a="${key}" maxlength="200" value="${esc(v)}" aria-label="${name}"><button class="btn" type="button" data-liste="${key}">${L('Pick from list')}</button></div>`
                : `<input class="in" data-a="${key}" maxlength="200" value="${esc(v)}" aria-label="${name}">`) +
      '</div>'
    );
  };
  const d = openWindow(
    `<div class="ic"><div class="dh"><h1>${CARD_NAMES[k]}${L(' settings</h1><button class="rb" data-kapat aria-label="Close" title="Close (Esc)">')}${SVG(ICONS.close)}</button></div>` +
      `${L('<div class="ar"><span>Show card<small>a closed card can be reopened from Settings → Cards and layout</small></span><button class="sw" role="switch" data-kg="')}${k}" aria-checked="${cardOpen(k)}" aria-label="${CARD_NAMES[k]}${L(' card"></button></div>')}` +
      a.settings.map(settingRow).join('') +
      (a.parts.length ? L('<h3>Show on card</h3>') : '') +
      a.parts
        .map(
          ([id, name]) =>
            `<div class="ar"><span>${name}</span><button class="sw" role="switch" data-g="${id}" aria-checked="${!hidden.includes(id)}" aria-label="${name}"></button></div>`,
        )
        .join('') +
      L('<p class="m kaIpucu">You can also open this window by right-clicking an empty spot on the card.</p></div>'),
  );
  const card = $(`main [data-kart="${k}"]`),
    write = (key: string, v: unknown) => {
      (S.settings as Record<string, unknown>)[key] = v;
      save();
      AFTER_CHANGE[key]?.(v);
      fitExtra(card!);
    };
  d.onclick = (e) => {
    const listButton = (e.target as Element).closest<HTMLElement>('[data-liste]');
    if (listButton) {
      const key = listButton.dataset.liste,
        x = d.querySelector<HTMLInputElement>(`input[data-a="${key}"]`)!;
      return pickPlace(key === 'sehirler').then(() => {
        x.value = valueFor(key!, '') as string;
      });
    }
    const cardSwitch = (e.target as Element).closest<HTMLElement>('[data-kg]');
    if (cardSwitch) {
      const on = cardSwitch.getAttribute('aria-checked') !== 'true';
      cardSwitch.setAttribute('aria-checked', on);
      return setCardOpen(k, on);
    }
    const b = (e.target as Element).closest<HTMLElement>('[data-g],[data-a]');
    if (!b || b.tagName === 'INPUT' || b.tagName === 'SELECT') return;
    if (b.dataset.g) {
      const on = b.getAttribute('aria-checked') !== 'true',
        l = new Set(setting('kartGizle')?.[k] || []);
      b.setAttribute('aria-checked', on);
      on ? l.delete(b.dataset.g) : l.add(b.dataset.g);
      (S.settings.kartGizle ??= {})[k] = [...l];
      save();
      applyCardSettings();
      if (k === 'uygulamalar' && !on) {
        $('#uygAra').value = '';
        filterApps();
      }
      if (k === 'haber') loadNews();
      fitExtra(card!);
      return;
    }
    if (b.classList.contains('sw')) {
      const on = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', on);
      return write(b.dataset.a!, on);
    }
    for (const x of b.parentElement!.children) x.setAttribute('aria-pressed', x === b); // seg
    write(b.dataset.a!, b.dataset.a === 'havaGun' ? b.dataset.v === 'gun' : b.dataset.v);
  };
  d.onchange = (e) => {
    const x = e.target as HTMLInputElement,
      key = x.dataset.a;
    if (!key) return;
    if (key === 'sehir' || key === 'sehirler')
      return (key === 'sehir' ? saveCity(x.value.trim()) : saveCities(x.value)).then(() => {
        x.value = valueFor(key, '') as string;
      });
    if (x.type === 'number') {
      const [lo, hi] = x.min ? [+x.min, +x.max] : [1, 180],
        v = Math.round(+x.value),
        n = Math.min(hi, Math.max(lo, x.value.trim() !== '' && Number.isFinite(v) ? v : +x.defaultValue));
      /* 0 is a value (long break off) */ x.value = n as unknown as string;
      return write(key, n);
    }
    write(key, x.value);
  };
}
// wiring, run once by main.ts at startup
export function initCards() {
  document.head.insertAdjacentHTML(
    'beforeend',
    '<style>' +
      Object.entries(CARD_OPTIONS)
        .flatMap(([k, a]) =>
          a.parts
            .filter((g) => g[2])
            .map(([id, , sel]) => `[data-kart=${k}][data-gizle~=${id}] ${sel}{display:none!important}`),
        )
        .join('') +
      '</style>',
  );
  $('#aKartlar').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-ka],[data-kg]');
    if (!b) return;
    if (b.dataset.ka) return cardSettings(b.dataset.ka!);
    setCardOpen(b.dataset.kg!, b.getAttribute('aria-checked') !== 'true');
  };
}
