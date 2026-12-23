import { setting } from './state';
import type { Settings } from './types';
// clock face styles: the clock card setting and menu (kept with CARD_OPTIONS, which reads it while loading)
export const CLOCK_MODELS: Record<string, string> = {
  plain: L('Plain'),
  ticks: L('Minute ticks'),
  dots: L('Dots'),
  numbers: L('Numbers'),
  classic: L('Classic (numbers + ticks)'),
  fourNumbers: L('Four numbers'),
  roman: L('Roman numerals'),
  romanFour: L('Four Roman numerals'),
  minimal: 'Minimal',
  digital: L('Digital'),
  chrome: L('Chrome'),
  night: L('Night'),
  wood: L('Wood'),
  flower: L('Flower'),
  station: L('Station'),
  glass: L('Glass'),
  silver: L('Silver'),
};
// second clock time zones: the clock card setting and the top panel
export const SECOND_CLOCKS: Record<string, string> = {
  '': L('Off'),
  'America/Los_Angeles': 'Los Angeles',
  'America/Denver': 'Denver',
  'America/Chicago': L('Chicago'),
  'America/Mexico_City': L('Mexico City'),
  'America/New_York': 'New York',
  'America/Toronto': 'Toronto',
  'America/Sao_Paulo': 'São Paulo',
  'America/Argentina/Buenos_Aires': 'Buenos Aires',
  'UTC': 'UTC',
  'Europe/London': L('London'),
  'Africa/Lagos': 'Lagos',
  'Europe/Paris': 'Paris',
  'Europe/Berlin': 'Berlin',
  'Europe/Amsterdam': 'Amsterdam',
  'Europe/Rome': L('Rome'),
  'Europe/Madrid': 'Madrid',
  'Europe/Warsaw': L('Warsaw'),
  'Europe/Athens': L('Athens'),
  'Africa/Cairo': L('Cairo'),
  'Africa/Johannesburg': 'Johannesburg',
  'Europe/Kiev': L('Kyiv'),
  'Europe/Istanbul': L('Turkey'),
  'Europe/Moscow': L('Moscow'),
  'Asia/Tehran': L('Tehran'),
  'Asia/Dubai': 'Dubai',
  'Asia/Baku': L('Baku'),
  'Asia/Karachi': L('Karachi'),
  'Asia/Kolkata': L('India'),
  'Asia/Bangkok': 'Bangkok',
  'Asia/Singapore': L('Singapore'),
  'Asia/Shanghai': L('Beijing'),
  'Asia/Hong_Kong': 'Hong Kong',
  'Asia/Seoul': L('Seoul'),
  'Asia/Tokyo': 'Tokyo',
  'Australia/Sydney': L('Sydney'),
  'Pacific/Auckland': 'Auckland',
};
// Card settings: each card has its own dialog (right-click empty space on the card, or Settings → Cards).
// settings: [key (S.settings), name, type, options, default]; parts: [id, name, selector] — a turned-off part is hidden (S.settings.hiddenParts[card]).
// Those without a selector (note list, large cover) are turned off by fitExtra not adding the class.
export const CARD_NAMES: Record<string, string> = {
  saat: L('Clock'),
  takvim: L('Calendar'),
  uygulamalar: L('Apps'),
  gorevler: L('Tasks'),
  notlar: L('Notes'),
  haber: L('News'),
  hava: L('Weather'),
  plan: L('My day'),
  spotify: L('Music'),
  odak: L('Focus'),
  kur: L('Currency and gold'),
  sistem: L('System'),
  ekran: L('Screen time'),
  pano: L('Clipboard history'),
  mail: 'Mail',
};
export const SIZES = { small: L('Small'), '': L('Medium'), large: L('Large') };
export const NEWS_CATEGORIES: Record<string, string> =
  LANG === 'tr'
    ? {
        sondakika: L('Breaking news'),
        gundem: L('Headlines'),
        bilim: L('Science'),
        finans: L('Finance'),
        spor: L('Sport'),
        yasam: L('Life'),
      }
    : LANG === 'es'
      ? {
          es_top: 'Portada',
          es_world: 'Internacional',
          es_business: 'Economía',
          es_tech: 'Tecnología',
          es_science: 'Ciencia',
          es_sport: 'Deportes',
        } // El País RSS
      : LANG === 'pl'
        ? {
            pl_top: 'Najnowsze',
            pl_world: 'Świat',
            pl_business: 'Biznes',
            pl_tech: 'Technologie',
            pl_science: 'Nauka',
            pl_sport: 'Sport',
          } // Polsat News RSS
        : {
            en_top: 'Top stories',
            en_world: 'World',
            en_business: 'Business',
            en_tech: 'Technology',
            en_science: 'Science',
            en_sport: 'Sport',
          }; // English: BBC News RSS // sondakika: TRT Haber RSS, the others Bundle (same as the Rust allow list)
