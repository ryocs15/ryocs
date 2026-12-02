import { A } from './state';
// clock face styles: the clock card setting and menu (kept with KART_AYAR, which reads it while loading)
export const SAAT_MOD: Record<string, string> = {
  sade: L('Sade', 'Plain'),
  cizgi: L('Dakika çizgili', 'Minute ticks'),
  nokta: L('Noktalı', 'Dots'),
  rakam: L('Rakamlı', 'Numbers'),
  klasik: L('Klasik (rakam + çizgi)', 'Classic (numbers + ticks)'),
  dort: L('Dört rakam', 'Four numbers'),
  romen: L('Romen rakamlı', 'Roman numerals'),
  romenDort: L('Dört Romen rakamı', 'Four Roman numerals'),
  minimal: 'Minimal',
  dijital: L('Dijital', 'Digital'),
  krom: L('Krom', 'Chrome'),
  gece: L('Gece', 'Night'),
  ahsap: L('Ahşap', 'Wood'),
  cicek: L('Çiçek', 'Flower'),
  istasyon: L('İstasyon', 'Station'),
  cam: L('Cam', 'Glass'),
  gumus: L('Gümüş', 'Silver'),
};
// second clock time zones: the clock card setting and the top panel
export const SAAT2: Record<string, string> = {
  '': L('Kapalı', 'Off'),
  'America/Los_Angeles': 'Los Angeles',
  'America/Denver': 'Denver',
  'America/Chicago': L('Şikago', 'Chicago'),
  'America/Mexico_City': L('Meksiko', 'Mexico City'),
  'America/New_York': 'New York',
  'America/Toronto': 'Toronto',
  'America/Sao_Paulo': 'São Paulo',
  'America/Argentina/Buenos_Aires': 'Buenos Aires',
  'UTC': 'UTC',
  'Europe/London': L('Londra', 'London'),
  'Africa/Lagos': 'Lagos',
  'Europe/Paris': 'Paris',
  'Europe/Berlin': 'Berlin',
  'Europe/Amsterdam': 'Amsterdam',
  'Europe/Rome': L('Roma', 'Rome'),
  'Europe/Madrid': 'Madrid',
  'Europe/Warsaw': L('Varşova', 'Warsaw'),
  'Europe/Athens': L('Atina', 'Athens'),
  'Africa/Cairo': L('Kahire', 'Cairo'),
  'Africa/Johannesburg': 'Johannesburg',
  'Europe/Kiev': L('Kiev', 'Kyiv'),
  'Europe/Istanbul': L('Türkiye', 'Turkey'),
  'Europe/Moscow': L('Moskova', 'Moscow'),
  'Asia/Tehran': L('Tahran', 'Tehran'),
  'Asia/Dubai': 'Dubai',
  'Asia/Baku': L('Bakü', 'Baku'),
  'Asia/Karachi': L('Karaçi', 'Karachi'),
  'Asia/Kolkata': L('Hindistan', 'India'),
  'Asia/Bangkok': 'Bangkok',
  'Asia/Singapore': L('Singapur', 'Singapore'),
  'Asia/Shanghai': L('Pekin', 'Beijing'),
  'Asia/Hong_Kong': 'Hong Kong',
  'Asia/Seoul': L('Seul', 'Seoul'),
  'Asia/Tokyo': 'Tokyo',
  'Australia/Sydney': L('Sidney', 'Sydney'),
  'Pacific/Auckland': 'Auckland',
};
// Card settings: each card has its own dialog (right-click empty space on the card, or Settings → Cards).
// ayar: [key (S.ayar), name, type, options, default]; gizle: [id, name, selector] — a turned-off part is hidden (S.ayar.kartGizle[card]).
// Those without a selector (note list, large cover) are turned off by ekSig not adding the class.
export const KART_AD: Record<string, string> = {
  saat: L('Saat', 'Clock'),
  takvim: L('Takvim', 'Calendar'),
  uygulamalar: L('Uygulamalar', 'Apps'),
  gorevler: L('Görevler', 'Tasks'),
  notlar: L('Notlar', 'Notes'),
  haber: L('Haberler', 'News'),
  hava: L('Hava durumu', 'Weather'),
  spotify: 'Spotify',
  odak: L('Odak', 'Focus'),
  kur: L('Döviz ve altın', 'Currency and gold'),
  sistem: L('Sistem', 'System'),
  ekran: L('Ekran süresi', 'Screen time'),
  pano: L('Pano geçmişi', 'Clipboard history'),
  mail: 'Mail',
};
export const BOYUT = { kucuk: L('Küçük', 'Small'), '': L('Orta', 'Medium'), buyuk: L('Büyük', 'Large') };
export const HKAT: Record<string, string> =
  DIL === 'tr'
    ? { sondakika: 'Son dakika', gundem: 'Gündem', bilim: 'Bilim', finans: 'Finans', spor: 'Spor', yasam: 'Yaşam' }
    : DIL === 'es'
      ? {
          es_top: 'Portada',
          es_world: 'Internacional',
          es_business: 'Economía',
          es_tech: 'Tecnología',
          es_science: 'Ciencia',
          es_sport: 'Deportes',
        } // El País RSS
      : DIL === 'pl'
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
// Public holidays: Google's holiday calendar of a country (S.ayar.tatil: a key below or 'yok'; missing: by the system's region)
export const TATIL_YER: Record<string, string> = {
  turkish: L('Türkiye', 'Turkey'),
  usa: L('ABD', 'United States'),
  uk: L('Birleşik Krallık', 'United Kingdom'),
  canadian: L('Kanada', 'Canada'),
  australian: L('Avustralya', 'Australia'),
  irish: L('İrlanda', 'Ireland'),
  new_zealand: L('Yeni Zelanda', 'New Zealand'),
  indian: L('Hindistan', 'India'),
  german: L('Almanya', 'Germany'),
  french: L('Fransa', 'France'),
  spain: L('İspanya', 'Spain'),
  italian: L('İtalya', 'Italy'),
  dutch: L('Hollanda', 'Netherlands'),
  polish: L('Polonya', 'Poland'),
  swedish: L('İsveç', 'Sweden'),
  japanese: L('Japonya', 'Japan'),
  brazilian: L('Brezilya', 'Brazil'),
};
export const OTO_TATIL =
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
  }[BOLGE] || (DIL === 'tr' ? 'turkish' : 'usa');
