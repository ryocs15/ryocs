// lang: en,tr
// Focus rounds keep their own length, today's weather in the morning summary, search with a dotted capital I, title-only event edits, sunrise in another zone
const { equal, q, wait } = RT;
const f0 = window.fetch,
  notices: any[] = [],
  edits: any[] = [];
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/notify') notices.push(JSON.parse(a.body));
  else if (p === '/api/calendar/edit') edits.push(JSON.parse(a.body));
  else return f0(p, a);
  return { json: async () => ({ status: 'ok' }) };
};
const today = R.dayStr(new Date());

// a round in progress keeps its length when the settings change, paused or running
{
  const s = R.S.settings;
  s.focusAuto = false;
  s.workMinutes = 25;
  s.breakMinutes = 5;
  const fresh = () => R.set({ focusRound: { mod: 'calisma', kalan: 1500, bitis: 0 } });
  const change = (key: 'workMinutes' | 'breakMinutes', v: number) => {
    s[key] = v;
    R.AFTER_CHANGE[key]!(v);
  };
  fresh();
  q('#focusStart').click();
  R.focusRound.bitis = Date.now() + 720e3;
  R.drawFocus(); // the next second
  q('#focusStart').click();
  change('breakMinutes', 10);
  equal('paused, the break changes', R.focusRound.kalan, 720);
  change('workMinutes', 50);
  equal('paused, the work length changes', R.focusRound.kalan, 720);
  equal('kept for a restart', JSON.parse(localStorage[STORAGE.focusRound]).min, 25);
  R.initFocus();
  R.S.focusLog = [];
  R.S.focusDays[today] = 0;
  R.focusRound.bitis = Date.now() - 1000;
  R.drawFocus();
  equal('the minutes of that round are logged', R.S.focusLog[0].minutes, 25);
  equal('and counted today', / 25 /.test(q('#focusExtra').textContent), true);
  equal('the next round has the new length', [R.focusRound.mod, R.focusRound.kalan], ['mola', 600]);
  change('breakMinutes', 7);
  equal('a break not started takes the new length', [R.focusRound.mod, R.focusRound.kalan], ['mola', 420]);
  fresh();
  change('workMinutes', 30);
  equal('a work round not started too', R.focusRound.kalan, 1800);
  R.set({ focusRound: { mod: 'mola', uzun: 1, kalan: 300, bitis: 0, min: 15 } });
  s.longBreak = 20;
  R.AFTER_CHANGE.longBreak!(20);
  equal('a paused long break stays', R.focusRound.kalan, 300);
  R.set({ focusRound: { mod: 'mola', kalan: 300, bitis: 0 } });
  q('#setWork').value = '40';
  q('#setWork').dispatchEvent(new Event('change'));
  equal('the settings window: a break stays a break', [R.focusRound.mod, R.focusRound.kalan], ['mola', 300]);
}

// "istanbul" finds "İstanbul" in every language, and the text keeps its length
R.S.todos = [{ text: 'İstanbul gezisi', done: false }];
equal('fold', [R.fold('İSTANBUL'), R.fold('İstanbul').length], ['istanbul', 8]);
equal('search: found', JSON.stringify(R.findAll('istanbul')).includes('stanbul'), true);
q('#search').value = 'İstanbul';
equal('typed with a dotted capital I', R.matchesSearch('istanbul'), true);
q('#search').value = '';

// a new title sends no times; a new time keeps the length, however short
{
  const ev = {
    id: 'a',
    _t: 'primary',
    summary: 'Pill',
    start: { dateTime: '2026-12-28T09:00:00+03:00' },
    end: { dateTime: '2026-12-28T09:05:00+03:00' },
  } as any;
  R.set({ askForm: async (_t: any, f: any) => ['New', f[1].v, f[2].v] });
  await R.editEvent(ev);
  equal('title only', [edits[0].summary, edits[0].start, edits[0].end], ['New', undefined, undefined]);
  R.set({ askForm: async (_t: any, f: any) => ['New', f[1].v, '18:00'] });
  await R.editEvent(ev);
  equal('5 minutes stay', (+new Date(edits[1].end.dateTime) - +new Date(edits[1].start.dateTime)) / 6e4, 5);
  await R.editEvent({ ...ev, start: { date: '2026-12-28' }, end: { date: '2026-12-29' } });
  equal(
    'all day to a time: an hour',
    (+new Date(edits[2].end.dateTime) - +new Date(edits[2].start.dateTime)) / 6e4,
    60,
  );
}

// the morning summary: today's row of a forecast from yesterday; none for today: no weather
{
  const D0 = Date,
    at = new D0();
  at.setHours(8, 5, 0, 0);
  const shift = +at - D0.now();
  class D extends D0 {
    constructor(...a: any[]) {
      a.length ? super(...(a as [any])) : super(D0.now() + shift);
    }
    static now() {
      return D0.now() + shift;
    }
  }
  (window as any).Date = D;
  const day = (n: number) => {
    const d = new D();
    d.setDate(d.getDate() + n);
    return R.dayStr(d);
  };
  const w0 = R.weatherData;
  const send = async (time: string[]) => {
    const w = JSON.parse(JSON.stringify(w0));
    delete w.utc_offset_seconds;
    w.current.temperature_2m = 27;
    Object.assign(w.daily, {
      time,
      temperature_2m_max: [31, 12],
      temperature_2m_min: [20, 4],
      precipitation_probability_max: [0, 90],
    });
    R.set({ weatherData: w });
    R.S.settings.morningSummary = true;
    R.S.summaryDay = '';
    notices.length = 0;
    R.showSummary();
    await wait(50);
    return notices[0].text + notices[0].text2;
  };
  const has = (t: string) => [t.includes('12° / 4°'), t.includes('31°'), t.includes('27°')];
  equal('forecast from yesterday', has(await send([day(-1), day(0)])), [true, false, false]);
  equal('forecast from today', has(await send([day(0), day(1)])), [false, true, true]);
  equal('no day of it is today', has(await send([day(-3), day(-2)])), [false, false, false]);
  (window as any).Date = D0;
  R.set({ weatherData: w0 });
}

// sunrise in a place 3 hours behind this PC: its real moment counts
{
  const w0 = R.weatherData,
    off = -new Date().getTimezoneOffset() * 60 - 3 * 3600,
    there = (h: number) => new Date(Date.now() + h * 36e5 + off * 1e3).toISOString().slice(0, 16);
  const night = (rise: number, set: number) => {
    const w = JSON.parse(JSON.stringify(w0));
    w.utc_offset_seconds = off;
    // the day of the place, whatever the hour the test runs
    w.daily.sunrise = [there(0).slice(0, 10) + there(rise).slice(10)];
    w.daily.sunset = [there(0).slice(0, 10) + there(set).slice(10)];
    R.set({ weatherData: w });
    return R.isNight();
  };
  const hour = +there(0).slice(11, 13);
  if (hour < 22) equal('before the sunrise there', night(1, 1.5), true);
  if (hour > 1) equal('after the sunset there', night(-1.5, -1), true);
  if (hour > 1 && hour < 22) equal('day there', night(-1, 1), false);
  R.set({ weatherData: w0 });
}
