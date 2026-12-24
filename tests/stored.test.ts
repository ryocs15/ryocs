// Self-check for the translation between the saved format and the names the page uses. Run: node tests/stored.test.ts
const fs = require('fs'), assert = require('assert'), esbuild = require('esbuild');
const { translate, objectOf, listOf, recordOf, valuesOf, fromStored, toStored, cacheFromStored, cacheToStored, looksLikeSave, VALUES } = require('../src/ui/ts/stored.ts');
const same = (got:any, want:any, name:string) => assert.strictEqual(JSON.stringify(got, null, 1), JSON.stringify(want, null, 1), name); // also compares the key order
const copy = (x:any) => JSON.parse(JSON.stringify(x));

// a small shape with every entry kind; two names swap places on purpose (t → text, x → t)
const task = objectOf({ t: ['text'], x: ['t'], tek: ['repeat', valuesOf({ gun: 'day', ay: 'month' })] });
const shape = objectOf({
  surum: ['version'],
  gorevler: ['tasks', listOf(task)],
  ayar: ['settings', objectOf({ dil: ['language'], kart: ['cards', recordOf(objectOf({ boy: ['height'] }))], gizli: ['hidden', listOf(valuesOf({ yok: 'none' }))] })],
});
const load = (v:any) => translate(shape, v), save = (v:any) => translate(shape, v, true);
const both = (stored:any, page:any, name:string) => { const before = JSON.stringify(stored); same(load(stored), page, name + ' (load)'); same(save(load(stored)), stored, name + ' (save)'); assert.strictEqual(JSON.stringify(stored), before, name + ': input changed'); };

both({ surum: 1, gorevler: [{ t: 'a', x: 1, tek: 'gun' }, { tek: 'ay' }] }, { version: 1, tasks: [{ text: 'a', t: 1, repeat: 'day' }, { repeat: 'month' }] }, 'names and values');
both({ ayar: { kart: { boy: { boy: 2 }, dil: { boy: 3 }, surum: {} } } }, { settings: { cards: { boy: { height: 2 }, dil: { height: 3 }, surum: {} } } }, 'record keys stay');
both({ gorevler: [{ t: 'gun' }, { t: 'surum' }], ayar: { dil: 'yok' } }, { tasks: [{ text: 'gun' }, { text: 'surum' }], settings: { language: 'yok' } }, 'user text stays');
both({ ayar: { gizli: ['yok', 'saat', 'yok'] } }, { settings: { hidden: ['none', 'saat', 'none'] } }, 'list of values');
both({ yeni: { surum: 1, tek: 'gun' }, gorevler: [{ tek: 'g:1,3', dil: 1 }] }, { yeni: { surum: 1, tek: 'gun' }, tasks: [{ repeat: 'g:1,3', dil: 1 }] }, 'unknown fields and values stay');
both({ z: 1, ayar: {}, b: 2, surum: 3, a: 4 }, { z: 1, settings: {}, b: 2, version: 3, a: 4 }, 'key order');
// an unknown field or value that looks like an English name must come back unchanged and must not be read as the known one
for (const o of [{ surum: 1, version: 'x' }, { version: 'x', surum: 1 }]) { assert.strictEqual(load(o).version, 1); same(save(load(o)), o, 'English-named unknown field'); }
assert.strictEqual(load({ version: 'x' }).version, undefined);
same(save(load({ version: 'x', '~version': 2, '~~version': 3, '~z': 4 })), { version: 'x', '~version': 2, '~~version': 3, '~z': 4 }, 'escaped names');
assert.notStrictEqual(load({ gorevler: [{ tek: 'day' }] }).tasks[0].repeat, 'day');
same(save(load({ gorevler: [{ tek: 'day' }, { tek: '~day' }] })), { gorevler: [{ tek: 'day' }, { tek: '~day' }] }, 'English-named unknown value');
// wrong types anywhere
for (const v of [null, undefined, 5, 'surum', [], [{ surum: 1 }]]) same(save(load(v)), v, 'not an object');
for (const x of [null, 5, 'x', true, [null], {}])
  for (const o of [{ gorevler: x }, { gorevler: [null, x] }, { ayar: x }, { ayar: { kart: x, gizli: x } }, { ayar: { kart: { a: x } } }, { gorevler: [{ tek: x }] }]) same(save(load(o)), o, 'wrong types');
