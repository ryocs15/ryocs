// Shared types: the shape of data.json (State / Settings), the elements of src/ui/index.html, and the window members the
// page publishes or the host (Rust) sets. Every field of data.json that an older save may lack is optional: normal() fills in only some.

// A Date the code also uses in arithmetic (`a-b`, `n<gd-60e3`): JavaScript converts it to milliseconds, TypeScript wants this intersection to allow both
export type DateN = Date & number;

export interface Subtask {
  text: string;
  done: boolean;
}
// when a task is planned on the My day card; the task's own reminder time stays in Todo.due
export interface TaskPlan {
  start: string; // local time, 'YYYY-MM-DDTHH:MM'
  minutes: number;
  done?: boolean; // a repeating task finished in this plan (the task itself has moved on to its next time)
}
export interface Todo {
  text: string;
  done: boolean;
  due?: string;
  priority?: number; // priority: 1 important, 2 urgent, missing: normal
  repeat?: string; // 'day' | 'workday' | 'week' | 'month' | 'g:1,3,5' (weekdays)
  monthDay?: number; // a monthly task's own day of the month
  snoozedFrom?: string; // a repeating task's regular time while it is snoozed: the next time is counted from it
  reminded?: boolean; // reminder already sent
  subtasks?: Subtask[];
  plan?: TaskPlan;
}
export interface Note {
  name: string;
  text: string;
  t?: number;
}
export interface Link {
  name: string;
  url: string;
}
export interface AppEntry {
  name: string;
  path: string;
  icon?: string;
  opens?: number;
  lastOpened?: number;
}
export interface Habit {
  name: string;
  days?: Record<string, number>;
}
export interface Alarm {
  time: string;
  name: string;
  daily?: boolean;
  on?: boolean;
}
export interface Countdown {
  name: string;
  date: string;
}
export interface FocusLog {
  day: string;
  minutes: number;
  task?: string;
}
export interface SavedNews {
  link: string;
  title: string;
  source?: string;
  t?: number;
}

export interface Place {
  name: string;
  region?: string;
  lat?: number;
  lon?: number;
}
export interface GeoItem {
  name: string;
  id?: string | number;
  code?: string;
} // an entry of the country / province / district lists
export interface LayoutBackup {
  name: string;
  t: number;
  v: Record<string, unknown>;
}
export interface EventStyle {
  color?: string;
  icon?: string;
  name?: string;
}
export interface CurrencyAlarm {
  when: '>' | '<';
  v: number;
  base: string;
  unit?: string;
}

export interface OwnTheme {
  id: string;
  name: string;
  color: string;
  dark: boolean;
  tint: number;
  brightness: number;
}

// a missing value keeps what is in use; 'none' and 'normal' are the defaults, written out
export interface Look {
  name: string;
  style?: StyleId;
  theme?: string; // '' is Light; 'auto' and 'sun' too
  dayTheme?: string;
  nightTheme?: string;
  accent?: string; // '#rrggbb' or 'none'
  background?: string;
  clockStyle?: string;
  corners?: 'sharp' | 'normal' | 'round';
  spacing?: 'tight' | 'normal' | 'airy';
  cardColors?: Record<string, string>;
}

export type StyleId = 'soft' | 'flat' | 'line' | 'glass' | 'paper' | 'terminal' | 'comic';

