// dil: en
// Every menu: sections as in the spec, no action lost
const { esit, dogru } = RT;
const duz = (og: any) =>
  og.filter((o: any) => o && typeof o !== 'string').flatMap((o: any) => (Array.isArray(o[1]) ? duz(o[1]) : [o[0]]));
const bas = (og: any) => og.filter((o: any) => typeof o === 'string');
R.clockMenu(10, 10);
esit('clock: headers', bas(R.lastMenu()), [L('View'), L('Tools'), L('Card')]);
const mod = R.lastMenu().find((o) => o?.[0] === L('Style'))[1];
dogru('clock: 17 models in the Model submenu', mod.filter((o: any) => o && typeof o !== 'string').length === 17);
esit('clock: model headers', bas(mod), [L('Plain styles'), L('Win7 dials')]);
esit('clock: one model selected', mod.filter((o: any) => o?.[2] === 'sec').length, 1);
dogru('clock: no check prefix', !duz(mod).some((t: any) => t.startsWith('✓')));
dogru(
  'clock: nothing lost',
  ['Alarms…', 'Countdowns…', 'Clock settings…', 'Close card', 'Hide second hand'].every((t) =>
    duz(R.lastMenu()).includes(t),
  ),
);
// empty space of a card
const bos = (k: any) => {
  document
    .querySelector(`main [data-kart=${k}]`)
    .dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 5, clientY: 5 }));
  return R.lastMenu();
};
let o = bos('haber');
esit('news empty: headers', bas(o), [L('Card'), L('News')]);
dogru(
  'news empty: 2 actions kept',
  [L('Mark all as read')].every((t) => duz(o).includes(t)) && duz(o).some((t: any) => t.startsWith('Saved for later')),
);
o = bos('ekran');
esit('screen empty: headers', bas(o), [L('Card'), L('Screen time')]);
dogru('screen empty: delete data kept', duz(o).includes('Delete measured data…'));
R.S.settings.hiddenPrograms = ['a.exe'];
o = bos('ekran');
delete R.S.settings.hiddenPrograms;
dogru(
  'screen empty: hidden programs submenu',
  o.some((t) => Array.isArray(t?.[1]) && t[0].startsWith('Hidden programs')),
);
dogru(
  'hidden programs submenu label has no ellipsis',
  o.some((t) => Array.isArray(t?.[1]) && t[0] === 'Hidden programs (1)'),
);
dogru('card section items', R.cardMenuItems('saat').length >= 4 && R.cardSubmenu('saat')[0] === L('Card'));

// Item menus: the old actions are all still there (content), then sections and the card submenu (structure)
const hep = (ad: any, og: any, eski: any) =>
  dogru(
    ad + ': no action lost',
    eski.every((t: any) => duz(og).includes(t)),
  );
