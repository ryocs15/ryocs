// The saved format (data.json, backups, OneDrive copy) keeps its own names. The page uses English ones, and this file is the only
// place that knows both: fromStored() after GET /api/state, toStored() before POST /api/state.

// A shape says what the saved data looks like. Whatever it does not describe passes through unchanged, so text the user typed is never translated.
type Names = { load: Map<string, string>; save: Map<string, string> };
export type Shape =
  | (Names & { kind: 'object'; of: Map<string, Shape> })
  | (Names & { kind: 'values' })
  | { kind: 'list'; of: Shape }
  | { kind: 'record'; of: Shape };

const names = (pairs: [string, string][]): Names => {
  const load = new Map(pairs),
    save = new Map(pairs.map(([s, en]) => [en, s]));
  if (save.size !== load.size) throw new Error('two stored names share one English name');
  // "~" marks unknown words, and JavaScript moves number-like keys to the front of an object
  if ([...save.keys()].some((en) => /^(~|\d+$)/.test(en))) throw new Error('not usable as an English name');
  return { load, save };
};
// { stored name: [English name, shape of its value] }
export const objectOf = (fields: Record<string, [string, Shape?]>): Shape => ({
  kind: 'object',
  ...names(Object.entries(fields).map(([s, [en]]) => [s, en])),
  of: new Map(Object.entries(fields).flatMap(([s, [, shape]]) => (shape ? [[s, shape] as const] : []))),
});
// { stored value: English value }
export const valuesOf = (values: Record<string, string>): Shape => ({
  kind: 'values',
  ...names(Object.entries(values)),
});
export const listOf = (of: Shape): Shape => ({ kind: 'list', of });
// an object whose keys are data (dates, card names, addresses): only its values are translated
export const recordOf = (of: Shape): Shape => ({ kind: 'record', of });

// An unknown stored word that equals an English name gets a "~" while the page holds it, so it is not read as the known one; saving removes it.
function word(n: Names, w: string, save: boolean): string {
  const known = (save ? n.save : n.load).get(w);
  if (known !== undefined) return known;
  if (!n.save.has(w.replace(/^~+/, ''))) return w;
  return save ? w.replace('~', '') : '~' + w;
}
// Returns a copy of every part the shape describes; v itself is not changed.
export function translate(shape: Shape, v: unknown, save = false): unknown {
  if (shape.kind === 'values') return typeof v === 'string' ? word(shape, v, save) : v;
  if (shape.kind === 'list') return Array.isArray(v) ? v.map((x) => translate(shape.of, x, save)) : v;
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  // Object.fromEntries defines the keys, so a saved "__proto__" stays plain data
  return Object.fromEntries(
    Object.entries(v).flatMap(([k, x]) => {
      if (shape.kind === 'record') return [[k, translate(shape.of, x, save)]];
      // a stored name the page still holds next to its English one: the English one is saved
      const en = save && !shape.save.has(k) && shape.load.get(k);
      if (en && Object.hasOwn(v, en)) return [];
      const to = word(shape, k, save),
        of = shape.of.get(save ? to : k);
      return [[to, of ? translate(of, x, save) : x]];
    }),
  );
}

// values: { stored word: the page's word }; any other text stays as it is
export const VALUES = {
  repeat: { gun: 'day', isgunu: 'workday', hafta: 'week', ay: 'month' },
  calendarView: { ay: 'month', hafta: 'week' },
  weekStart: { pzt: 'monday', paz: 'sunday' },
  holidays: { yok: 'off' },
  size: { kucuk: 'small', buyuk: 'large' },
  cardHeight: { icerik: 'content' },
  rateType: { al: 'buying', ef: 'banknote' },
  goldUnit: { gram: 'gram', ons: 'ounce' },
  shortcut: { yok: 'off' },
  background: {
    yok: 'none',
    isik: 'light',
    kabarcik: 'bubbles',
    serit: 'ribbon',
    aurora: 'aurora',
    geometri: 'geometry',
    dalga: 'waves',
    yildiz: 'stars',
    bokeh: 'bokeh',
    lav: 'lava',
    kar: 'snow',
    ates: 'fireflies',
    rastgele: 'random',
    picture: 'picture',
  },
  clockStyle: {
    sade: 'plain',
    cizgi: 'ticks',
    nokta: 'dots',
    rakam: 'numbers',
    klasik: 'classic',
    dort: 'fourNumbers',
    romen: 'roman',
    romenDort: 'romanFour',
    minimal: 'minimal',
    dijital: 'digital',
    krom: 'chrome',
    gece: 'night',
    ahsap: 'wood',
    cicek: 'flower',
    istasyon: 'station',
    cam: 'glass',
    gumus: 'silver',
  },
  theme: {
    dark: 'dark',
    kum: 'sand',
    buz: 'ice',
    adacayi: 'sage',
    lavanta: 'lavender',
    gul: 'rose',
    nane: 'mint',
    seftali: 'peach',
    kontrast: 'contrast',
    gece: 'midnight',
    orman: 'forest',
    kahve: 'coffee',
    grafit: 'graphite',
    okyanus: 'ocean',
    erik: 'plum',
    auto: 'auto',
    gunes: 'sun',
  },
};
// one such word kept outside data.json
export const fromWord = (table: Record<string, string>, w: string) => table[w] ?? w,
  toWord = (table: Record<string, string>, w: string) => Object.keys(table).find((k) => table[k] === w) ?? w;