export const tatilId = () => {
  const v = TATIL_YER[A('tatil') as string] ? (A('tatil') as string) : A('tatil') === 'yok' ? 'yok' : OTO_TATIL;
  return v === 'yok'
    ? 'yok'
    : (({ turkish: 'tr', polish: 'pl', spain: 'es' } as Record<string, string>)[v] === DIL ? DIL + '.' : 'en.') +
        v +
        '#holiday@group.v.calendar.google.com';
};
// Currency card defaults come from the Windows country, not the language. shortcut: countries not listed here default to USD; the user can type any code.
export const EURO = 'AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK'.split(' ');
export const TABAN0 = EURO.includes(BOLGE)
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
    }[BOLGE] || 'USD';
export const ONS0 = ['US', 'GB', 'CA', 'AU'].includes(BOLGE) ? 'ons' : 'gram';
export const kurTaban = () => {
  const b = String(A('kurTaban') ?? '')
    .trim()
    .toUpperCase();
  return /^[A-Z]{3}$/.test(b) ? b : TABAN0;
};
export const kurVarsListe = (b: string) =>
  b === 'TRY' ? ['USD', 'EUR'] : ['USD', 'EUR', 'GBP'].filter((c) => c !== b).slice(0, 2);
export type CardSetting = [key: string, label: string, kind: string, options?: any, def?: any]; // why: options are a value map, a number range or unused, by kind
export const KART_AYAR: Record<string, { ayar: CardSetting[]; gizle: [string, string, (string | null)?][] }> = {
  saat: {
    ayar: [
      ['saatModel', L('Saat modeli', 'Clock style'), 'sec', SAAT_MOD, 'sade'],
      [
        'saatBicim',
        L('Saat biçimi', 'Time format'),
        'seg',
        { '': L('Otomatik', 'Auto'), h24: L('24 saat', '24 h'), h12: L('12 saat', '12 h') },
        '',
      ],
      ['saniye', L('Saniye kolu', 'Second hand'), 'sw', 0, true],
      ['saat2', L('İkinci saat', 'Second clock'), 'sec', SAAT2, ''],
    ],
    gizle: [
      ['alt', L('Geri sayım ve güneş saatleri', 'Countdown and sun times'), '.saatalt'],
      [
        'ek',
        L('Gün ışığı ve uzun tarih (kart büyükken)', 'Daylight and long date (when the card is large)'),
        '#saatEk',
      ],
    ],
  },
  takvim: {
    ayar: [
      [
        'haftaBasi',
        L('Hafta başı', 'Week starts on'),
        'seg',
        { '': L('Otomatik', 'Auto'), pzt: L('Pazartesi', 'Monday'), paz: L('Pazar', 'Sunday') },
        '',
      ],
      [
        'tatil',
        L('Resmî tatiller', 'Public holidays'),
        'sec',
        { '': L('Otomatik', 'Auto'), yok: L('Gösterme', 'Off'), ...TATIL_YER },
        '',
      ],
      [
        'gorunum',
        L('Açılış görünümü', 'Opening view'),
        'seg',
        { ay: L('Ay', 'Month'), hafta: L('Hafta', 'Week') },
        'ay',
      ],
      ['etk', L('Etkinlikten önce bildir', 'Notify before events'), 'sw', 0, true],
      ['etkDk', L('Kaç dakika önce', 'How many minutes before'), 'seg', { 5: '5', 10: '10', 15: '15', 30: '30' }, '10'],
    ],
    gizle: [
      ['yedi', L('Önümüzdeki 7 gün', 'Next 7 days'), '#takvimEk'],
      ['ad', L('Hücrede etkinlik adı (geniş kartta)', 'Event names in cells (wide card)'), '.grid em'],
      ['hf', L('Hafta numaraları (geniş kartta)', 'Week numbers (wide card)'), '.grid button[data-hf]::after'],
    ],
  },
  uygulamalar: {
    ayar: [['uygBoyut', L('Simge boyutu', 'Icon size'), 'seg', BOYUT, '']],
    gizle: [
      ['ara', L('Arama kutusu (kart büyükken)', 'Search box (when the card is large)'), '#uygAra'],
      ['son', L('Son açılanlar', 'Recently opened'), '.uygBol>div:first-child'],
      ['cok', L('En çok açılanlar', 'Most opened'), '.uygBol>div:nth-child(2)'],
    ],
  },
  gorevler: {
    ayar: [['bitenGizle', L('Tamamlanan görevleri gizle', 'Hide completed tasks'), 'sw', 0, false]],
    gizle: [
      [
        'ek',
        L(
          'İlerleme halkası ve 7 gün grafiği (kart büyükken)',
          'Progress ring and 7-day chart (when the card is large)',
        ),
        '#gorevEk',
      ],
    ],
  },
  notlar: {
    ayar: [['notYazi', L('Yazı boyutu', 'Font size'), 'seg', BOYUT, '']],
    gizle: [
      ['liste', L('Geniş kartta not listesi', 'Note list on wide card'), null],
      ['ek', L('Kelime ve karakter sayısı', 'Word and character count'), '#notEk'],
    ],
  },
  hava: {
    ayar: [
      ['sehir', L('Ana şehir', 'Main city'), 'metin', 0, ''],
      ['birim', L('Birimler', 'Units'), 'seg', { '': L('Otomatik', 'Auto'), c: '°C · km/h', f: '°F · mph' }, ''],
      [
        'sehirler',
        L('Diğer şehirler (virgülle, en fazla 4)', 'Other cities (comma separated, up to 4)'),
        'metin',
        0,
        '',
      ],
      [
        'havaGun',
        L('Varsayılan tahmin', 'Default forecast'),
        'seg',
        { '': L('Saatlik', 'Hourly'), gun: L('3 gün', '3 days') },
        '',
      ],
      ['havaUyari', L('Sabah hava uyarısı', 'Morning weather alert'), 'sw', 0, true],
      ['havaAksam', L('Akşam yarının havası', "Tomorrow's weather in the evening"), 'sw', 0, true],
    ], // no numeric keys: they would move to the front of the object
    gizle: [
      [
        'det',
        L('Nem, basınç, UV, rüzgâr (kart büyükken)', 'Humidity, pressure, UV, wind (when the card is large)'),
        '.hvDet',
      ],
      ['egri', L('24 saatlik eğri (kart büyükken)', '24-hour curve (when the card is large)'), '.hvEgri'],
      ['yedi', L('7 günlük tahmin (kart büyükken)', '7-day forecast (when the card is large)'), '.hv7'],
      ['diger', L('Diğer şehirler (kart büyükken)', 'Other cities (when the card is large)'), '.hvDiger'],
    ],
  },
  haber: {
    ayar: [
      ['haberKat', L('Kategori', 'Category'), 'seg', HKAT, 'gundem'],
      ['haberKelime', L('Gizlenecek kelimeler (virgülle ayır)', 'Words to hide (comma separated)'), 'metin', 0, ''],
    ],
    gizle: [
      ['kat', L('Kategori düğmeleri', 'Category buttons'), '#hKat'],
      ['logo', L('Kaynak logoları', 'Source logos'), '.hbLogo'],
      ['gorsel', L('Haber görselleri (geniş kartta)', 'News images (wide card)'), '.hbGorsel'],
      ...Object.entries(HKAT).map(([v, ad]): [string, string, string] => [
        'k' + v,
        Lf('{0} sekmesi', '{0} tab', ad),
        `#hKat [data-v=${v}]`,
      ]),
    ],
  },
  spotify: {
    ayar: [],
    gizle: [
      ['ses', L('Ses kaydırıcısı', 'Volume slider'), '#ses'],
      ['kapak', L('Büyük kapak (kart uzunken)', 'Large cover (when the card is tall)'), null],
      ['sira', L('Sıradaki şarkılar (kart büyükken)', 'Up next (when the card is large)'), '#spEk'],
    ],
  },
  kur: {
    ayar: [
      [
        'kurTaban',
        L('Ana para birimi (ISO kodu, örn. TRY, EUR, PLN)', 'Home currency (ISO code, e.g. USD, EUR, PLN)'),
        'metin',
        0,
        TABAN0,
      ],
      [
        'kurListe',
        L(
          'Gösterilecek dövizler (ISO kodları, virgülle; en fazla 10)',
          'Currencies to show (ISO codes, comma separated; up to 10)',
        ),
        'metin',
        0,
        kurVarsListe(TABAN0).join(', '),
      ],
      [
        'kurTur',
        L('Kur türü (yalnız TRY, TCMB)', 'Rate type (TRY only, TCMB)'),
        'seg',
        { '': L('Satış', 'Selling'), al: L('Alış', 'Buying'), ef: L('Efektif satış', 'Banknote') },
        '',
      ],
      [
        'altinBirim',
        L('Altın ve gümüş birimi', 'Gold and silver unit'),
        'seg',
        { gram: 'Gram', ons: L('Ons', 'Ounce') },
        ONS0,
      ],
      ['gumus', L('Gümüş satırı', 'Silver row'), 'sw', 0, false],
      ['kurDegisim', L('Önceki güne göre değişim', 'Change since the previous day'), 'sw', 0, true],
    ],
    gizle: [
      ['altin', L('Altın ve gümüş satırları', 'Gold and silver rows'), '.kurAltin'],
      ['kaynak', L('Kaynak ve güncelleme satırı', 'Source and update line'), '#kurAlt'],
    ],
  },
  sistem: { ayar: [], gizle: [] },
  ekran: { ayar: [], gizle: [['hafta', L('Son 7 gün grafiği', 'Last 7 days chart'), '.ekHaftaK']] },
  pano: { ayar: [], gizle: [] },
  mail: {
    ayar: [
      ['mailSayi', L('Hesap başına mail sayısı (5–50)', 'Emails per account (5–50)'), 'sayi', [5, 50], 15],
      ['mailBildir', L('Yeni mail gelince bildir', 'Notify about new email'), 'sw', 0, true],
    ],
    gizle: [],
  },
  odak: {
    ayar: [
      ['calisma', L('Çalışma süresi (dk)', 'Work time (min)'), 'sayi', [1, 180], 25],
      ['mola', L('Mola süresi (dk)', 'Break time (min)'), 'sayi', [1, 180], 5],
      ['uzunMola', L('Uzun mola (dk, 0: kapalı)', 'Long break (min, 0: off)'), 'sayi', [0, 60], 15],
      ['uzunAralik', L('Uzun mola kaç turda bir', 'Long break every … rounds'), 'sayi', [2, 10], 4],
      ['hedef', L('Günlük hedef (tur)', 'Daily goal (rounds)'), 'sayi', [1, 20], 4],
      ['calismaAd', L('Çalışma adı (boşsa “Çalışma”)', 'Work label (empty: “Work”)'), 'metin', 0, ''],
      ['molaAd', L('Mola adı (boşsa “Mola”)', 'Break label (empty: “Break”)'), 'metin', 0, ''],
      [
        'odakOto',
        L('Tur bitince sonrakini kendiliğinden başlat', 'Start the next round automatically'),
        'sw',
        0,
        false,
      ],
      [
        'rahatsiz',
        L(
          'Çalışırken bildirimleri biriktir, tur bitince tek bildirimle göster',
          'Hold notifications while working, show them in one notification when the round ends',
        ),
        'sw',
        0,
        true,
      ],
    ],
    gizle: [
      ['ne', L('Üzerinde çalışılan iş', 'What you are working on'), '#odakNe'],
      ['hafta', L('Bu hafta neye çalıştın (kart büyükken)', 'This week by task (when the card is large)'), '.odNe'],
      ['sayac', L('Serbest sayaç', 'Free timer'), '#serbest'],
      ['spark', L('Başlıkta 7 günlük mini grafik', '7-day mini chart in the title'), '#odakIst .spark'],
      [
        'ek',
        L('Bugün, seri, hedef ve grafik (kart büyükken)', 'Today, streak, goal and chart (when the card is large)'),
        '#odakEk',
      ],
    ],
  },
};