// names every object inherits are ordinary data
const odd = JSON.parse('{"__proto__":{"surum":1},"constructor":2,"toString":3,"gorevler":[{"tek":"constructor"},{"tek":"__proto__"}],"ayar":{"kart":{"__proto__":{"boy":1}}}}');
same(save(load(odd)), odd, '__proto__ and constructor');
assert.strictEqual(load(odd).surum, undefined); assert.strictEqual(Object.getPrototypeOf(load(odd)), Object.prototype);
// two stored names must not share one English name
assert.throws(() => objectOf({ a: ['x'], b: ['x'] })); assert.throws(() => valuesOf({ a: 'x', b: 'x' }));
// "~" marks unknown words and JavaScript moves number-like keys to the front: neither may start an English name
for (const en of ['~b', '7']) { assert.throws(() => objectOf({ a: [en] })); assert.throws(() => valuesOf({ a: en })); }
// the page still writing a stored name that has an English one: the English one is saved, whatever the order
for (const o of [{ language: 'tr', dil: 'en' }, { dil: 'en', language: 'tr' }]) same(save({ settings: o }), { ayar: { dil: 'tr' } }, 'leftover stored name');
same(save({ tasks: [{ text: 'a', t: 'new', x: 3 }] }), { gorevler: [{ t: 'a', x: 'new' }] }, 'leftover stored name, swapped names');
same(save({ settings: { dil: 'en' } }), { ayar: { dil: 'en' } }, 'leftover stored name alone');
// saving must not change the page's own state
const page = load({ surum: 1, gorevler: [{ tek: 'gun' }], ayar: { kart: { a: { boy: 1 } } } }), before = copy(page);
const out = save(page); out.surum = 9; out.gorevler[0].tek = 'ay'; out.ayar.kart.a.boy = 9;
same(page, before, 'save changed the state');

// every saved file opens as recorded and is written back as it was. tests/fixtures/normal/ holds normal()'s result in the saved format.
// normal() is cut out of the sources (state.ts itself needs a browser) and runs on 2 December 2026
const src = __dirname + '/../src/ui/ts/';
const code = Object.fromEntries(fs.readdirSync(src).filter((f:any) => f.endsWith('.ts')).map((f:any) => [f, esbuild.transformSync(fs.readFileSync(src + f, 'utf8'), { loader: 'ts' }).code.replace(/\r\n/g, '\n')]));
const all = Object.values(code).join('\n');
const cut = (start:any) => { const i = all.indexOf(start); assert(i >= 0, start); return all.slice(i, i + all.slice(i).search(/\n(?=[^\s}\])])/)); };
class FixedDate extends Date { static now() { return new Date(2026, 11, 2, 12).getTime(); } }
const normal = new Function('Date', "const L=en=>en,pad2=n=>String(n).padStart(2,'0');" + cut('const LOOK_VALUES =') + cut('const dayStr =') + cut('const isCount =') + cut('const isColor =') + cut('const OWN_MAX =') + cut('const isOwnId =') + 'const VALUES=' + JSON.stringify(VALUES) + ';' + cut('const cleanName =') + cut('const cleanCardColors =') + cut('function cleanOwnThemes(') + cut('const LOOK_MAX =') + cut('const isTheme =') + cut('const LOOK_CHECKS =') + cut('const LOOK_KEYS =') + cut('function checkLook(') + cut('const NUMBER_SETTINGS =') + cut('const DATA_VERSION =') + cut('function normal(') + ';return normal')(FixedDate);
const dir = __dirname + '/fixtures/', read = (f:any) => JSON.parse(fs.readFileSync(dir + f, 'utf8'));
// normal() of the released 1.2.5, with the same date
const normal125 = new Function('Date', fs.readFileSync(dir + 'v1.2.5/normal.js', 'utf8'))(FixedDate);
const keyCount = (v:any):number => v && typeof v === 'object' ? Object.entries(v).reduce((n, [, x]) => n + 1 + keyCount(x), 0) : 0;
for (const f of fs.readdirSync(dir).filter((f:any) => f.endsWith('.json'))) {
  same(toStored(fromStored(read(f))), read(f), f + ': load then save');
  const n = normal(fromStored(read(f))), kept = copy(n);
  same(toStored(n), read('normal/' + f), f + ': normal()');
  assert.strictEqual(keyCount(toStored(n)), keyCount(n), f + ': two names of the page are saved under one stored name');
  same(n, kept, f + ': save changed the state');
  // the My day card is newer than 1.2.5: that version keeps its name in the two lists and does nothing with it
  const opened = normal125(toStored(n));
  for (const k of ['kartKapali', 'kartBilinen']) opened.ayar[k] = opened.ayar[k].filter((c:any) => c !== 'plan');
  same(opened, normal125(read(f)), f + ': version 1.2.5 opens what this version saves as it opens the old file');
}

