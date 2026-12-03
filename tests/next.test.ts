// Self-check for the "next time" calculation of repeating tasks. Run: node tests/next.test.ts
// The functions are taken from the sources src/ui/ts/*.ts (the bundled page is reformatted by esbuild), so the tested code is the app's.
const fs = require('fs'), assert = require('assert'), esbuild = require('esbuild'); // sources are type-stripped (and reformatted) before pieces are cut out
const d = __dirname + '/../src/ui/ts/';
const s = fs.readdirSync(d).filter((f:any) => f.endsWith('.ts')).map((f:any) => esbuild.transformSync(fs.readFileSync(d + f, 'utf8'), { loader: 'ts' }).code).join('\n').replace(/\r\n/g, '\n'); // a Windows checkout may have CRLF
// from `start` up to the next top-level statement (the code is esbuild-formatted: a statement may span several lines)
const cut = (start:any) => { const i = s.indexOf(start); assert(i >= 0, start); return s.slice(i, i + s.slice(i).search(/\n(?=[^\s}\])])/)); };
const TR = JSON.parse(fs.readFileSync(__dirname + '/../src/lang/tr.json', 'utf8'));
const build = (lang:any) => new Function(`const LANG='${lang}',TR=${lang === 'tr' ? JSON.stringify(TR) : '{}'},L=en=>TR[en]??en,LOC=LANG==='tr'?'tr-TR':'en-US',pad2=n=>String(n).padStart(2,'0');` + cut('const dayStr =') + cut('const time24 =') + cut('const localIso =')
  + cut("const DAYS_SHORT =") + cut('const repeatDays =') + cut('const repeatName =') + cut('const parseRepeatDays =') + cut('function nextTime(')
  + ';return {nextTime,parseRepeatDays,repeatName,repeatDays}')();
const { nextTime, parseRepeatDays, repeatName, repeatDays } = build('tr'), N = (t:any) => new Date(t);
const check = (due:any, repeat:any, now:any, expected:any) => assert.strictEqual(nextTime(due, repeat, N(now)), expected, `${due} ${repeat} @${now}`);

// daily, year rollover
check('2026-12-31T09:00', 'day', '2026-12-31T10:00', '2027-01-01T09:00');
// a task missed for a long time: the first repeat after now
check('2026-11-01T09:00', 'day', '2026-11-16T08:00', '2026-11-16T09:00');
check('2026-11-01T09:00', 'day', '2026-11-16T09:00', '2026-11-17T09:00');
// weekdays: Friday → Monday (start of week)
check('2026-11-13T18:30', 'workday', '2026-11-13T19:00', '2026-11-16T18:30');
// weekly: year rollover
check('2026-12-28T08:00', 'week', '2026-12-28T09:00', '2027-01-04T08:00');
// monthly: month end is clamped (31 Jan → 28 Feb; 29 in a leap year), year rollover
check('2027-01-31T10:00', 'month', '2027-01-31T11:00', '2027-02-28T10:00');
check('2028-01-31T10:00', 'month', '2028-01-31T11:00', '2028-02-29T10:00');
check('2026-12-15T10:00', 'month', '2026-12-15T11:00', '2027-01-15T10:00');
// specific days: Mon, Wed, Fri (16 Nov 2026 is a Monday)
check('2026-11-16T07:00', 'g:1,3,5', '2026-11-16T08:00', '2026-11-18T07:00');
check('2026-11-20T07:00', 'g:1,3,5', '2026-11-20T08:00', '2026-11-23T07:00'); // Friday → Monday
check('2026-12-30T07:00', 'g:5', '2026-12-30T08:00', '2027-01-01T07:00');     // year rollover, 1 Jan 2027 is a Friday
// monthly on the 31st: the task's own day comes back after a short month (it is passed as t.ayGun)
{ let d = '2027-01-31T10:00'; const dates = [];
  for (let i = 0; i < 4; i++) { d = nextTime(d, 'month', N(d), 31); dates.push(d.slice(0, 10)); }
  assert.deepStrictEqual(dates, ['2027-02-28', '2027-03-31', '2027-04-30', '2027-05-31']); }
// untimed task: tomorrow if today's 09:00 has passed
check('', 'day', '2026-11-16T12:00', '2026-11-17T09:00');
// parsing day names (Turkish case rules) and a broken rule
assert.strictEqual(parseRepeatDays('Pzt, ÇAR cuma'), 'g:1,3,5');
assert.strictEqual(parseRepeatDays('pazartesi; Pazar'), 'g:0,1');
assert.strictEqual(parseRepeatDays('xyz, pa'), '');
assert.strictEqual(parseRepeatDays('Cumartesi, cum'), 'g:5,6');
assert.strictEqual(repeatName('g:0,1,5'), 'Her Pzt, Cum, Paz');
assert.strictEqual(repeatDays('g:9'), null);
assert.strictEqual(repeatDays('week'), null);
// English day names
const en = build('en');
assert.strictEqual(en.parseRepeatDays('mon, Wed fri'), 'g:1,3,5');
assert.strictEqual(en.repeatName('g:0,1,5'), 'Every Mon, Fri, Sun');
console.log('next: all checks passed');