// Public holidays: Google's holiday calendar of a country (S.settings.holidays: a key below or 'off'; missing: by the system's region)
export const HOLIDAY_PLACES: Record<string, string> = {
  turkish: L('Turkey'),
  usa: L('United States'),
  uk: L('United Kingdom'),
  canadian: L('Canada'),
  australian: L('Australia'),
  irish: L('Ireland'),
  new_zealand: L('New Zealand'),
  indian: L('India'),
  german: L('Germany'),
  french: L('France'),
  spain: L('Spain'),
  italian: L('Italy'),
  dutch: L('Netherlands'),
  polish: L('Poland'),
  swedish: L('Sweden'),
  japanese: L('Japan'),
  brazilian: L('Brazil'),
};
export const AUTO_HOLIDAY =
  {
    TR: 'turkish',
    US: 'usa',
    GB: 'uk',
    CA: 'canadian',
    AU: 'australian',
    IE: 'irish',
    NZ: 'new_zealand',
    IN: 'indian',
    DE: 'german',
    FR: 'french',
    ES: 'spain',
    IT: 'italian',
    NL: 'dutch',
    PL: 'polish',
    SE: 'swedish',
    JP: 'japanese',
    BR: 'brazilian',
  }[REGION] || (LANG === 'tr' ? 'turkish' : 'usa');
export const holidayId = () => {
  const v = HOLIDAY_PLACES[setting('holidays') as string]
    ? (setting('holidays') as string)
    : setting('holidays') === 'off'
      ? 'none'
      : AUTO_HOLIDAY;
  return v === 'none'
    ? 'none'
    : (({ turkish: 'tr', polish: 'pl', spain: 'es' } as Record<string, string>)[v] === LANG ? LANG + '.' : 'en.') +
        v +
        '#holiday@group.v.calendar.google.com';
};
// Currency card defaults come from the Windows country, not the language. shortcut: countries not listed here default to USD; the user can type any code.
export const EURO_COUNTRIES = 'AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK'.split(' ');
export const DEFAULT_HOME = EURO_COUNTRIES.includes(REGION)
  ? 'EUR'
  : {
      TR: 'TRY',
      US: 'USD',
      GB: 'GBP',
      CA: 'CAD',
      AU: 'AUD',
      NZ: 'NZD',
      IN: 'INR',
      JP: 'JPY',
      CN: 'CNY',
      KR: 'KRW',
      BR: 'BRL',
      MX: 'MXN',
      AR: 'ARS',
      CL: 'CLP',
      CO: 'COP',
      PL: 'PLN',
      SE: 'SEK',
      NO: 'NOK',
      DK: 'DKK',
      CH: 'CHF',
      CZ: 'CZK',
      HU: 'HUF',
      RO: 'RON',
      BG: 'BGN',
      RS: 'RSD',
      UA: 'UAH',
      RU: 'RUB',
      AZ: 'AZN',
      GE: 'GEL',
      KZ: 'KZT',
      IL: 'ILS',
      SA: 'SAR',
      AE: 'AED',
      QA: 'QAR',
      KW: 'KWD',
      EG: 'EGP',
      ZA: 'ZAR',
      NG: 'NGN',
      SG: 'SGD',
      HK: 'HKD',
      ID: 'IDR',
      TH: 'THB',
      MY: 'MYR',
      PH: 'PHP',
      VN: 'VND',
      PK: 'PKR',
    }[REGION] || 'USD';