export interface Settings {
  name?: string;
  photo?: string;
  pin?: { salt: string; hash: string };
  language?: string;
  tipsShown?: number;
  planTip?: boolean;
  otherPlayers?: boolean;
  planStart?: number;
  planEnd?: number;
  timeFormat?: 'h24' | 'h12';
  secondClock?: string;
  clockStyle?: string;
  secondHand?: boolean;
  dayTheme?: string;
  nightTheme?: string;
  ownThemes?: OwnTheme[];
  accent?: string;
  background?: string;
  glass?: boolean;
  style?: StyleId;
  textSize?: 'small' | 'large';
  corners?: 'sharp' | 'round';
  spacing?: 'tight' | 'airy';
  cardColors?: Record<string, string>;
  looks?: Look[];
  animations?: boolean;
  calendarView?: string;
  closedCards?: string[];
  knownCards?: string[];
  hiddenParts?: Record<string, string[]>;
  cardHeight?: string;
  cardWeights?: Record<string, number>;
  cardMinHeights?: Record<string, number>;
  columnWidths?: { left?: number; right?: number };
  sideRatios?: Record<string, number>;
  layout?: { left?: string[]; middle?: string[]; right?: string[] };
  layoutBackups?: LayoutBackup[];
  appSize?: string;
  cities?: (Place | string)[];
  placeCountry?: string;
  units?: string;
  threeDayWeather?: boolean;
  weekStart?: string;
  holidays?: string;
  hiddenCalendars?: string[];
  eventNotices?: boolean;
  eventNoticeMinutes?: string;
  weatherAlert?: boolean;
  eveningWeather?: boolean;
  morningSummary?: boolean;
  weekSummary?: boolean;
  doNotDisturb?: boolean;
  eventStyles?: { byKind?: Record<string, EventStyle>; byEvent?: Record<string, EventStyle> };
  mailAccount?: string;
  mailColors?: Record<string, string>;
  mailNotices?: boolean;
  mailCount?: number;
  hiddenPrograms?: string[];
  screenTimeLimit?: number;
  programLimits?: Record<string, number>;
  programNames?: Record<string, string>;
  rateAlarms?: Record<string, CurrencyAlarm>;
  converterOpen?: boolean;
  currencies?: string;
  homeCurrency?: string;
  rateType?: string;
  rateChange?: boolean;
  goldUnit?: string;
  silverRow?: boolean;
  hiddenSources?: string[];
  newsCategory?: string;
  hiddenWords?: string;
  hideDone?: boolean;
  focusTask?: string;
  workMinutes?: number;
  breakMinutes?: number;
  workLabel?: string;
  breakLabel?: string;
  focusAuto?: boolean;
  longBreak?: number;
  longBreakEvery?: number;
  dailyGoal?: number;
  noteSize?: string;
  developer?: boolean;
  shortcut?: string;
  trayNoticeShown?: boolean;
}

export interface State {
  version: number;
  todos: Todo[];
  noteList: Note[];
  activeNote: number;
  links: Link[];
  apps: AppEntry[];
  habits: Habit[];
  savedNews: SavedNews[];
  settings: Settings;
  focusDays: Record<string, number>;
  doneDays: Record<string, number>;
  focusLog: FocusLog[];
  alarms?: Alarm[];
  countdowns?: Countdown[];
  theme?: string;
  summaryDay?: string;
  weekSummaryDay?: string;
  weatherAlertDay?: string;
  eveningWeatherDay?: string;
}

// Answer of the local server (src/main.rs): status is 'ok' or an error text; data is the payload and differs per endpoint (Replies below).
export interface Reply<T = any> {
  status: string;
  stale?: boolean; // a cached answer shown because the network failed
  data: T; // missing unless status is 'ok'. why any by default: a service's own payload (Spotify, news), or the saved state
}
// the payload of each address api() is called with; the compiler then sees a field name the server does not send
export interface Replies {
  '/api/apps/browse': string;
  '/api/apps/desktop': { name: string; path: string }[];
  '/api/apps/icons': Record<string, string>;
  '/api/backups/list': string[];
  '/api/backups/list?openable=1': string[];
  '/api/calendar': CalData;
  '/api/clipboard': { list?: { m: string; t?: number; s?: boolean }[]; version?: number };
  '/api/config': ConfigInfo;
  '/api/places': string[];
  '/api/screentime': { on?: boolean; today: string; days: Record<string, Record<string, number>> };
  '/api/sync': SyncInfo;
  '/api/system': SystemInfo;
  '/api/update': { newer: boolean; latest: string; version: string };
}
export interface SyncInfo {
  status: string;
  on?: boolean;
  folder?: string;
  password?: boolean;
}
export interface SystemInfo {
  cpu?: number;
  memory?: { total: number; free: number };
  disks?: { name?: string; free: number; total: number }[];
  disk?: { free: number; total: number };
  battery?: { percent: number; charging?: boolean; remaining: number };
  uptime: number;
}
export interface ConfigInfo {
  city: string;
  calendar_links?: { id: string; name: string; color: string; google: boolean }[];
  located?: boolean;
  google?: string;
  spotify?: string;
  microsoft?: string;
  google_permission?: boolean;
  google_id?: string;
  spotify_id?: string;
  microsoft_id?: string;
  pin_reset?: boolean;
  mail_accounts?: { type?: string; email: string; status: string; added?: number }[];
  version: string;
  shortcut?: string;
  shortcuts?: string[];
}
export interface CalData {
  items?: CalEvent[];
  calendars?: CalInfo[];
  missing_permission?: boolean;
  errors?: { name?: string; error?: string }[];
  // added by the page (calendarlinks.ts)
  connected?: boolean; // the Google account: events can be added
  google_status?: string;
  link_errors?: string[]; // names of the links that could not be fetched
}
// Open-Meteo forecast as src/main.rs forwards it (+ city/region/unit). The hourly/daily/air series are read by index; their keys depend on the query.
export interface Weather {
  city: string;
  region?: string;
  unit?: string;
  utc_offset_seconds?: number;
  yesterday?: number; // yesterday's temperature at this hour

  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    weather_code: number;
    is_day?: number;
    [k: string]: any;
  }; // why: series values are numbers or text by key
  hourly: {
    time: string[];
    weather_code: number[];
    temperature_2m: number[];
    precipitation_probability: number[];
    is_day?: number[];
    [k: string]: any[] | undefined;
  }; // why: as above
  daily: {
    time: string[];
    weather_code: number[];
    sunrise?: string[];
    sunset?: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max?: number[];
    wind_gusts_10m_max?: number[];
    [k: string]: any[] | undefined;
  }; // why: as above
  air_quality?: { european_aqi?: number; [k: string]: any }; // why: air-quality values by key
}
export interface WeatherCache {
  t: number;
  v: Weather;
}

