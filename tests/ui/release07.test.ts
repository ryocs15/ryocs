// lang: en
// time: 25000
// 0.7–0.8: reminders from the next 6 months, editing events, focus history, first-run tips, settings search, shortcut choice
const { equal, truthy, q, wait } = RT;
const f0 = window.fetch,
  notices: any = [],
  edits: any = [],
  shortcuts: any = [];
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/notify') {
    notices.push(JSON.parse(a.body));
    return { json: async () => ({ status: 'ok' }) };
  }
  if (p === '/api/calendar/edit') {
    edits.push(JSON.parse(a.body));
    return { json: async () => ({ status: 'ok' }) };
  }
  if (p === '/api/shortcut') {
    const b = JSON.parse(a.body);
    shortcuts.push(b);
    return {
      json: async () => ({
        status: 'ok',
        data: b.i == null ? null : ['Win+Ctrl+R', 'Win+Alt+Y', 'Ctrl+Alt+Shift+R', 'Ctrl+Alt+Space'][b.i],
      }),
    };
  }
  if (p === '/api/config' && !a?.method)
    return {
      json: async () => ({
        status: 'ok',
        data: {
          city: 'Köyceğiz',
          shortcut: 'Win+Alt+Y',
          shortcuts: ['Win+Ctrl+R', 'Win+Alt+Y', 'Ctrl+Alt+Shift+R', 'Ctrl+Alt+Space'],
          google: 'no_credentials',
          spotify: 'no_credentials',
          version: '0.7.0',
        },
      }),
    };
  if (p === '/api/state' && a?.method === 'POST') return { json: async () => ({ status: 'ok' }) };
  return f0(p, a);
};
document.querySelectorAll('dialog[open]').forEach((d) => d.close());

// 0.7.1 an event in 5 minutes is reminded even when the calendar shows another month
R.set({
  upcoming: [
    {
      id: 'r1',
      summary: 'Dentist',
      start: { dateTime: new Date(Date.now() + 5 * 6e4).toISOString() },
      end: { dateTime: new Date(Date.now() + 65 * 6e4).toISOString() },
      _t: 'primary',
    },
  ],
});
R.set({ viewDate: new Date(2030, 0, 1) });
notices.length = 0;
R.remind();
await wait(50);
truthy(
  'reminder from the 6-month list',
  notices.some((b: any) => b.title === 'Upcoming event' && b.text.startsWith('Dentist')),
);
R.set({ viewDate: new Date() });
R.viewDate.setHours(0, 0, 0, 0);
R.set({ upcoming: [] });

// 0.8.1 editing events: the duration is kept, all-day spans keep their length, a series changes its title only
const edit = async (e: any, set: any) => {
  const s = R.editEvent(e);
  await wait(150);
  for (const [k, v] of Object.entries(set)) q(`#ask [name=${k}]`).value = v;
  q('#ask form').requestSubmit();
  await s;
  await wait(50);
  return edits.at(-1);
};
const timed = {
  id: 'e1',
  _t: 'primary',
  summary: 'Meeting',
  start: { dateTime: '2026-11-17T18:00:00' },
  end: { dateTime: '2026-11-17T19:30:00' },
};
let g = await edit(timed, { a0: 'Meeting 2', a1: '2026-11-20' });
const b = new Date(2026, 10, 20, 18, 0);
equal('timed event moved, 90 min kept', g, {
  calendar: 'primary',
  id: 'e1',
  summary: 'Meeting 2',
  start: { dateTime: R.offsetIso(b), date: null },
  end: { dateTime: R.offsetIso(new Date(b.getTime() + 90 * 6e4)), date: null },
});
g = await edit(
  { id: 'e2', _t: 'primary', summary: 'Trip', start: { date: '2026-11-17' }, end: { date: '2026-11-20' } },
  { a1: '2026-12-01' },
);
equal(
  '3-day event keeps 3 days',
  [g.start, g.end],
  [
    { date: '2026-12-01', dateTime: null },
    { date: '2026-12-04', dateTime: null },
  ],
);
g = await edit(timed, { a2: '' });
equal(
  'timed → all day',
  [g.start, g.end],
  [
    { date: '2026-11-17', dateTime: null },
    { date: '2026-11-18', dateTime: null },
  ],
);
g = await edit(
  {
    id: 'e3_20261117',
    recurringEventId: 'e3',
    _t: 'primary',
    summary: 'Gym',
    start: { dateTime: '2026-11-17T07:00:00' },
    end: { dateTime: '2026-11-17T08:00:00' },
  },
  { a0: 'Gym (new)', a3: 'all' },
);
equal('series: title only, series id', g, { calendar: 'primary', id: 'e3', summary: 'Gym (new)' });