export const DEFAULT_GOLD_UNIT = ['US', 'GB', 'CA', 'AU'].includes(REGION) ? 'ounce' : 'gram';
export const homeCurrency = () => {
  const b = String(setting('homeCurrency') ?? '')
    .trim()
    .toUpperCase();
  return /^[A-Z]{3}$/.test(b) ? b : DEFAULT_HOME;
};
export const defaultCodes = (b: string) =>
  b === 'TRY' ? ['USD', 'EUR'] : ['USD', 'EUR', 'GBP'].filter((c) => c !== b).slice(0, 2);
export type CardKey = keyof Settings | 'city'; // 'city' is kept by the server (config.json), not in the settings
export type CardSetting = [key: CardKey, label: string, kind: string, options?: any, def?: any]; // why: options are a value map, a number range or unused, by kind
export const CARD_OPTIONS: Record<string, { settings: CardSetting[]; parts: [string, string, (string | null)?][] }> = {
  saat: {
    settings: [
      ['clockStyle', L('Clock style'), 'select', CLOCK_MODELS, 'plain'],
      ['timeFormat', L('Time format'), 'seg', { '': L('Auto'), h24: L('24 h'), h12: L('12 h') }, ''],
      ['secondHand', L('Second hand'), 'sw', 0, true],
      ['secondClock', L('Second clock'), 'select', SECOND_CLOCKS, ''],
    ],
    parts: [
      ['alt', L('Countdown and sun times'), '.clockFoot'],
      ['ek', L('Daylight and long date (when the card is large)'), '#clockExtra'],
    ],
  },
  takvim: {
    settings: [
      ['weekStart', L('Week starts on'), 'seg', { '': L('Auto'), monday: L('Monday'), sunday: L('Sunday') }, ''],
      ['holidays', L('Public holidays'), 'select', { '': L('Auto'), off: L('Off@holidays'), ...HOLIDAY_PLACES }, ''],
      ['calendarView', L('Opening view'), 'seg', { month: L('Month'), week: L('Week') }, 'month'],
      ['eventNotices', L('Notify before events'), 'sw', 0, true],
      ['eventNoticeMinutes', L('How many minutes before'), 'seg', { 5: '5', 10: '10', 15: '15', 30: '30' }, '10'],
    ],
    parts: [
      ['yedi', L('Next 7 days'), '#calendarExtra'],
      ['ad', L('Event names in cells (wide card)'), '.grid em'],
      ['hf', L('Week numbers (wide card)'), '.grid button[data-hf]::after'],
    ],
  },
  uygulamalar: {
    settings: [['appSize', L('Icon size'), 'seg', SIZES, '']],
    parts: [
      ['ara', L('Search box (when the card is large)'), '#appSearch'],
      ['son', L('Recently opened'), '.appPart>div:first-child'],
      ['cok', L('Most opened'), '.appPart>div:nth-child(2)'],
    ],
  },
  gorevler: {
    settings: [['hideDone', L('Hide completed tasks'), 'sw', 0, false]],
    parts: [['ek', L('Progress ring and 7-day chart (when the card is large)'), '#taskExtra']],
  },
  plan: {
    settings: [
      ['planStart', L('Day starts at (hour, 0–23)'), 'number', [0, 23], 8],
      ['planEnd', L('Day ends at (hour, 1–24)'), 'number', [1, 24], 22],
    ],
    parts: [],
  },
  notlar: {
    settings: [['noteSize', L('Font size'), 'seg', SIZES, '']],
    parts: [
      ['liste', L('Note list on wide card'), null],
      ['ek', L('Word and character count'), '#noteExtra'],
    ],
  },
  hava: {
    settings: [
      ['city', L('Main city'), 'text', 0, ''],
      ['units', L('Units'), 'seg', { '': L('Auto'), c: '°C · km/h', f: '°F · mph' }, ''],
      ['cities', L('Other cities (comma separated, up to 4)'), 'text', 0, ''],
      ['threeDayWeather', L('Default forecast'), 'seg', { '': L('Hourly'), days: L('3 days') }, ''],
      ['weatherAlert', L('Morning weather alert'), 'sw', 0, true],
      ['eveningWeather', L("Tomorrow's weather in the evening"), 'sw', 0, true],
    ], // no numeric keys: they would move to the front of the object
    parts: [
      ['det', L('Humidity, pressure, UV, wind (when the card is large)'), '.wxDetails'],
      ['egri', L('24-hour curve (when the card is large)'), '.wxCurve'],
      ['yedi', L('7-day forecast (when the card is large)'), '.wx7'],
      ['diger', L('Other cities (when the card is large)'), '.wxOthers'],
    ],
  },
  haber: {
    settings: [
      ['newsCategory', L('Category'), 'seg', NEWS_CATEGORIES, 'gundem'],
      ['hiddenWords', L('Words to hide (comma separated)'), 'text', 0, ''],
    ],
    parts: [
      ['kat', L('Category buttons'), '#newsTabs'],
      ['logo', L('Source logos'), '.feedLogo'],
      ['gorsel', L('News images (wide card)'), '.feedImage'],
      ...Object.entries(NEWS_CATEGORIES).map(([v, name]): [string, string, string] => [
        'k' + v,
        Lf('{0} tab', name),
        `#newsTabs [data-v=${v}]`,
      ]),
    ],
  },
  spotify: {
    settings: [['otherPlayers', L('Show other players, such as videos in the browser'), 'sw', 0, false]],
    parts: [
      ['ses', L('Volume slider'), '#volume'],
      ['kapak', L('Large cover (when the card is tall)'), null],
      ['sira', L('Up next (when the card is large)'), '#spExtra'],
    ],
  },
  kur: {
    settings: [
      ['homeCurrency', L('Home currency (ISO code, e.g. USD, EUR, PLN)'), 'text', 0, DEFAULT_HOME],
      [
        'currencies',
        L('Currencies to show (ISO codes, comma separated; up to 10)'),
        'text',
        0,
        defaultCodes(DEFAULT_HOME).join(', '),
      ],
      [
        'rateType',
        L('Rate type (TRY only, TCMB)'),
        'seg',
        { '': L('Selling'), buying: L('Buying'), banknote: L('Banknote') },
        '',
      ],
      ['goldUnit', L('Gold and silver unit'), 'seg', { gram: 'Gram', ounce: L('Ounce') }, DEFAULT_GOLD_UNIT],
      ['silverRow', L('Silver row'), 'sw', 0, false],
      ['rateChange', L('Change since the previous day'), 'sw', 0, true],
    ],
    parts: [
      ['altin', L('Gold and silver rows'), '.rateMetal'],
      ['kaynak', L('Source and update line'), '#ratesFoot'],
    ],
  },
  sistem: { settings: [], parts: [] },
  ekran: { settings: [], parts: [['hafta', L('Last 7 days chart'), '.scrWeekBox']] },
  pano: { settings: [], parts: [] },
  mail: {
    settings: [
      ['mailCount', L('Emails per account (5–50)'), 'number', [5, 50], 15],
      ['mailNotices', L('Notify about new email'), 'sw', 0, true],
    ],
    parts: [],
  },
  odak: {
    settings: [
      ['workMinutes', L('Work time (min)'), 'number', [1, 180], 25],
      ['breakMinutes', L('Break time (min)'), 'number', [1, 180], 5],
      ['longBreak', L('Long break (min, 0: off)'), 'number', [0, 60], 15],
      ['longBreakEvery', L('Long break every … rounds'), 'number', [2, 10], 4],
      ['dailyGoal', L('Daily goal (rounds)'), 'number', [1, 20], 4],
      ['workLabel', L('Work label (empty: “Work”)'), 'text', 0, ''],
      ['breakLabel', L('Break label (empty: “Break”)'), 'text', 0, ''],
      ['focusAuto', L('Start the next round automatically'), 'sw', 0, false],
      [
        'doNotDisturb',
        L('Hold notifications while working, show them in one notification when the round ends'),
        'sw',
        0,
        true,
      ],
    ],
    parts: [
      ['ne', L('What you are working on'), '#focusWhat'],
      ['hafta', L('This week by task (when the card is large)'), '.focusByTask'],
      ['sayac', L('Free timer'), '#freeTimer'],
      ['spark', L('7-day mini chart in the title'), '#focusStats .spark'],
      ['ek', L('Today, streak, goal and chart (when the card is large)'), '#focusExtra'],
    ],
  },
};