const sonKart = (ad: any, og: any, k: any) => {
  const z = og[og.length - 1];
  dogru(
    ad + ': ends with the Card submenu',
    z?.[0] === L('Card') && Array.isArray(z[1]) && z[1].length >= 4 && duz(z[1]).includes(R.cardMenuItems(k)[0][0]),
  );
};
// task
const t0 = R.S.todos;
R.S.todos = [
  { text: 'a', done: false },
  { text: 'b', done: false, due: '2099-01-01T10:00', priority: 2 },
  { text: 'c', done: true, due: '2099-01-01T10:00' },
];
R.taskMenu(1, 1, 1);
o = R.lastMenu();
hep('task with due', o, [
  'Complete',
  'Edit…',
  'Add subtask…',
  'Normal',
  'Important',
  'Urgent',
  'Move up',
  'Move down',
  'Snooze 1 hour',
  'Snooze until tomorrow',
  'Remove reminder',
  'Delete',
]);
dogru('task: Reminder header with due', bas(o).includes(L('Reminder')));
dogru('task: Order header', bas(o).includes(L('Order')));
const pr = o.find((x) => x?.[0] === L('Priority'))?.[1];
esit('task: priority submenu', [pr?.length, pr?.map((x: any) => x[2])], [3, ['', '', 'sec']]);
sonKart('task', o, 'gorevler');
R.taskMenu(1, 1, 0);
o = R.lastMenu();
hep('task without due', o, [
  'Complete',
  'Edit…',
  'Add subtask…',
  'Normal',
  'Important',
  'Urgent',
  'Move down',
  'Delete',
]);
dogru('task: no Reminder header without due', !bas(o).includes(L('Reminder')));
R.taskMenu(1, 1, 2);
dogru(
  'task: done with due, lone Remove has no header',
  !bas(R.lastMenu()).includes(L('Reminder')) && duz(R.lastMenu()).includes('Remove reminder'),
);
R.S.todos = t0;
// habit
R.S.habits = [{ name: 'h', days: {} }];
R.habitMenu(1, 1, 0);
o = R.lastMenu();
hep('habit', o, ['Rename…', 'Delete']);
sonKart('habit', o, 'gorevler');
// note
const n0 = R.S.noteList;
R.S.noteList = [
  { name: '1', text: '- [x] a' },
  { name: '2', text: 'b' },
  { name: '3', text: 'c' },
];
R.noteMenu(1, 1, 1);
o = R.lastMenu();
hep('note', o, ['Rename…', 'Copy to clipboard', 'Move left', 'Move right', 'Delete']);
dogru('note: Order header', bas(o).includes(L('Order')));
sonKart('note', o, 'notlar');
R.noteMenu(1, 1, 0);
hep('note with checked', R.lastMenu(), ['Clear checked items']);
R.S.noteList = n0;
// app
const u0 = R.S.apps;
R.S.apps = [
  { name: 'a', path: 'C:\a.exe' },
  { name: 'b', path: 'C:\b.exe' },
  { name: 'c', path: 'C:\c.exe' },
];
R.appMenu(1, 1, 1);
o = R.lastMenu();
hep('app', o, ['Open', 'Open as administrator', 'Rename…', 'Move left', 'Move right', 'Remove']);
dogru('app: separator before Rename', o[o.findIndex((x) => x?.[0] === 'Rename…') - 1] === null);
dogru('app: Order header', bas(o).includes(L('Order')));
sonKart('app', o, 'uygulamalar');
R.S.apps = u0;
// news: 2 sources flat, 3 as a submenu
const kay = R.S.savedNews;
R.S.savedNews = [{ title: 'x', link: 'https://x.com', source: 'K', t: 1 }];
const hh = (n: any) => ({
  b: 'H',
  l: 'https://ornek.com/1',
  k: 'Src',
  d: [...Array(n)].map((_, i) => ({ k: 'S' + i, l: 'https://ornek.com/s' + i })),
});
R.newsMenu(1, 1, hh(2));
o = R.lastMenu();
hep('news 2 sources', o, ['Save for later', 'Copy link', 'Open at S0', 'Open at S1', L('Saved for later') + ' (1)…']);
dogru(
  'news: hide source kept',
  duz(o).some((t: any) => t.startsWith('Src')),
);
dogru(
  'news 2 sources: flat under the header',
  bas(o).includes(L('Open at source')) && o.some((x) => x?.[0] === 'Open at S1' && typeof x[1] === 'function'),
);
sonKart('news', o, 'haber');
R.newsMenu(1, 1, hh(3));
o = R.lastMenu();
dogru(
  'news 3 sources: submenu',
  o.find((x) => x?.[0] === L('Open at source'))?.[1]?.length === 3 && !bas(o).includes(L('Open at source')),
);
hep('news 3 sources', o, ['S0', 'S1', 'S2']);
esit(
  'news 3 sources: submenu items show only the source',
  o.find((x) => x?.[0] === L('Open at source'))[1].map((x: any) => x[0]),
  ['S0', 'S1', 'S2'],
);
R.S.savedNews = kay;
// clipboard
const pl0 = R.clipList;
R.set({
  clipList: [
    { m: 'metin', t: 1, s: false },
    { m: 'pinli', t: 2, s: true },
  ],
});
R.clipboardMenu(1, 1, 'metin');
o = R.lastMenu();
hep('clipboard', o, ['Pin', 'Delete', 'Add as task', 'Add to note']);
dogru('clipboard: Send header', bas(o).includes(L('Send to')));
sonKart('clipboard', o, 'pano');
R.clipboardMenu(1, 1, 'pinli');
hep('clipboard pinned', R.lastMenu(), ['Unpin']);
R.set({ clipList: pl0 });
// mail
R.mailMenu(1, 1, { unread: true, id: '1', e: 'a' });
o = R.lastMenu();
hep('mail', o, [L('Open in Gmail'), 'Mark as read', 'Archive']);
sonKart('mail', o, 'mail');
R.mailMenu(1, 1, { unread: false, id: '1', e: 'a' });
hep('mail read', R.lastMenu(), ['Mark as unread']);
// screen time
const es = R.S.settings.programLimits,
  ea = R.S.settings.programNames;