// 0.8.2 focus history by "working on" text
R.S.focusLog = [];
R.S.settings.focusTask = 'Thesis';
R.set({ focusRound: { mod: 'calisma', kalan: 0, bitis: Date.now() - 1000 } });
R.drawFocus();
equal(
  'finished round logged',
  R.S.focusLog.map((x: any) => [x.minutes, x.task]),
  [[25, 'Thesis']],
);
R.S.focusLog.push({ day: R.dayStr(new Date()), minutes: 50 });
truthy(
  'weekly breakdown',
  R.drawFocusTopics().includes('Thesis') &&
    R.drawFocusTopics().includes('25 min') &&
    R.drawFocusTopics().includes('No note'),
);
R.S.focusLog = [{ day: '2000-01-01', minutes: 25 }];
equal('older than a week not shown', R.drawFocusTopics(), '');
R.set({ focusRound: { mod: 'calisma', kalan: R.focusSeconds('calisma'), bitis: 0 } });

// 0.8.4 tips once
document.querySelectorAll('dialog[open]').forEach((d) => d.close());
delete R.S.settings.tipsShown;
R.showTour();
await wait(100);
equal(
  'tips shown',
  [q('#ask h1')?.textContent, q('#ask').querySelectorAll('.tips li').length, R.S.settings.tipsShown],
  ['A few tips', 4, 1],
);
q('#ask [data-close]').click();
await wait(300);
R.showTour();
await wait(100);
truthy('tips only once', !q('#ask').open);

// 0.8.5 settings search
R.openSettings();
await wait(300);
const search = (v: any) => {
  q('#settingsSearch').value = v;
  q('#settingsSearch').dispatchEvent(new Event('input'));
};
const shown = () =>
  [...document.querySelectorAll('.settingsPart:not([hidden]) .setRow:not(.searchHidden)')].map((r) =>
    r.textContent.trim().slice(0, 19),
  );
search('backup');
equal(
  'search: matching rows from every category',
  [q('#settingsHead').textContent, shown()],
  ['Search results', ['Layout backupscard ', 'Restore from backup', 'Backup folderOpen f']],
);
RT.truthy(
  'search: section headings give way to category names',
  [...document.querySelectorAll('.settingsPart.settingsFound>h3')].every((h) => !h.offsetParent) &&
    getComputedStyle(q('.settingsPart.settingsFound:not([hidden])'), '::before').content.includes('Cards'),
);
const tilesShown = () =>
  ['setLooks', 'setMyLooks', 'setStyle', 'setThemeBase', 'setThemeOthers', 'setThemeOwn'].filter(
    (id) => (q('#' + id) as HTMLElement).offsetParent,
  );
search('blueprint');
equal('search: a look by its name', [q('#settingsHead').textContent, tilesShown()], ['Search results', ['setLooks']]);
search('glass');
equal('search: a style by its name', tilesShown(), ['setStyle']);
search('my looks');
equal('search: tiles by their heading', tilesShown(), ['setMyLooks']);
search('my themes');
equal('search: themes too', tilesShown(), ['setThemeOwn']);
search('backup');
equal('search: tiles that do not match are hidden', tilesShown(), []);
search('zzqx');
equal('search: nothing found', [q('#settingsHead').textContent, shown()], ['No results', []]);
q('.settingsNav [data-b="genel"]').click();
await wait(50);
equal(
  'category click ends the search',
  [
    q('#settingsSearch').value,
    !!document.querySelector('#settings .searchHidden'),
    q('#settingsHead').textContent.trim(),
  ],
  ['', false, 'System'],
);

// 0.8.7 shortcut choice
await R.drawSettings();
await wait(100);
equal(
  'shortcut list',
  [[...q('#setHotkey').options].map((o) => o.textContent), q('#setHotkey').value],
  [['Win+Ctrl+R', 'Win+Alt+Y', 'Ctrl+Alt+Shift+R', 'Ctrl+Alt+Space', 'Off'], '1'],
);
q('#setHotkey').value = '3';
q('#setHotkey').dispatchEvent(new Event('change'));
await wait(100);
equal('shortcut changed', [shortcuts.at(-1), R.S.settings.shortcut], [{ i: 3 }, 3]);
q('#setHotkey').value = 'off';
q('#setHotkey').dispatchEvent(new Event('change'));
await wait(100);
equal('shortcut off', [shortcuts.at(-1), R.S.settings.shortcut], [{ i: null }, 'off']);
