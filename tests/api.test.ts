// Self-check that the server (src/*.rs) and the page (src/ui/ts) use the same API routes and the same JSON names. Run: node tests/api.test.ts
// The compiler cannot see across the two, and a name changed on one side only makes a card silently show nothing.
const fs = require('fs'), assert = require('assert');
const root = __dirname + '/../src/', dir = root + 'ui/ts/';
// main.rs without its tests, and the files it is split into
const rust = fs.readdirSync(root).filter((f:any) => f.endsWith('.rs')).map((f:any) => fs.readFileSync(root + f, 'utf8').replace(/\r\n/g, '\n').split('#[cfg(test)]\nmod tests')[0]).join('\n').replace(/^ *\/\/.*$/gm, '');
const pages = Object.fromEntries(fs.readdirSync(dir).filter((f:any) => f.endsWith('.ts')).map((f:any) => [f, fs.readFileSync(dir + f, 'utf8').replace(/^ *\/\/.*$/gm, '')]));
const page = Object.values(pages).join('\n');
const set = (l:Iterable<string>) => [...new Set(l)].sort();
const fn = (name:string):string => { const i = rust.search(new RegExp('^(?:pub(?:\\(crate\\))? )?fn ' + name + '\\b', 'm')); assert(i >= 0, 'src/*.rs has no fn ' + name); return rust.slice(i, rust.indexOf('\n}\n', i)); };