// after loading, the full example has exactly the fields of types.ts, at every level: a name changed in only one of SHAPE and types.ts shows here
const types = fs.readFileSync(src + 'types.ts', 'utf8').replace(/\r\n/g, '\n');
const fieldsOf = (body:any) => [...body.matchAll(/(\w+)\??: ((?:\{[^}]*\}|[^;{])+);?/g)].map((m:any) => [m[1], m[2].trim()]);
const ifaces = Object.fromEntries([...types.matchAll(/export interface (\w+) \{\n([\s\S]*?)\n\}/g)].map((m:any) => [m[1], fieldsOf(m[2].replace(/\/\/.*/g, ''))]));
const wanted:any = {}, seen:any = {};
const walk = (type:any, v:any, at:any):void => {
  let m;
  if ((m = type.match(/^\(?(.+?)\)?\[\]$/))) { if (Array.isArray(v)) for (const x of v) walk(m[1], x, at + '[]'); return; }
  if ((m = type.match(/^Record<string, (.+)>$/))) { for (const x of Object.values(v ?? {})) walk(m[1], x, at + '{}'); return; }
  if (type.includes(' | ') && !type.startsWith('{')) { for (const x of type.split(' | ')) if (ifaces[x] && v && typeof v === 'object') walk(x, v, at); return; }
  const fields = type.startsWith('{') ? fieldsOf(type.slice(1, -1)) : ifaces[type];
  if (!fields || !v || typeof v !== 'object') return;
  if (ifaces[type]) at = type; // one type may be used in several places
  wanted[at] = fields.map((f:any) => f[0]); (seen[at] ??= new Set());
  for (const k of Object.keys(v)) seen[at].add(k);
  for (const [k, t] of fields) walk(t, v[k], at + '.' + k);
};
walk('State', fromStored(read('data-1.2.json')), 'State');
assert.deepStrictEqual(fromStored(read('data-1.2.json')).settings.layoutBackups.map((y:any) => Object.keys(y.v)), [['layout', 'cardWeights', 'columnWidths', 'sideRatios', 'cardMinHeights', 'closedCards', 'hiddenParts']]);
assert(Object.keys(wanted).length > 15, 'types.ts was not read');
for (const at in wanted) assert.deepStrictEqual([...seen[at]].filter((k:any) => !k.startsWith('future')).sort(), wanted[at].sort(), at + ': fields of types.ts and of the loaded example');