const SUBTASK = objectOf({ t: ['text'], d: ['done'] });
const TODO = objectOf({
  t: ['text'],
  d: ['done'],
  p: ['priority'],
  tek: ['repeat', valuesOf(VALUES.repeat)],
  ayGun: ['monthDay'],
  n: ['reminded'],
  alt: ['subtasks', listOf(SUBTASK)],
  plan: ['plan'],
});
const EVENT_STYLE = objectOf({ c: ['color'], i: ['icon'], ad: ['name'] });
const RATE_ALARM = objectOf({ y: ['when'], b: ['base'], u: ['unit', valuesOf(VALUES.goldUnit)] });
// the settings a layout backup keeps
const LAYOUT: Record<string, [string, Shape?]> = {
  yerlesim: ['layout', objectOf({ sol: ['left'], orta: ['middle'], sag: ['right'] })],
  kartBoy: ['cardWeights'],
  sutunEn: ['columnWidths', objectOf({ sol: ['left'], sag: ['right'] })],
  yanOran: ['sideRatios'],
  kartMin: ['cardMinHeights'],
  kartKapali: ['closedCards'],
  kartGizle: ['hiddenParts'],
};
// a saved look, also in a look file; names not listed here are the same in both
export const LOOK: Shape = objectOf({
  theme: ['theme', valuesOf(VALUES.theme)],
  dayTheme: ['dayTheme', valuesOf(VALUES.theme)],
  nightTheme: ['nightTheme', valuesOf(VALUES.theme)],
  background: ['background', valuesOf(VALUES.background)],
  clockStyle: ['clockStyle', valuesOf(VALUES.clockStyle)],
});
const SETTINGS: Shape = objectOf({
  ...LAYOUT,
  ad: ['name'],
  foto: ['photo'],
  pin: ['pin', objectOf({ tuz: ['salt'], oz: ['hash'] })],
  dil: ['language'],
  tur: ['tipsShown'],
  planTip: ['planTip'],
  otherPlayers: ['otherPlayers'],
  planStart: ['planStart'],
  planEnd: ['planEnd'],
  saatBicim: ['timeFormat'],
  saat2: ['secondClock'],
  saatModel: ['clockStyle', valuesOf(VALUES.clockStyle)],
  saniye: ['secondHand'],
  temaGunduz: ['dayTheme', valuesOf(VALUES.theme)],
  temaGece: ['nightTheme', valuesOf(VALUES.theme)],
  vurgu: ['accent'],
  ownThemes: ['ownThemes'],
  arka: ['background', valuesOf(VALUES.background)],
  cam: ['glass'],
  style: ['style'],
  textSize: ['textSize'],
  corners: ['corners'],
  spacing: ['spacing'],
  cardColors: ['cardColors'],
  looks: ['looks', listOf(LOOK)],
  anim: ['animations'],
  gorunum: ['calendarView', valuesOf(VALUES.calendarView)],
  kartBilinen: ['knownCards'],
  kartYuk: ['cardHeight', valuesOf(VALUES.cardHeight)],
  yerYedek: ['layoutBackups', listOf(objectOf({ ad: ['name'], v: ['v', objectOf(LAYOUT)] }))],
  uygBoyut: ['appSize', valuesOf(VALUES.size)],
  sehirler: ['cities', listOf(objectOf({ ad: ['name'], bolge: ['region'] }))],
  yerUlke: ['placeCountry'],
  birim: ['units'],
  havaGun: ['threeDayWeather'],
  haftaBasi: ['weekStart', valuesOf(VALUES.weekStart)],
  tatil: ['holidays', valuesOf(VALUES.holidays)],
  gizliTakvim: ['hiddenCalendars'],
  etk: ['eventNotices'],
  etkDk: ['eventNoticeMinutes'],
  havaUyari: ['weatherAlert'],
  havaAksam: ['eveningWeather'],
  ozet: ['morningSummary'],
  haftaOzet: ['weekSummary'],
  rahatsiz: ['doNotDisturb'],
  stil: ['eventStyles', objectOf({ tur: ['byKind', recordOf(EVENT_STYLE)], ev: ['byEvent', recordOf(EVENT_STYLE)] })],
  mailHesap: ['mailAccount'],
  mailRenk: ['mailColors'],
  mailBildir: ['mailNotices'],
  mailSayi: ['mailCount'],
  ekranGizli: ['hiddenPrograms'],
  ekranToplam: ['screenTimeLimit'],
  ekranSinir: ['programLimits'],
  ekranAd: ['programNames'],
  kurAlarm: ['rateAlarms', recordOf(RATE_ALARM)],
  kurCevir: ['converterOpen'],
  kurListe: ['currencies'],
  kurTaban: ['homeCurrency'],
  kurTur: ['rateType', valuesOf(VALUES.rateType)],
  kurDegisim: ['rateChange'],
  altinBirim: ['goldUnit', valuesOf(VALUES.goldUnit)],
  gumus: ['silverRow'],
  haberGizli: ['hiddenSources'],
  haberKat: ['newsCategory'],
  haberKelime: ['hiddenWords'],
  bitenGizle: ['hideDone'],
  odakNe: ['focusTask'],
  calisma: ['workMinutes'],
  mola: ['breakMinutes'],
  calismaAd: ['workLabel'],
  molaAd: ['breakLabel'],
  odakOto: ['focusAuto'],
  uzunMola: ['longBreak'],
  uzunAralik: ['longBreakEvery'],
  hedef: ['dailyGoal'],
  notYazi: ['noteSize', valuesOf(VALUES.size)],
  gelistirici: ['developer'],
  kisayol: ['shortcut', valuesOf(VALUES.shortcut)],
  tepsiBilgi: ['trayNoticeShown'],
});
// data.json: { stored name: [name the page uses, shape of its value] }
const SHAPE: Shape = objectOf({
  surum: ['version'],
  todos: ['todos', listOf(TODO)],
  links: ['links', listOf(objectOf({ a: ['name'], u: ['url'] }))],
  notlar: ['noteList', listOf(objectOf({ ad: ['name'], metin: ['text'] }))],
  aktifNot: ['activeNote'],
  uygulamalar: [
    'apps',
    listOf(objectOf({ ad: ['name'], yol: ['path'], simge: ['icon'], n: ['opens'], son: ['lastOpened'] })),
  ],
  aliskanlik: ['habits', listOf(objectOf({ ad: ['name'], g: ['days'] }))],
  haberKayit: ['savedNews', listOf(objectOf({ l: ['link'], b: ['title'], k: ['source'] }))],
  ayar: ['settings', SETTINGS],
  odak: ['focusDays'],
  biten: ['doneDays'],
  odakLog: ['focusLog', listOf(objectOf({ g: ['day'], dk: ['minutes'], ne: ['task'] }))],
  alarmlar: ['alarms', listOf(objectOf({ s: ['time'], ad: ['name'], tekrar: ['daily'], acik: ['on'] }))],
  sayimlar: ['countdowns', listOf(objectOf({ ad: ['name'], t: ['date'] }))],
  tema: ['theme', valuesOf(VALUES.theme)],
  ozet: ['summaryDay'],
  haftaOzet: ['weekSummaryDay'],
  havaUyari: ['weatherAlertDay'],
  havaAksam: ['eveningWeatherDay'],
});
export const fromStored = (v: unknown): unknown => translate(SHAPE, v);
export const toStored = (v: unknown): unknown => translate(SHAPE, v, true);