// One field of the small form dialog askForm(): a text input, or a select when `options` is given
export interface Field {
  label: string;
  v?: string | number | null;
  type?: string;
  hint?: string;
  required?: boolean | number;
  options?: Record<string, string>;
}

// Google Calendar event as the server returns it (src/main.rs adds `_t`: the calendar it came from)
export interface CalTime {
  date?: string;
  dateTime?: string;
  timeZone?: string;
}
export interface CalEvent {
  id: string;
  _t: string;
  summary?: string;
  start: CalTime;
  end?: CalTime;
  description?: string;
  location?: string;
  htmlLink?: string;
  recurringEventId?: string;
  recurrence?: string[];
  eventType?: string;
  hangoutLink?: string;
  conferenceData?: { entryPoints?: { entryPointType: string; uri: string }[] };
  extendedProperties?: { private?: Record<string, string> };
}
export interface CalInfo {
  id: string;
  summary?: string;
  name?: string;
  color?: string;
  writable?: boolean;
  link?: boolean; // shown from a link
}

// Mail list from the server: thread only from Gmail, link only from Outlook. No catch-all key here: the compiler must see a field name that does not exist
export interface MailItem {
  id: string;
  account?: string;
  unread?: boolean;
  link?: string;
  thread?: string;
  subject?: string;
  from?: string;
  preview?: string;
  t?: number | null;
}
export interface MailAccount {
  email: string;
  unread: number;
  error?: string;
}
export interface MailData {
  list: MailItem[];
  unread: number;
  accounts?: MailAccount[];
}

export interface Theme {
  stored?: string;
  name: string;
  k?: number;
  r: string[];
  glass?: string;
  vars?: string;
} // a THEMES entry (boot.ts has the same shape for the inline script)