// values with a translation: the words 1.2.5 saves (its docs/DATA.md and sources) are all in the table, every word the page uses for the field
// (its choices, comparisons and defaults) is the table's English one, and the old word is gone from the files that use the field
const html = fs.readFileSync(__dirname + '/../src/ui/index.html', 'utf8'), css = fs.readdirSync(src + '../styles').map((f:any) => fs.readFileSync(src + '../styles/' + f, 'utf8')).join('\n');
const keysOf = (text:any, start:any) => { const i = text.indexOf(start); assert(i >= 0, start); const b = text.slice(i, i + text.slice(i).indexOf('}')); return [...b.matchAll(/(?:^|[{,]\s*)"?(\w*)"?: /g)].map((m:any) => m[1]).filter((k:any) => k); };
const found = (text:any, re:any) => [...text.matchAll(re)].flatMap((m:any) => m.slice(1)).filter((w:any) => w);
const choices = (id:any) => found(html.match(new RegExp(`id="${id}"[\\s\\S]*?</(?:div|select)>`))[0], /(?:data-v|value)="(\w*)"/g);
const opt = code['cardoptions.ts'];
const themes = new Function('L', 'return ' + code['boot.ts'].match(/var THEMES = (\{[\s\S]*?\n\});/)[1])((x:any) => x);
assert.deepStrictEqual(Object.fromEntries(Object.entries(themes).filter(([k]) => k).map(([k, t]:any) => [t.stored ?? k, k])), Object.fromEntries(Object.entries(VALUES.theme).filter(([k]) => !['auto', 'gunes'].includes(k))), 'the saved names in boot.ts');
const STORAGE = new Function('return ' + code['boot.ts'].match(/const STORAGE = (\{[\s\S]*?\});/)![1])();
// the splash reads localStorage.palet before anything else; it holds the saved word, as 1.2.5 writes it
const bootPalette = (palet:any) => { const document = { documentElement: { dataset: {} as any } }; new Function('STORAGE', 'THEMES', 'localStorage', 'document', code['boot.ts'].match(/const palette = [\s\S]*?palette;\n/)![0])(STORAGE, themes, { palet }, document); return document.documentElement.dataset.palette; };
// the own theme kept for the next start: only a checked one becomes an entry (the colours go into a stylesheet)
const bootOwn = (v:any) => { const themes:any = {}; new Function('STORAGE', 'THEMES', 'localStorage', code['boot.ts'].match(/try \{\n  const o = JSON\.parse[\s\S]*?\} catch \{\n\}\n/)![0])(STORAGE, themes, { ownTheme: v }); return themes; };
const seven = ['#111111', '#222222', '#333333', '#444444', '#555555', '#666666', '#abcdef'];
assert.deepStrictEqual(bootOwn(JSON.stringify({ id: 'own-a1', k: 1, r: seven })), { 'own-a1': { name: '', k: 1, r: seven, glass: '#111111' } });
for (const v of ['{', 'null', undefined, '{"id":"own-a","r":["red"]}', JSON.stringify({ id: 'own-a', k: 1, r: seven.map((c, i) => (i == 2 ? '#fff;}x{' : c)) }), JSON.stringify({ id: 'sand', k: 1, r: seven }), JSON.stringify({ id: 'own-a', k: 1, r: [...seven, '#000000'] })]) assert.deepStrictEqual(bootOwn(v), {}, 'own theme on the splash: ' + v);
// style and fine-tuning on the splash: only known words reach the page, one bad value does not take the others
const bootLook = (look:any) => { const document = { documentElement: { dataset: {} as any } }; new Function('STORAGE', 'LOOK_VALUES', 'localStorage', 'document', code['boot.ts'].match(/const saved = JSON\.parse\(localStorage\[STORAGE\.look\][\s\S]*?\n  \}\n/)![0])({ look: 'look' }, new Function('return ' + code['boot.ts'].match(/const LOOK_VALUES = (\{[\s\S]*?\});/)![1])(), { look }, document); return document.documentElement.dataset; };
assert.deepStrictEqual(bootLook('{"style":"paper","textSize":"large","corners":"round","spacing":"tight"}'), { style: 'paper', textSize: 'large', corners: 'round', spacing: 'tight' });
assert.deepStrictEqual(bootLook('{"style":"x","textSize":3,"corners":"sharp","spacing":["tight"]}'), { style: 'soft', textSize: '', corners: 'sharp', spacing: '' });
for (const v of [undefined, 'null', '5']) assert.deepStrictEqual(bootLook(v), { style: 'soft', textSize: '', corners: '', spacing: '' });
// a released version keeps the fields it does not know
const newer = { style: 'paper', textSize: 'large', corners: 'round', spacing: 'tight', cardColors: { hava: '#c27b88' }, looks: [{ name: 'a', style: 'flat' }] };
const through125 = normal125({ surum: 1, todos: [], ayar: { ...newer } }).ayar;
for (const [k, v] of Object.entries(newer)) assert.deepStrictEqual(through125[k], v, '1.2.5 keeps ' + k);
const bootSkin = (skin:any) => { const document = { documentElement: { dataset: {} as any } }; new Function('STORAGE', 'localStorage', 'document', code['boot.ts'].match(/document\.documentElement\.dataset\.skin = .*/)![0])({ skin: 'skin' }, { skin }, document); return document.documentElement.dataset.skin; };
assert.deepStrictEqual(['cam', '', undefined, 'other'].map(bootSkin), ['glass', '', '', '']); // only the saved word of the glass look turns it on
for (const [o, en] of [...Object.entries(VALUES.theme).filter(([k]) => !['auto', 'gunes'].includes(k)), ['', ''], ['unknown', 'unknown'], [undefined, '']] as any) assert.strictEqual(bootPalette(o), en, 'theme on the splash: ' + o);
const used:Record<string, { old:string[]; now:string[]; files:string[] }> = {
  repeat: { old: ['gun', 'isgunu', 'hafta', 'ay'], now: [...keysOf(code['core.ts'], 'const REPEATS = '), ...found(all, /repeat === "(\w+)"/g)].filter((w) => !['track', 'context'].includes(w)), files: ['core.ts', 'taskdates.ts', 'tasks.ts'] },
  calendarView: { old: ['ay', 'hafta'], now: [...choices('calView'), ...keysOf(opt, '{ month: '), ...found(code['calendar.ts'], /calendarView (?:=|===) "(\w+)"/g), ...found(code['load.ts'], /alendarView"?\)? ?(?:===|\() ?"(\w+)"/g)], files: ['load.ts'] },
  weekStart: { old: ['pzt', 'paz'], now: [...found(opt, /\["weekStart"[^\]]*?\{ "": [^,]*, (\w+): [^,]*, (\w+):/g), ...found(code['calendar.ts'], /v === "(\w+)" \?/g)], files: ['calendar.ts', 'cardoptions.ts'] },
  holidays: { old: ['yok'], now: found(opt, /setting\("holidays"\) === "(\w+)"|(\w+): L\("Off@holidays"\)/g), files: ['calendar.ts', 'cardoptions.ts'] },
  size: { old: ['kucuk', 'buyuk'], now: [...choices('setAppSize'), ...keysOf(opt, 'const SIZES = '), ...found(css, /\[data-(?:text-size|app-size)='(\w+)'\]/g)], files: ['cardoptions.ts', 'cards.ts', 'theme.ts', 'settings.ts'] },
  cardHeight: { old: ['icerik'], now: [...choices('setCardHeight'), ...found(css, /\[data-card-height='(\w+)'\]/g), ...found(all, /cardHeight"\) === "(\w+)"/g)], files: ['layout.ts', 'settings.ts'] },
  rateType: { old: ['al', 'ef'], now: [...found(opt, /\["rateType"[^\]]*?(\w+): L\("Buying"\), (\w+):/g), ...found(code['currency.ts'], /rateKind === "(\w+)"/g)], files: ['currency.ts', 'cardoptions.ts'] },
  goldUnit: { old: ['gram', 'ons'], now: [...found(opt, /\["goldUnit"[^\]]*?\{ (\w+): "Gram", (\w+):/g), ...found(opt, /DEFAULT_GOLD_UNIT = .*\? "(\w+)" : "(\w+)"/g), ...found(code['currency.ts'], /=== "gram" \? "(\w+)" : "(\w+)"/g)], files: [] },
  shortcut: { old: ['yok'], now: [...found(code['settings.ts'], /option value="(\w+)">\$\{L\("Off"\)|indexOf\([^)]*\)\) : "(\w+)"|setting\("shortcut"\) === "(\w+)"/g), ...found(code['setup.ts'], /v === "(\w+)" \? /g)], files: ['settings.ts', 'setup.ts'] },
  background: { old: ['yok', 'isik', 'kabarcik', 'serit', 'aurora', 'geometri', 'dalga', 'yildiz', 'bokeh', 'lav', 'kar', 'ates', 'rastgele', 'picture' /* newer than 1.2.5 */], now: [...choices('setBackground'), ...found(css, /\[data-background='(\w+)'\]/g), ...found(code['background.ts'].match(/BACKGROUNDS = \[([\s\S]*?)\]/)[1], /"(\w+)"/g), ...found(all, /"background"\) === "(\w+)"|"background"\) \|\| "(\w+)"/g)], files: ['background.ts', 'theme.ts'] },
  clockStyle: { old: ['sade', 'cizgi', 'nokta', 'rakam', 'klasik', 'dort', 'romen', 'romenDort', 'minimal', 'dijital', 'krom', 'gece', 'ahsap', 'cicek', 'istasyon', 'cam', 'gumus'], now: [...keysOf(opt, 'const CLOCK_MODELS = '), ...found(css, /\.dial\[data-m='(\w+)'\]/g), ...found(code['clock.ts'].match(/WIN7_DIALS = [^(]*\(\[([\s\S]*?)\]/)[1], /"(\w+)"/g), ...found(code['clock.ts'], /\bm === "(\w+)"|dataset\.m === "(\w+)"|clockStyle"\) : "(\w+)"/g)], files: ['clock.ts', 'cardoptions.ts'] },
  theme: { old: ['dark', 'kum', 'buz', 'adacayi', 'lavanta', 'gul', 'nane', 'seftali', 'kontrast', 'gece', 'orman', 'kahve', 'grafit', 'okyanus', 'erik', 'auto', 'gunes'], now: [...Object.keys(themes), ...choices('setAuto'), ...found(all, /\bt !== "(\w+)" && t !== "(\w+)"|theme === "(\w+)"|\["(auto)", "(\w+)"\]\.includes/g)].filter((w) => w), files: ['theme.ts', 'settings.ts'] },
};
assert.deepStrictEqual(Object.keys(VALUES).sort(), Object.keys(used).sort());
for (const [f, u] of Object.entries(used)) {
  const table:Record<string, string> = VALUES[f];
  assert.deepStrictEqual(Object.keys(table).sort(), [...u.old].sort(), f + ': the words 1.2.5 saves');
  assert.deepStrictEqual([...new Set(u.now)].sort(), Object.values(table).sort(), f + ': the words the page uses');
  for (const file of u.files) for (const [o, en] of Object.entries(table)) if (o !== en) assert(!new RegExp(`["'\`]${o}["'\`]|\\b${o}: L\\(|="${o}"`).test(code[file].replace(/(?:parts|gizle): \[[\s\S]*?\n    \]/g, '').replace(/\["hafta",|classList\.toggle\("hafta"/g, '')), `${f}: ${file} still says ${o}`);
}
// each field of the saved format that has such words, through load and save (types.ts cannot show a missing table)
const inField:[string, (w:string) => any, (p:any) => any][] = [
  ['repeat', (w) => ({ todos: [{ t: 'a', tek: w }] }), (p) => p.todos[0].repeat],
  ...([['calendarView', 'gorunum', 'calendarView'], ['weekStart', 'haftaBasi', 'weekStart'], ['holidays', 'tatil', 'holidays'], ['size', 'uygBoyut', 'appSize'], ['size', 'notYazi', 'noteSize'], ['cardHeight', 'kartYuk', 'cardHeight'], ['rateType', 'kurTur', 'rateType'], ['goldUnit', 'altinBirim', 'goldUnit'], ['shortcut', 'kisayol', 'shortcut'], ['background', 'arka', 'background'], ['clockStyle', 'saatModel', 'clockStyle'], ['theme', 'temaGunduz', 'dayTheme'], ['theme', 'temaGece', 'nightTheme']] as const).map(([t, st, en]):[string, (w:string) => any, (p:any) => any] => [t, (w) => ({ ayar: { [st]: w } }), (p) => p.settings[en]]),
  ['theme', (w) => ({ tema: w }), (p) => p.theme],
  ['goldUnit', (w) => ({ ayar: { kurAlarm: { XAU: { u: w } } } }), (p) => p.settings.rateAlarms.XAU.unit],
];
for (const [t, make, get] of inField) for (const [o, en] of Object.entries(VALUES[t])) {
  assert.strictEqual(get(fromStored(make(o))), en, `${t}: ${o}`);
  same(toStored(fromStored(make(o))), make(o), `${t}: ${o} saved`);
}
same(toStored(fromStored({ todos: [{ t: 'gun', tek: 'g:1,3,5' }], notlar: [{ ad: 'ay', metin: 'yok' }] })), { todos: [{ t: 'gun', tek: 'g:1,3,5' }], notlar: [{ ad: 'ay', metin: 'yok' }] }, 'user text');
assert.deepStrictEqual((fromStored({ todos: [{ t: 'gun', tek: 'g:1,3,5' }], notlar: [{ ad: 'ay', metin: 'yok' }] }) as any).noteList, [{ name: 'ay', text: 'yok' }]);

// onbellek.json as 1.2.5 writes it (the answers in it keep their old names on disk) is understood and written back unchanged
const cache125 = {
  ileri: [{ id: 'e', _t: 'primary', summary: 'durum' }],
  tCache: [['1|2', { durum: 'ok', veri: { items: [{ id: 'e', _t: 'primary' }], takvimler: [{ id: 'primary', ad: 'Ana', renk: '#8fb996', yaz: true }], eksik_izin: false, hatalar: [{ ad: 'X', hata: '403' }] } }]],
  bekleyen: ['durum: veri'],
  hava: { t: 1, v: { sehir: 'Muğla', bolge: '', birim: 'c', dun: 12, kalite: { european_aqi: 20 }, current: { time: 't', temperature_2m: 1 } } },
  sp: { durum: 'ok', veri: { item: { id: 't', name: 'durum' }, is_playing: true } },
  ad: 'Ali',
};
const cachePage = cacheFromStored(copy(cache125));
same(cacheToStored(cachePage), cache125, 'onbellek.json: load then save');
assert.deepStrictEqual([cachePage.calendarReplies[0][1].status, cachePage.calendarReplies[0][1].data.items[0].id, cachePage.calendarReplies[0][1].data.calendars[0], cachePage.calendarReplies[0][1].data.missing_permission, cachePage.calendarReplies[0][1].data.errors[0], cachePage.track.status, cachePage.track.data.item.name, cachePage.heldNotices[0]], ['ok', 'e', { id: 'primary', name: 'Ana', color: '#8fb996', writable: true }, false, { name: 'X', error: '403' }, 'ok', 'durum', 'durum: veri']);
assert.deepStrictEqual(Object.keys(cachePage), ['upcoming', 'calendarReplies', 'heldNotices', 'weather', 'track', 'name']);
same(cachePage.weather.v, { city: 'Muğla', region: '', unit: 'c', yesterday: 12, air_quality: { european_aqi: 20 }, current: { time: 't', temperature_2m: 1 } }, 'cached weather');
for (const v of [null, {}, { sp: null, tCache: null, hava: 3 }, { tCache: [null, ['k'], 5, ['k', null]] }]) same(cacheToStored(cacheFromStored(v)), v, 'onbellek.json: odd content');

// two names swapped in SHAPE undo each other on save: the pairs must be those of docs/DATA.md
const data = fs.readFileSync(__dirname + '/../docs/DATA.md', 'utf8'), pairsOf = (row:any) => [...row.matchAll(/`(\w+)` = `(\w+)`/g)].map((m:any) => [m[1], m[2]]);
const rowOf = (label:any) => { const r = data.split(/\r?\n/).filter((x:any) => x.startsWith('| ' + label) && x.includes('` = `')); assert.strictEqual(r.length, 1, 'DATA.md: ' + label); return r[0].slice(r[0].indexOf('|', 2)); };
const at = (path:any, v:any) => path.split('.').filter(Boolean).reduceRight((x:any, k:any) => (k === '0' ? [x] : { [k]: x }), v);
const leaf = (v:any):any => { const k = Object.keys(v); return k.length === 1 && v[k[0]] && typeof v[k[0]] === 'object' ? leaf(v[k[0]]) : v; };
const PLACES:any = { 'top level': '', '`ayar` (': 'ayar', '`pin`': 'ayar.pin', '`yerlesim`': 'ayar.yerlesim', '`stil`': 'ayar.stil', 'a task': 'todos.0', 'a subtask': 'todos.0.alt.0', 'a note': 'notlar.0', 'a quick link': 'links.0', 'an app': 'uygulamalar.0', 'a habit': 'aliskanlik.0', 'an alarm': 'alarmlar.0', 'a countdown': 'sayimlar.0', 'a finished round': 'odakLog.0', 'a saved story': 'haberKayit.0', 'a saved layout': 'ayar.yerYedek.0', 'an event style': 'ayar.stil.tur.x', 'a currency alert': 'ayar.kurAlarm.USD', 'a place': 'ayar.sehirler.0' };
for (const label in PLACES) {
  const pairs = pairsOf(rowOf(label));
  assert(pairs.length, label);
  // numbers: a word that has a translation would change
  assert.deepStrictEqual(leaf(fromStored(at(PLACES[label], Object.fromEntries(pairs.map(([s]:any, i:any) => [s, i]))))), Object.fromEntries(pairs.map(([, en]:any, i:any) => [en, i])), 'DATA.md and SHAPE: ' + label);
}
for (const f of ['tek', 'gorunum', 'haftaBasi', 'tatil', 'uygBoyut', 'kartYuk', 'kurTur', 'altinBirim', 'kisayol', 'arka', 'saatModel', 'tema']) {
  const row = data.split(/\r?\n/).filter((x:any) => x.startsWith('| `' + f + '`') && x.includes('` = `'));
  const words = pairsOf(row[row.length - 1].slice(row[row.length - 1].indexOf('|', 2)));
  for (const [s, en] of words) assert.strictEqual(Object.values(leaf(fromStored(at(f === 'tema' ? '' : f === 'tek' ? 'todos.0' : 'ayar', { [f]: s }))))[0], en, 'DATA.md and SHAPE: ' + f);
}

// the page loads and saves only through the translation
const calls = Object.entries(code).flatMap(([f, c]:any) => c.split('\n').filter((l:any) => l.includes('/api/state')).map((l:any) => f + ' ' + l.trim()));
assert(/api\(\s*"\/api\/cache",\s*cacheToStored\(/.test(code['core.ts']) && code['core.ts'].includes('o = cacheFromStored(o)'), 'core.ts: the cache');
assert.deepStrictEqual(calls.map((c:any) => c.replace(/.*?(\w+\.ts).*?(api\("\/api\/state"(?:, toStored\(S\))?\)).*/, '$1 $2')), ['load.ts api("/api/state")', 'state.ts api("/api/state", toStored(S))']);
assert(code['load.ts'].includes('data = normal(fromStored(r.data))') && code['load.ts'].includes('setS(data)'), 'load.ts: fromStored');

// the import check looks at the saved format
for (const v of [{ todos: [] }, { notlar: [] }, { notes: 'old' }]) assert(looksLikeSave(v));
for (const v of [null, 5, 'x', [], Object.assign([], { todos: [] }), {}, { todos: 1 }, { notlar: {} }, { notes: 1 }]) assert(!looksLikeSave(v));

// the browser storage keys are on users' computers: a renamed one silently loses a setting. They are written in one table (boot.ts).
assert.deepStrictEqual(STORAGE, {
  language: 'dil', theme: 'tema', palette: 'palet', animations: 'anim', skin: 'skin', look: 'look', ownTheme: 'ownTheme', sunTimes: 'gunes', settingsTab: 'ayKat', lastBackground: 'arkaSon', alarmsChecked: 'alarmsChecked', announced: 'announced', clipboardPaused: 'panoDur', rates: 'kur', focusRound: 'odakO',
  timer: 'sayac', timerName: 'sayacAd', timerMinutes: 'sayacDk', stopwatch: 'kronometre', siteIcons: 'fav', newsTimes: 'hbT', readNews: 'hbOkundu', seenNews: 'hbGorulen', screenWarned: 'ekranUyar', updateChecked: 'gunT', updateShown: 'gunGoster',
  news: 'haber_', old: ['ileri', 'tCache', 'bekleyen', 'hava', 'sp', 'ad'],
});
const usedKeys = new Set<string>();
for (const [f, c] of Object.entries(code) as any)
  for (const m of c.matchAll(/(?:local|session)Storage\b(.{0,60})/g)) {
    const key = m[1].match(/^(?:\[|\.(?:get|set|remove)Item\()(?:STORAGE\.(\w+)|k\b)/);
    assert(key && (key[1] || f === 'core.ts'), `${f}: a storage key outside the table: ${m[0]}`);
    if (key[1]) usedKeys.add(key[1]);
  }
assert.deepStrictEqual([...usedKeys].sort(), Object.keys(STORAGE).filter((k) => k !== 'old').sort());
console.log('stored: all checks passed');