R.screenTimeMenu(1, 1, 'a.exe');
o = R.lastMenu();
hep('screen no limit', o, ['Set a daily limit…', 'Rename…', 'Hide from the list']);
dogru('screen no limit: List header, no Limit header', bas(o).includes(L('List')) && !bas(o).includes(L('Limit')));
R.S.settings.programLimits = { 'a.exe': 30 };
R.S.settings.programNames = { 'A': 'a.exe' };
R.screenTimeMenu(1, 1, 'a.exe');
o = R.lastMenu();
hep('screen with limit and renamed', o, [
  'Change daily limit…',
  'Remove limit',
  'Rename…',
  'Back to its own name',
  'Hide from the list',
]);
dogru('screen: Limit and List headers', bas(o).includes(L('Limit')) && bas(o).includes(L('List')));
sonKart('screen', o, 'ekran');
R.S.settings.programLimits = es;
R.S.settings.programNames = ea;
// plus menu
document.querySelector('#linkler [data-l="+"]')?.click();
o = R.lastMenu();
hep('plus menu', o, ['Add task', 'Add event', 'Add important date', 'New note', 'Add quick link…']);
esit('plus menu: Add header', bas(o), [L('Add')]);
// spotify (devices answered by a stub)
const f0 = window.fetch;
let cihaz: any = [];
(window as any).fetch = async (p: any, a: any) =>
  p === '/api/spotify/devices' ? { json: async () => ({ status: 'ok', data: { devices: cihaz } }) } : f0(p, a);
const sp0 = R.spState;
R.set({ spState: { shuffle: false, repeat: 'off', url: 'https://open.spotify.com/x' } });
await R.spMenu(1, 1);
o = R.lastMenu();
hep('spotify no devices', o, ['Shuffle', 'Repeat the list', 'Open in Spotify']);
dogru('spotify: Playback header, no Device header', bas(o).includes(L('Playback')) && !bas(o).includes(L('Device')));
sonKart('spotify', o, 'spotify');
cihaz = [{ id: 'd2', name: 'Phone', is_active: false }];
await R.spMenu(1, 1);
o = R.lastMenu();
hep('spotify 1 device', o, ['Play on Phone']);
dogru('spotify: no Device header over a single device', !bas(o).includes(L('Device')));
cihaz = [...cihaz, { id: 'd3', name: 'Tablet', is_active: false }];
await R.spMenu(1, 1);
o = R.lastMenu();
hep('spotify 2 devices', o, ['Play on Phone', 'Play on Tablet']);
dogru('spotify: Device header with 2 devices', bas(o).includes(L('Device')));
(window as any).fetch = f0;
R.set({ spState: sp0 });
