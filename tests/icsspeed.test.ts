// Reading big and odd calendar files must not freeze the page. Run: node tests/icsspeed.test.ts
// Under node, not in tests/ui: there the clock stands still while a function runs.
const assert = require('assert'), esbuild = require('esbuild');
(async () => {
  const r = await esbuild.build({
    entryPoints: [__dirname + '/../src/ui/ts/icsfile.ts'], bundle: true, write: false, format: 'cjs', platform: 'node',
    // core.ts needs a browser; only its date helper is used here
    plugins: [{ name: 'core', setup(b:any) { b.onResolve({ filter: /^\.\/core$/ }, () => ({ path: 'core', namespace: 'stub' })); b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const offsetIso = (d) => d.toISOString()' })); } }],
  });
  const m:any = { exports: {} }; new Function('module', 'exports', r.outputFiles[0].text)(m, m.exports);
  const cal = (l:string[]) => ['BEGIN:VCALENDAR', ...l, 'END:VCALENDAR', ''].join('\r\n');
  const ev = (uid:any, ...l:string[]) => ['BEGIN:VEVENT', 'UID:' + uid, 'SUMMARY:Meeting', ...l, 'DURATION:PT1H', 'END:VEVENT'].join('\r\n');
  const read = (text:string, id = 'L') => m.exports.readIcs(text, { id }, new Date(2026, 11, 1), new Date(2027, 0, 1));
  const quick = (name:string, limit:number, fn:() => any[], count:number) => { const t = performance.now(), n = fn().length, ms = Math.round(performance.now() - t); assert.strictEqual(n, count, name); assert(ms < limit, `${name}: ${ms} ms`); console.log(`${name}: ${ms} ms`); };
  const many = cal([...Array(12000)].map((_, k) => ev(k, `DTSTART:2026${String(1 + (k % 12)).padStart(2, '0')}10T090000`)));
  quick('12,000 events', 3000, () => read(many), 1000);
  quick('another period of the same file', 500, () => read(many), 1000);
  const zone = many.replace(/DTSTART:/g, 'DTSTART;TZID=America/New_York:');
  quick('12,000 events in a zone the file does not describe', 3000, () => read(zone, 'Z'), 1000);
  quick('100 daily events since 2005', 3000, () => read(cal([...Array(100)].map((_, k) => ev(k, 'DTSTART:20050101T090000', 'RRULE:FREQ=DAILY'))), 'D'), 3100);
  quick('rules that never match', 3000, () => read(cal(['FREQ=DAILY;INTERVAL=7;BYDAY=MO', 'FREQ=DAILY;BYMONTH=2;BYMONTHDAY=30', 'FREQ=WEEKLY;BYMONTH=2;BYMONTHDAY=30', 'FREQ=HOURLY;BYMONTH=2;BYMONTHDAY=30'].map((x, k) => ev(k, 'DTSTART:20200101T090000', 'RRULE:' + x))), 'N'), 0);
  console.log('icsspeed: all checks passed');
})();