// Elements of src/ui/index.html by id (generated from the markup; `$('#id')` of one of these is never null).
export type MenuItem = [string, (() => unknown) | MenuEntry[], string?]; // [name, function | submenu items, class]
export type MenuEntry = MenuItem | string | null | 0; // a string is a header, null a separator, 0 is skipped
export interface MenuButton extends HTMLButtonElement {
  _o: MenuItem;
}
export interface MenuEl extends HTMLElement {
  items?: MenuEntry[];
  hoverTimer?: ReturnType<typeof setTimeout>;
  owner?: Element | null;
  lastClosed?: Element | null;
  closedAt: number;
}
export interface ExtraEl extends HTMLElement {
  _h?: string;
} // the last text written by setHtml()
export interface DialogEl extends HTMLDialogElement {
  onDone?: ((v: string) => void) | null;
  pollTimer?: ReturnType<typeof setInterval>;
}
export interface Ids {
  menu: MenuEl;
  toast: HTMLElement;
  ask: DialogEl;
  ask2: DialogEl;
  settings: DialogEl;
  lock: DialogEl;
  backdrop: HTMLElement;
  titlebar: HTMLElement;
  winMaximize: HTMLButtonElement;
  refresh: HTMLButtonElement;
  avatar: HTMLButtonElement;
  greeting: HTMLElement;
  daySummary: HTMLElement;
  nextEvent: HTMLButtonElement;
  links: HTMLElement;
  search: HTMLInputElement;
  settingsBtn: HTMLButtonElement;
  dialFace: SVGGElement;
  hh: SVGLineElement;
  mh: SVGLineElement;
  sh: SVGLineElement;
  digital: HTMLElement;
  dayName: HTMLElement;
  dateText: HTMLElement;
  clockTime: HTMLElement;
  clockTime2: HTMLElement;
  clockAlarm: HTMLElement;
  countdown: HTMLElement;
  sunTimes: HTMLElement;
  clockTimers: HTMLElement;
  clockExtra: ExtraEl;
  monthName: HTMLElement;
  calView: HTMLElement;
  todayBtn: HTMLButtonElement;
  prev: HTMLButtonElement;
  next: HTMLButtonElement;
  grid: HTMLElement;
  dayEvents: HTMLElement;
  appAdd: HTMLButtonElement;
  apps: HTMLElement;
  appSearch: HTMLInputElement;
  appRecent: HTMLElement;
  taskTabs: HTMLElement;
  taskFilter: HTMLButtonElement;
  taskCount: HTMLElement;
  taskMenu: HTMLButtonElement;
  todos: HTMLElement;
  taskExtra: HTMLElement;
  planDay: HTMLElement;
  b_link: HTMLButtonElement;
  setCalendarLinks: HTMLElement;
  planSum: HTMLElement;
  plan: HTMLElement;
  tform: HTMLFormElement;
  newTask: HTMLInputElement;
  taskDueBtn: HTMLButtonElement;
  taskDue: HTMLInputElement;
  noteTabs: HTMLElement;
  noteCount: HTMLElement;
  noteList: HTMLElement;
  note: HTMLTextAreaElement;
  noteExtra: HTMLElement;
  newsRefresh: HTMLButtonElement;
  newsTabs: HTMLElement;
  newsList: HTMLElement;
  newsFoot: HTMLElement;
  weather: HTMLElement;
  volume: HTMLInputElement;
  sp: HTMLElement;
  spExtra: HTMLElement;
  focusStats: HTMLElement;
  ringProgress: SVGCircleElement;
  focusTime: HTMLElement;
  focusMode: HTMLElement;
  focusStart: HTMLButtonElement;
  focusReset: HTMLButtonElement;
  focusWhat: HTMLButtonElement;
  freeTimer: HTMLElement;
  focusExtra: HTMLElement;
  rateConvertBtn: HTMLButtonElement;
  rates: HTMLElement;
  rateConvert: HTMLElement;
  ratesFoot: HTMLElement;
  system: HTMLElement;
  screenTime: HTMLElement;
  mailCount: HTMLElement;
  mailRefresh: HTMLButtonElement;
  mail: HTMLElement;
  mailFoot: HTMLElement;
  clipPause: HTMLButtonElement;
  clipClear: HTMLButtonElement;
  clips: HTMLElement;
  settingsTitle: HTMLElement;
  settingsSearch: HTMLInputElement;
  settingsHead: HTMLElement;
  setName: HTMLInputElement;
  setAvatar: HTMLElement;
  setPhotoPick: HTMLButtonElement;
  setPhotoRemove: HTMLButtonElement;
  setPhoto: HTMLInputElement;
  setThemeArea: HTMLElement;
  styleTitle: HTMLElement;
  setStyle: HTMLElement;
  setThemeBase: HTMLElement;
  setThemeOthers: HTMLElement;
  setThemeOwn: HTMLElement;
  themeEditor: HTMLFormElement;
  ownName: HTMLInputElement;
  ownColor: HTMLInputElement;
  ownStyleLabel: HTMLElement;
  ownStyle: HTMLElement;
  ownTint: HTMLInputElement;
  ownBrightness: HTMLInputElement;
  ownHint: HTMLElement;
  ownDelete: HTMLButtonElement;
  ownCancel: HTMLButtonElement;
  ownSave: HTMLButtonElement;
  setAuto: HTMLElement;
  setThemePair: HTMLElement;
  setDay: HTMLSelectElement;
  setNight: HTMLSelectElement;
  setCardHeight: HTMLElement;
  setLooks: HTMLElement;
  setMyLooks: HTMLElement;
  lookFile: HTMLInputElement;
  setAccent: HTMLElement;
  setTextSize: HTMLElement;
  setCorners: HTMLElement;
  setSpacing: HTMLElement;
  setBackground: HTMLSelectElement;
  setPictureRow: HTMLElement;
  setPicturePick: HTMLButtonElement;
  setPictureRemove: HTMLButtonElement;
  setPictureFile: HTMLInputElement;
  setAnim: HTMLButtonElement;
  setCards: HTMLElement;
  setLayoutReset: HTMLButtonElement;
  setLayoutPick: HTMLSelectElement;
  setLayoutSave: HTMLButtonElement;
  setLayoutLoad: HTMLButtonElement;
  setLayoutDelete: HTMLButtonElement;
  setAppSize: HTMLElement;
  setEventNotify: HTMLButtonElement;
  setWeatherAlert: HTMLButtonElement;
  setWeatherEvening: HTMLButtonElement;
  setSummary: HTMLButtonElement;
  setWeekSummary: HTMLButtonElement;
  setQuiet: HTMLButtonElement;
  setStyles: HTMLElement;
  setCalendarsTitle: HTMLElement;
  setCalendars: HTMLElement;
  setWork: HTMLInputElement;
  setBreak: HTMLInputElement;
  setGoal: HTMLInputElement;
  setLanguage: HTMLSelectElement;
  setCity: HTMLInputElement;
  setCityList: HTMLButtonElement;
  setClock2: HTMLSelectElement;
  setAutostart: HTMLButtonElement;
  setHotkeyNote: HTMLElement;
  setHotkey: HTMLSelectElement;
  setDeveloper: HTMLButtonElement;
  setDeveloperArea: HTMLElement;
  setFrames: HTMLButtonElement;
  setLayoutMeasure: HTMLButtonElement;
  setUpdateStatus: HTMLElement;
  setUpdateBtn: HTMLButtonElement;
  version: HTMLElement;
  h_google: HTMLElement;
  k_google: HTMLButtonElement;
  b_google: HTMLButtonElement;
  k_microsoft: HTMLButtonElement;
  b_mail: HTMLButtonElement;
  b_outlook: HTMLButtonElement;
  setMail: HTMLElement;
  h_spotify: HTMLElement;
  k_spotify: HTMLButtonElement;
  b_spotify: HTMLButtonElement;
  setConfig: HTMLButtonElement;
  setPinStatus: HTMLElement;
  setPin: HTMLButtonElement;
  setPinRemove: HTMLButtonElement;
  setBackupPick: HTMLSelectElement;
  setRestore: HTMLButtonElement;
  setSyncStatus: HTMLElement;
  setSyncSolve: HTMLButtonElement;
  setSyncPassword: HTMLButtonElement;
  setSync: HTMLButtonElement;
  setBackup: HTMLButtonElement;
  setLog: HTMLButtonElement;
  setExport: HTMLButtonElement;
  setImport: HTMLButtonElement;
  setFile: HTMLInputElement;
  lockTitle: HTMLElement;
  lockPin: HTMLInputElement;
  lockError: HTMLElement;
  searchResults: HTMLElement;
}

declare global {
  interface Window {
    ipc?: { postMessage(m: string): void }; // the host (wry) provides it; missing in a plain browser
    R?: object; // test build only: every module's exports (main.ts)
    RYOCS_KEY?: string; // the server key the host injects; without it the server answers 403
  }
  interface Element {
    setAttribute(qualifiedName: string, value: boolean | number): void; // the DOM turns it into text
  }
  // placeholder the server fills in (src/lang/*.json by language)
  const __DICT__: Record<string, Record<string, string>>;
}