// onbellek.json (fast start) holds answers of the server as 1.2.5 and older name their fields; those versions may read it again.
const EVENTS: Shape = objectOf({
  takvimler: ['calendars', listOf(objectOf({ ad: ['name'], renk: ['color'], yaz: ['writable'] }))],
  eksik_izin: ['missing_permission'],
  hatalar: ['errors', listOf(objectOf({ ad: ['name'], hata: ['error'] }))],
});
const reply = (data?: Shape): Shape => objectOf({ durum: ['status'], veri: ['data', data] });
const WEATHER: Shape = objectOf({
  sehir: ['city'],
  bolge: ['region'],
  birim: ['unit'],
  dun: ['yesterday'],
  kalite: ['air_quality'],
});
const CACHE: Shape = objectOf({
  ileri: ['upcoming'],
  bekleyen: ['heldNotices'],
  ad: ['name'],
  tCache: ['calendarReplies', listOf(listOf(reply(EVENTS)))],
  sp: ['track', reply()],
  hava: ['weather', objectOf({ v: ['v', WEATHER] })],
});
export const cacheFromStored = (v: unknown): any => translate(CACHE, v); // why any: each entry is checked by its reader
export const cacheToStored = (v: unknown): unknown => translate(CACHE, v, true);

// An imported file is in the saved format and goes to the server as it is.
export const looksLikeSave = (v: any): boolean =>
  // why: any file the user picks
  !!v &&
  typeof v === 'object' &&
  !Array.isArray(v) &&
  (Array.isArray(v.todos) || Array.isArray(v.notlar) || typeof v.notes === 'string');