// routes: "/api/creds/google" is "/api/creds/*" (the name after it is added in the code); a query string is not part of the route
const handle = fn('handle');
const served = set([...handle.matchAll(/"(\/api\/[^"?]*)"/g)].map((m:any) => m[1].replace(/\/$/, '/*')));
const asked = set([...page.matchAll(/['"`](\/api\/[^'"`?]*)/g)].map((m:any) => m[1].replace(/\/$/, '/*').replace(/^\/api\/(spotify|music)\/\w+$/, '/api/$1/*')));
// only a second RYOCS asks for /api/show
assert.deepStrictEqual(served.filter((r) => r !== '/api/show'), asked, 'routes of the server and of the page');
assert(served.length > 30, 'routes were not read');

// the envelope of every answer
assert.deepStrictEqual(set([...handle.matchAll(/(?:Ok|Err)\([ve]\) => json!\(\{([^}]*)\}/g)].flatMap((m:any) => [...m[1].matchAll(/"(\w+)":/g)].map((k:any) => k[1]))), ['data', 'path', 'status']);
const reply = pages['types.ts'].match(/export interface Reply<T = any> \{([\s\S]*?)\n\}/)![1];
for (const k of ['status', 'data']) assert(new RegExp('^  ' + k + '\\??:', 'm').test(reply), 'types.ts Reply: ' + k);

// the key of the window
for (const k of ['X-Ryocs', 'RYOCS_KEY']) assert(rust.includes(k) && pages['core.ts'].includes(k), k);

// the currency card's query
for (const k of ['silver', 'world']) assert(handle.includes(`q("${k}")`) && new RegExp('[?&]' + k + '=').test(pages['currency.ts']), 'rates query: ' + k);

// [functions of main.rs, every JSON name they write (~: the page does not use it, e.g. sent to another service), names they read, page files, where those names must appear (not only as part of a longer one)]
const FIELDS: [string, string, string, string][] = [
  ['restore_backup', '', 'name', 'load.ts setup.ts'],
  ['notify', '', 'title text text2', 'core.ts clock.ts focus.ts'],
  ['spotify_value', '', 'v ms on mode id uri', 'spotify.ts'],
  ['media', 'id app key title artist album playing position duration can play pause next previous seek shuffle repeat cover', '', 'music.ts spotify.ts'],
  ['media_command', '', 'id', 'music.ts'],
  ['news_category', '', 'category', 'news.ts'],
  ['collect_rates', 'gold silver world', '', 'currency.ts'],
  ['check_update', 'version latest newer', '', 'update.ts'],
  ['handle', 'status data ~path', 'path admin url message on i openable', 'apps.ts types.ts core.ts setup.ts settings.ts links.ts load.ts'],
  ['app_icons', '', 'paths', 'apps.ts'],
  ['desktop_shortcuts', 'name path', '', 'apps.ts'],
  ['sync_request', 'status folder on password', 'keep startup', 'sync.ts load.ts'],
  ['screen_time', 'on today days', 'delete', 'screentime.ts summary.ts'],
  ['clipboard', 'on version list m t s', 'clear delete pin', 'clipboard.ts'],
  ['system_info', 'cpu memory total free disks name battery percent charging remaining uptime', '', 'system.ts'],
  ['calendar_delete', '', 'id calendar', 'eventdialog.ts'],
  ['calendar_edit', 'summary start end', 'id calendar', 'eventdialog.ts'],
  ['calendar_add', 'summary start end ~recurrence ~transparency extendedProperties private', 'calendar yearly kind year', 'eventdialog.ts eventstyles.ts types.ts'],
  ['calendar', 'id name color writable items ~error calendars missing_permission ~errors _t', 'min max holidays', 'calendar.ts topbar.ts settings.ts eventdialog.ts eventstyles.ts types.ts'],
  ['link_add add_with', 'id name', 'url name color', 'linkdialog.ts'],
  ['link_change', '', 'id remove name color', 'linkdialog.ts'],
  ['link_list', 'id name color google', '', 'linkdialog.ts'],
  ['link_files files_with', 'connected files id name color text failed', 'holidays force', 'calendarlinks.ts'],
  ['place_list', 'code id name', '', 'places.ts types.ts'],
  ['split_yesterday', 'yesterday', '', 'weather.ts types.ts'],
  ['place', 'name region country lat lon', '', 'places.ts'],
  ['check_place', 'name region lat lon', '', 'places.ts types.ts'],
  ['weather', 'air_quality unit city name region lat lon', '', 'weather.ts places.ts reminders.ts types.ts'],
  ['config_set', '', 'place ~city pin_reset', 'places.ts load.ts profile.ts'],
  ['config_get', 'city located ~google_id ~spotify_id google_permission google ~spotify microsoft ~microsoft_id mail_accounts email type added status calendar_links pin_reset version shortcut shortcuts', '', 'settings.ts setup.ts places.ts visibility.ts load.ts'],
  ['mail_action', '~isRead ~destinationId ~removeLabelIds ~addLabelIds', 'action account id', 'mail.ts'],
  ['gmail_inbox', 'unread list id account subject from thread t preview', '', 'mail.ts types.ts'],
  ['mail outlook_inbox', 'email ~main unread error list accounts id account subject from t preview link', '', 'mail.ts types.ts'],
];
for (const [fns, writes, reads, files] of FIELDS) {
  const words = (s:string) => s.split(/\s+/).filter(Boolean);
  const body = words(fns).map(fn).join('\n');
  const written = set([...body.matchAll(/"(\w+)": |\w\["(\w+)"\] = /g)].map((m:any) => m[1] ?? m[2]));
  assert.deepStrictEqual(written, set(words(writes).map((w) => w.replace('~', ''))), fns + ': JSON names written by main.rs');
  for (const k of words(reads).map((w) => w.replace('~', ''))) assert(body.includes(`"${k}"`) || body.includes(`"${k}=1"`), `${fns}: main.rs does not read "${k}"`);
  const text = words(files).map((f) => pages[f]).join('\n');
  for (const k of [...words(writes), ...words(reads)].filter((w) => !w.startsWith('~'))) assert(new RegExp(`[.?]${k}\\b|[{,]\\s*${k}\\s*[:,}]|^\\s*${k}\\??:|[?&]${k}=`, 'm').test(text), `${files}: the page does not use "${k}" of ${fns}`);
}

// words the server answers that the page acts on
const VALUES: [string, string][] = [
  ['read unread archive', 'mail.ts'],
  ['none', 'cardoptions.ts'],
  ['like unlike liked', 'spotify.ts'],
  ['no_media', 'spotify.ts'],
  ['off no_folder remote_newer conflict unreadable password updated remote local', 'sync.ts'],
  ['no_credentials not_connected no_permission', 'core.ts setup.ts settings.ts mail.ts'],
];
for (const [values, files] of VALUES) for (const v of values.split(' ')) {
  assert(rust.includes(`"${v}"`), 'main.rs does not answer ' + v);
  assert(new RegExp(`['/]${v}'|\\b${v}:`).test(files.split(' ').map((f) => pages[f]).join('\n')), files + ' does not know ' + v);
}

console.log('api: all checks passed');
