// lang: tr
// 1.1.6 weather: current icon, rain timing, yesterday, air quality, a day's hours, morning alert, evening note
const { equal, truthy, q, wait } = RT;
const notices: any = [];
const f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/notify') {
    notices.push(JSON.parse(a.body));
    return { json: async () => ({ status: 'ok' }) };
  }
  return f0(p, a);
};
await wait(300);
const copy = () => JSON.parse(JSON.stringify(R.weatherData)),
  hourAt = (h: any) => {
    const d = new Date();
    d.setMinutes(0, 0, 0);
    d.setHours(d.getHours() + h);
    return R.dayStr(d) + 'T' + R.pad2(d.getHours()) + ':00';
  };
// 48 hours from now: dry, then rain from +3 h
const draw = (w: any) => {
  R.set({ weatherData: w });
  R.set({ weatherCity: '' });
  R.set({ weatherDay: null });
  R.S.settings.threeDayWeather = false;
  R.drawWeather();
};
const w = copy();
w.current.time = hourAt(0);
w.current.precipitation = 0;
w.current.temperature_2m = 12;
w.current.is_day = 0;
w.current.weather_code = 0;
w.yesterday = 16;
w.hourly = { time: [], temperature_2m: [], precipitation_probability: [], weather_code: [], is_day: [] };
const g0 = new Date();
g0.setHours(0, 0, 0, 0);
for (let h = 0; h < 24 * 7; h++) {
  const d = new Date(+g0 + h * 36e5);
  w.hourly.time.push(R.dayStr(d) + 'T' + R.pad2(d.getHours()) + ':00');
  w.hourly.temperature_2m.push(h);
  const hoursAhead = (+d - Date.now()) / 36e5;
  w.hourly.precipitation_probability.push(hoursAhead >= 2.5 && hoursAhead < 6 ? 80 : 0);
  w.hourly.weather_code.push(hoursAhead >= 2.5 && hoursAhead < 6 ? 63 : 1);
  w.hourly.is_day.push(1);
}
w.air_quality = { european_aqi: 35, pm2_5: 12.4, grass_pollen: 22, birch_pollen: 3 };
draw(w);
truthy('current icon: moon at night', !!q('#weather .now>svg.hi-moon'));
const note = q('#weather .wxNote')?.textContent || '';
truthy('rain starts', /^Yağmur \S+ civarı başlıyor/.test(note));
truthy('yesterday', note.endsWith('Dünden 4° daha soğuk'));
// raining now: when it stops
w.current.precipitation = 1.2;
w.hourly.precipitation_probability = w.hourly.precipitation_probability.map((v: any, k: any) =>
  new Date(w.hourly.time[k]) < new Date(Date.now() + 2.5 * 36e5) ? 90 : 10,
);
draw(w);
truthy('rain stops', /^Yağış \S+ civarı diniyor/.test(q('#weather .wxNote').textContent));
{
  const pp = w.hourly.precipitation_probability,
    wc = w.hourly.weather_code,
    i = w.hourly.time.findIndex((x: any) => x.slice(0, 13) >= R.placeTime(w));
  w.current.precipitation = 0;
  w.hourly.precipitation_probability = pp.map((v: any, k: any) => (k === i ? 70 : 0));
  w.hourly.weather_code = wc.map((v: any, k: any) => (k === i ? 61 : 1));
  draw(w);
  truthy('rain within this hour: soon', q('#weather .wxNote').textContent.startsWith('Yağmur yakında başlıyor'));
  w.hourly.precipitation_probability = pp;
  w.hourly.weather_code = wc;
  w.current.precipitation = 1.2;
}
w.yesterday = 12;
draw(w);
truthy('same as yesterday', q('#weather .wxNote').textContent.endsWith('Dünle aynı'));
delete w.yesterday;
w.current.precipitation = 0;
w.hourly.precipitation_probability = w.hourly.precipitation_probability.map(() => 0);
draw(w);
equal('nothing to say: no line', q('#weather .wxNote'), null);
// air quality and pollen (in the details block)
const extra = R.weatherExtra(w);
truthy(
  'air quality',
  extra.includes('<small>Hava kalitesi</small><b>Makul</b>') && extra.includes('PM2.5 12 µg/m³ · polen: çimen (orta)'),
);
truthy('pollen shown when moderate', extra.includes('<small>Polen</small><b>orta</b>'));
truthy('no data: no block', !R.weatherExtra({ ...w, air_quality: null }).includes('Hava kalitesi'));
equal('index names', [R.aqiName(10), R.aqiName(55), R.aqiName(120)], ['İyi', 'Orta', 'Aşırı kötü']);
// a day's hours: the 7-day row and the 3-day strip open it, the same day again closes it
for (const x of document.querySelectorAll('dialog[open]')) x.close(); // the welcome dialog makes the page inert
q('#weather').style.minHeight = '1100px';
draw(w);
await wait(300);
const row = q('#weather .wx7 [data-g7="2"]');
truthy('7-day row is a button', row?.getAttribute('role') === 'button');
row.click();
await wait(50);
const dayHours = q('#weather .hourly.dayHours');
equal(
  'day hours',
  [!!dayHours, dayHours?.querySelector('small').textContent, dayHours?.querySelectorAll(':scope>div').length],
  [true, new Date(w.daily.time[2] + 'T00:00').toLocaleDateString(LOC, { weekday: 'short' }), 6],
);
equal(
  'focus stays on the row, it says pressed',
  [
    (document.activeElement as any)?.dataset.g7,
    (document.activeElement as any)?.closest('.wx7') != null,
    q('#weather .wx7 [data-g7="2"]').getAttribute('aria-pressed'),
    q('#weather .wx7 [data-g7="3"]').getAttribute('aria-pressed'),
  ],
  ['2', true, 'true', 'false'],
);
equal(
  'buttons: none pressed, row marked',
  [
    [...q('#weather').querySelectorAll('[data-hg]')].map((b) => b.getAttribute('aria-pressed')),
    q('#weather .wx7 [data-g7="2"]').classList.contains('sel'),
  ],
  [['false', 'false'], true],
);
q('#weather .wx7 [data-g7="2"]').click();
await wait(50);
truthy('same day again: back', !q('#weather .dayHours') && !!q('#weather .hourly'));
q('#weather .wx7 [data-g7="3"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
await wait(50);
truthy('keyboard opens it', !!q('#weather .dayHours'));
q('#weather [data-hg="1"]').click();
await wait(50);
truthy('3 days: strip back', !!q('#weather .hourly.daily') && !q('#weather .dayHours'));
q('#weather .hourly.daily [data-g7="1"]').click();
await wait(50);
truthy('3-day strip opens a day', !!q('#weather .dayHours'));
equal('strip gone: focus on "3 days"', (document.activeElement as any)?.dataset.hg, '1');
R.set({ weatherDay: { k: 'baska', g: w.daily.time[1] } });
draw(w);
R.set({ weatherDay: { k: 'baska', g: w.daily.time[1] } });
R.drawWeather();
truthy('another city: dropped', !q('#weather .dayHours'));
// morning alert and evening note (the clock is moved for the test)
const getHours0 = Date.prototype.getHours,
  setHour = (h: any) =>
    (Date.prototype.getHours = function () {
      return h;
    });
const u = copy();
u.daily.time[0] = R.dayStr(new Date());
u.daily.weather_code[0] = 95;
u.daily.wind_gusts_10m_max = [72];
u.daily.temperature_2m_max[0] = 36;
u.daily.precipitation_probability_max[0] = 10;
u.daily.temperature_2m_min[0] = 8;
u.air_quality = { european_aqi: 70 };
u.unit = 'c';
R.set({ weatherData: u });
R.S.settings.weatherAlert = true;
R.S.weatherAlertDay = '';
setHour(8);
notices.length = 0;
R.warnWeather();
equal(
  'morning alert',
  notices[0]?.text,
  'Bugün gök gürültülü fırtına, kuvvetli rüzgâr (72 km/sa), aşırı sıcak (en yüksek 36°), hava kalitesi kötü.',
);
R.warnWeather();
equal('once a day', notices.length, 1);
u.daily.weather_code[1] = 61;
u.daily.temperature_2m_max[1] = 14.4;
u.daily.temperature_2m_min[1] = 7.6;
u.daily.precipitation_probability_max[1] = 70;
R.S.settings.eveningWeather = true;
R.S.eveningWeatherDay = '';
setHour(17);
R.eveningWeather();
equal('evening: not before 18', notices.length, 1);
setHour(19);
R.eveningWeather();
R.eveningWeather();
equal(
  'evening note once',
  [notices.length, notices[1]?.title, notices[1]?.text],
  [2, 'Yarın · ' + u.city, 'Hafif yağmur, 14° / 8°, yağış %70.'],
);
R.S.eveningWeatherDay = '';
R.S.settings.eveningWeather = false;
R.eveningWeather();
equal('evening note off', notices.length, 2);
Date.prototype.getHours = getHours0;

// a block ending at the bottom of the card extra keeps its shadow and focus ring: the extra clips 14px outside its box, not at the edge
{
  const c = getComputedStyle(q('[data-card=hava] .extra'));
  equal('extra keeps shadows of its last block', [c.overflowY, c.overflowClipMargin], ['clip', '14px']);
}
