import { setting } from './state';
// clock face styles: the clock card setting and menu (kept with CARD_OPTIONS, which reads it while loading)
export const CLOCK_MODELS: Record<string, string> = {
  sade: L('Plain'),
  cizgi: L('Minute ticks'),
  nokta: L('Dots'),
  rakam: L('Numbers'),
  klasik: L('Classic (numbers + ticks)'),
  dort: L('Four numbers'),
  romen: L('Roman numerals'),
  romenDort: L('Four Roman numerals'),
  minimal: 'Minimal',
  dijital: L('Digital'),
  krom: L('Chrome'),
  gece: L('Night'),
  ahsap: L('Wood'),
  cicek: L('Flower'),
  istasyon: L('Station'),
  cam: L('Glass'),
  gumus: L('Silver'),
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
// ayar: [key (S.settings), name, type, options, default]; gizle: [id, name, selector] — a turned-off part is hidden (S.settings.kartGizle[card]).
// Those without a selector (note list, large cover) are turned off by fitExtra not adding the class.
export const CARD_NAMES: Record<string, string> = {
  saat: L('Clock'),
  takvim: L('Calendar'),
  uygulamalar: L('Apps'),
  gorevler: L('Tasks'),
  notlar: L('Notes'),
  haber: L('News'),
  hava: L('Weather'),
  spotify: 'Spotify',
  odak: L('Focus'),
  kur: L('Currency and gold'),
  sistem: L('System'),
  ekran: L('Screen time'),
  pano: L('Clipboard history'),
  mail: 'Mail',
};
export const SIZES = { kucuk: L('Small'), '': L('Medium'), buyuk: L('Large') };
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
// Public holidays: Google's holiday calendar of a country (S.settings.tatil: a key below or 'yok'; missing: by the system's region)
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
  const v = HOLIDAY_PLACES[setting('tatil') as string]
    ? (setting('tatil') as string)
    : setting('tatil') === 'yok'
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
export const DEFAULT_GOLD_UNIT = ['US', 'GB', 'CA', 'AU'].includes(REGION) ? 'ons' : 'gram';
export const homeCurrency = () => {
  const b = String(setting('kurTaban') ?? '')
    .trim()
    .toUpperCase();
  return /^[A-Z]{3}$/.test(b) ? b : DEFAULT_HOME;
};
export const defaultCodes = (b: string) =>
  b === 'TRY' ? ['USD', 'EUR'] : ['USD', 'EUR', 'GBP'].filter((c) => c !== b).slice(0, 2);
export type CardSetting = [key: string, label: string, kind: string, options?: any, def?: any]; // why: options are a value map, a number range or unused, by kind
export const CARD_OPTIONS: Record<string, { settings: CardSetting[]; parts: [string, string, (string | null)?][] }> = {
  saat: {
    settings: [
      ['saatModel', L('Clock style'), 'sec', CLOCK_MODELS, 'sade'],
      ['saatBicim', L('Time format'), 'seg', { '': L('Auto'), h24: L('24 h'), h12: L('12 h') }, ''],
      ['saniye', L('Second hand'), 'sw', 0, true],
      ['saat2', L('Second clock'), 'sec', SECOND_CLOCKS, ''],
    ],
    parts: [
      ['alt', L('Countdown and sun times'), '.saatalt'],
      ['ek', L('Daylight and long date (when the card is large)'), '#saatEk'],
    ],
  },
  takvim: {
    settings: [
      ['haftaBasi', L('Week starts on'), 'seg', { '': L('Auto'), pzt: L('Monday'), paz: L('Sunday') }, ''],
      ['tatil', L('Public holidays'), 'sec', { '': L('Auto'), yok: L('Off@holidays'), ...HOLIDAY_PLACES }, ''],
      ['gorunum', L('Opening view'), 'seg', { ay: L('Month'), hafta: L('Week') }, 'ay'],
      ['etk', L('Notify before events'), 'sw', 0, true],
      ['etkDk', L('How many minutes before'), 'seg', { 5: '5', 10: '10', 15: '15', 30: '30' }, '10'],
    ],
    parts: [
      ['yedi', L('Next 7 days'), '#takvimEk'],
      ['ad', L('Event names in cells (wide card)'), '.grid em'],
      ['hf', L('Week numbers (wide card)'), '.grid button[data-hf]::after'],
    ],
  },
  uygulamalar: {
    settings: [['uygBoyut', L('Icon size'), 'seg', SIZES, '']],
    parts: [
      ['ara', L('Search box (when the card is large)'), '#uygAra'],
      ['son', L('Recently opened'), '.uygBol>div:first-child'],
      ['cok', L('Most opened'), '.uygBol>div:nth-child(2)'],
    ],
  },
  gorevler: {
    settings: [['bitenGizle', L('Hide completed tasks'), 'sw', 0, false]],
    parts: [['ek', L('Progress ring and 7-day chart (when the card is large)'), '#gorevEk']],
  },
  notlar: {
    settings: [['notYazi', L('Font size'), 'seg', SIZES, '']],
    parts: [
      ['liste', L('Note list on wide card'), null],
      ['ek', L('Word and character count'), '#notEk'],
    ],
  },
  hava: {
    settings: [
      ['sehir', L('Main city'), 'metin', 0, ''],
      ['birim', L('Units'), 'seg', { '': L('Auto'), c: '°C · km/h', f: '°F · mph' }, ''],
      ['sehirler', L('Other cities (comma separated, up to 4)'), 'metin', 0, ''],
      ['havaGun', L('Default forecast'), 'seg', { '': L('Hourly'), gun: L('3 days') }, ''],
      ['havaUyari', L('Morning weather alert'), 'sw', 0, true],
      ['havaAksam', L("Tomorrow's weather in the evening"), 'sw', 0, true],
    ], // no numeric keys: they would move to the front of the object
    parts: [
      ['det', L('Humidity, pressure, UV, wind (when the card is large)'), '.hvDet'],
      ['egri', L('24-hour curve (when the card is large)'), '.hvEgri'],
      ['yedi', L('7-day forecast (when the card is large)'), '.hv7'],
      ['diger', L('Other cities (when the card is large)'), '.hvDiger'],
    ],
  },
  haber: {
    settings: [
      ['haberKat', L('Category'), 'seg', NEWS_CATEGORIES, 'gundem'],
      ['haberKelime', L('Words to hide (comma separated)'), 'metin', 0, ''],
    ],
    parts: [
      ['kat', L('Category buttons'), '#hKat'],
      ['logo', L('Source logos'), '.hbLogo'],
      ['gorsel', L('News images (wide card)'), '.hbGorsel'],
      ...Object.entries(NEWS_CATEGORIES).map(([v, name]): [string, string, string] => [
        'k' + v,
        Lf('{0} tab', name),
        `#hKat [data-v=${v}]`,
      ]),
    ],
  },
  spotify: {
    settings: [],
    parts: [
      ['ses', L('Volume slider'), '#ses'],
      ['kapak', L('Large cover (when the card is tall)'), null],
      ['sira', L('Up next (when the card is large)'), '#spEk'],
    ],
  },
  kur: {
    settings: [
      ['kurTaban', L('Home currency (ISO code, e.g. USD, EUR, PLN)'), 'metin', 0, DEFAULT_HOME],
      [
        'kurListe',
        L('Currencies to show (ISO codes, comma separated; up to 10)'),
        'metin',
        0,
        defaultCodes(DEFAULT_HOME).join(', '),
      ],
      ['kurTur', L('Rate type (TRY only, TCMB)'), 'seg', { '': L('Selling'), al: L('Buying'), ef: L('Banknote') }, ''],
      ['altinBirim', L('Gold and silver unit'), 'seg', { gram: 'Gram', ons: L('Ounce') }, DEFAULT_GOLD_UNIT],
      ['gumus', L('Silver row'), 'sw', 0, false],
      ['kurDegisim', L('Change since the previous day'), 'sw', 0, true],
    ],
    parts: [
      ['altin', L('Gold and silver rows'), '.kurAltin'],
      ['kaynak', L('Source and update line'), '#kurAlt'],
    ],
  },
  sistem: { settings: [], parts: [] },
  ekran: { settings: [], parts: [['hafta', L('Last 7 days chart'), '.ekHaftaK']] },
  pano: { settings: [], parts: [] },
  mail: {
    settings: [
      ['mailSayi', L('Emails per account (5–50)'), 'sayi', [5, 50], 15],
      ['mailBildir', L('Notify about new email'), 'sw', 0, true],
    ],
    parts: [],
  },
  odak: {
    settings: [
      ['calisma', L('Work time (min)'), 'sayi', [1, 180], 25],
      ['mola', L('Break time (min)'), 'sayi', [1, 180], 5],
      ['uzunMola', L('Long break (min, 0: off)'), 'sayi', [0, 60], 15],
      ['uzunAralik', L('Long break every … rounds'), 'sayi', [2, 10], 4],
      ['hedef', L('Daily goal (rounds)'), 'sayi', [1, 20], 4],
      ['calismaAd', L('Work label (empty: “Work”)'), 'metin', 0, ''],
      ['molaAd', L('Break label (empty: “Break”)'), 'metin', 0, ''],
      ['odakOto', L('Start the next round automatically'), 'sw', 0, false],
      [
        'rahatsiz',
        L('Hold notifications while working, show them in one notification when the round ends'),
        'sw',
        0,
        true,
      ],
    ],
    parts: [
      ['ne', L('What you are working on'), '#odakNe'],
      ['hafta', L('This week by task (when the card is large)'), '.odNe'],
      ['sayac', L('Free timer'), '#serbest'],
      ['spark', L('7-day mini chart in the title'), '#odakIst .spark'],
      ['ek', L('Today, streak, goal and chart (when the card is large)'), '#odakEk'],
    ],
  },
};
