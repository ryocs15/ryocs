// lang: en
// Every menu: sections as in the spec, no action lost
const { equal, truthy } = RT;
const flat = (items: any) =>
  items.filter((o: any) => o && typeof o !== 'string').flatMap((o: any) => (Array.isArray(o[1]) ? flat(o[1]) : [o[0]]));
const headers = (items: any) => items.filter((o: any) => typeof o === 'string');
R.clockMenu(10, 10);
equal('clock: headers', headers(R.lastMenu()), [L('View'), L('Tools'), L('Card')]);
const mod = R.lastMenu().find((o) => o?.[0] === L('Style'))[1];
truthy('clock: 17 models in the Model submenu', mod.filter((o: any) => o && typeof o !== 'string').length === 17);
equal('clock: model headers', headers(mod), [L('Plain styles'), L('Win7 dials')]);
equal('clock: one model selected', mod.filter((o: any) => o?.[2] === 'sel').length, 1);
truthy('clock: no check prefix', !flat(mod).some((t: any) => t.startsWith('✓')));
truthy(
  'clock: nothing lost',
  ['Alarms…', 'Countdowns…', 'Clock settings…', 'Close card', 'Hide second hand'].every((t) =>
    flat(R.lastMenu()).includes(t),
  ),
);
// empty space of a card
const emptySpace = (k: any) => {
  document
    .querySelector(`main [data-card=${k}]`)
    .dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 5, clientY: 5 }));
  return R.lastMenu();
};
let o = emptySpace('haber');
equal('news empty: headers', headers(o), [L('Card'), L('News')]);
truthy(
  'news empty: 2 actions kept',
  [L('Mark all as read')].every((t) => flat(o).includes(t)) &&
    flat(o).some((t: any) => t.startsWith('Saved for later')),
);
o = emptySpace('ekran');
equal('screen empty: headers', headers(o), [L('Card'), L('Screen time')]);
truthy('screen empty: delete data kept', flat(o).includes('Delete measured data…'));
R.S.settings.hiddenPrograms = ['a.exe'];
o = emptySpace('ekran');
delete R.S.settings.hiddenPrograms;
truthy(
  'screen empty: hidden programs submenu',
  o.some((t) => Array.isArray(t?.[1]) && t[0].startsWith('Hidden programs')),
);
truthy(
  'hidden programs submenu label has no ellipsis',
  o.some((t) => Array.isArray(t?.[1]) && t[0] === 'Hidden programs (1)'),
);
truthy('card section items', R.cardMenuItems('saat').length >= 4 && R.cardSubmenu('saat')[0] === L('Card'));

// Item menus: the old actions are all still there (content), then sections and the card submenu (structure)
const keepsAll = (name: any, items: any, old: any) =>
  truthy(
    name + ': no action lost',
    old.every((t: any) => flat(items).includes(t)),
  );
const endsWithCard = (name: any, items: any, k: any) => {
  const tail = items[items.length - 1];
  truthy(
    name + ': ends with the Card submenu',
    tail?.[0] === L('Card') &&
      Array.isArray(tail[1]) &&
      tail[1].length >= 4 &&
      flat(tail[1]).includes(R.cardMenuItems(k)[0][0]),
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
keepsAll('task with due', o, [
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
truthy('task: Reminder header with due', headers(o).includes(L('Reminder')));
truthy('task: Order header', headers(o).includes(L('Order')));
const pr = o.find((x) => x?.[0] === L('Priority'))?.[1];
equal('task: priority submenu', [pr?.length, pr?.map((x: any) => x[2])], [3, ['', '', 'sel']]);
endsWithCard('task', o, 'gorevler');
R.taskMenu(1, 1, 0);
o = R.lastMenu();
keepsAll('task without due', o, [
  'Complete',
  'Edit…',
  'Add subtask…',
  'Normal',
  'Important',
  'Urgent',
  'Move down',
  'Delete',
]);
truthy('task: no Reminder header without due', !headers(o).includes(L('Reminder')));
R.taskMenu(1, 1, 2);
truthy(
  'task: done with due, lone Remove has no header',
  !headers(R.lastMenu()).includes(L('Reminder')) && flat(R.lastMenu()).includes('Remove reminder'),
);
R.S.todos = t0;
// habit
R.S.habits = [{ name: 'h', days: {} }];
R.habitMenu(1, 1, 0);
o = R.lastMenu();
keepsAll('habit', o, ['Rename…', 'Delete']);
endsWithCard('habit', o, 'gorevler');
// note
const n0 = R.S.noteList;
R.S.noteList = [
  { name: '1', text: '- [x] a' },
  { name: '2', text: 'b' },
  { name: '3', text: 'c' },
];
R.noteMenu(1, 1, 1);
o = R.lastMenu();
keepsAll('note', o, ['Rename…', 'Copy to clipboard', 'Move left', 'Move right', 'Delete']);
truthy('note: Order header', headers(o).includes(L('Order')));
endsWithCard('note', o, 'notlar');
R.noteMenu(1, 1, 0);
keepsAll('note with checked', R.lastMenu(), ['Clear checked items']);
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
keepsAll('app', o, ['Open', 'Open as administrator', 'Rename…', 'Move left', 'Move right', 'Remove']);
truthy('app: separator before Rename', o[o.findIndex((x) => x?.[0] === 'Rename…') - 1] === null);
truthy('app: Order header', headers(o).includes(L('Order')));
endsWithCard('app', o, 'uygulamalar');
R.S.apps = u0;
// news: 2 sources flat, 3 as a submenu
const saved0 = R.S.savedNews;
R.S.savedNews = [{ title: 'x', link: 'https://x.com', source: 'K', t: 1 }];
const story = (n: any) => ({
  b: 'H',
  l: 'https://ornek.com/1',
  k: 'Src',
  d: [...Array(n)].map((_, i) => ({ k: 'S' + i, l: 'https://ornek.com/s' + i })),
});
R.newsMenu(1, 1, story(2));
o = R.lastMenu();
keepsAll('news 2 sources', o, [
  'Save for later',
  'Copy link',
  'Open at S0',
  'Open at S1',
  L('Saved for later') + ' (1)…',
]);
truthy(
  'news: hide source kept',
  flat(o).some((t: any) => t.startsWith('Src')),
);
truthy(
  'news 2 sources: flat under the header',
  headers(o).includes(L('Open at source')) && o.some((x) => x?.[0] === 'Open at S1' && typeof x[1] === 'function'),
);
endsWithCard('news', o, 'haber');
R.newsMenu(1, 1, story(3));
o = R.lastMenu();
truthy(
  'news 3 sources: submenu',
  o.find((x) => x?.[0] === L('Open at source'))?.[1]?.length === 3 && !headers(o).includes(L('Open at source')),
);
keepsAll('news 3 sources', o, ['S0', 'S1', 'S2']);
equal(
  'news 3 sources: submenu items show only the source',
  o.find((x) => x?.[0] === L('Open at source'))[1].map((x: any) => x[0]),
  ['S0', 'S1', 'S2'],
);
R.S.savedNews = saved0;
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
keepsAll('clipboard', o, ['Pin', 'Delete', 'Add as task', 'Add to note']);
truthy('clipboard: Send header', headers(o).includes(L('Send to')));
endsWithCard('clipboard', o, 'pano');
R.clipboardMenu(1, 1, 'pinli');
keepsAll('clipboard pinned', R.lastMenu(), ['Unpin']);
R.set({ clipList: pl0 });
// mail
R.mailMenu(1, 1, { unread: true, id: '1', e: 'a' });
o = R.lastMenu();
keepsAll('mail', o, [L('Open in Gmail'), 'Mark as read', 'Archive']);
endsWithCard('mail', o, 'mail');
R.mailMenu(1, 1, { unread: false, id: '1', e: 'a' });
keepsAll('mail read', R.lastMenu(), ['Mark as unread']);
// screen time
const es = R.S.settings.programLimits,
  ea = R.S.settings.programNames;
R.screenTimeMenu(1, 1, 'a.exe');
o = R.lastMenu();
keepsAll('screen no limit', o, ['Set a daily limit…', 'Rename…', 'Hide from the list']);
truthy(
  'screen no limit: List header, no Limit header',
  headers(o).includes(L('List')) && !headers(o).includes(L('Limit')),
);
R.S.settings.programLimits = { 'a.exe': 30 };
R.S.settings.programNames = { 'A': 'a.exe' };
R.screenTimeMenu(1, 1, 'a.exe');
o = R.lastMenu();
keepsAll('screen with limit and renamed', o, [
  'Change daily limit…',
  'Remove limit',
  'Rename…',
  'Back to its own name',
  'Hide from the list',
]);
truthy('screen: Limit and List headers', headers(o).includes(L('Limit')) && headers(o).includes(L('List')));
endsWithCard('screen', o, 'ekran');
R.S.settings.programLimits = es;
R.S.settings.programNames = ea;
// plus menu
document.querySelector('#links [data-l="+"]')?.click();
o = R.lastMenu();
keepsAll('plus menu', o, ['Add task', 'Add event', 'Add important date', 'New note', 'Add quick link…']);
equal('plus menu: Add header', headers(o), [L('Add')]);
// spotify (devices answered by a stub)
const f0 = window.fetch;
let devices: any = [];
(window as any).fetch = async (p: any, a: any) =>
  p === '/api/spotify/devices' ? { json: async () => ({ status: 'ok', data: { devices: devices } }) } : f0(p, a);
R.setSpotifyConnected(true); // as after an answer of Spotify
R.setMusicSource('spotify');
const sp0 = R.spState;
R.set({ spState: { shuffle: false, repeat: 'off', url: 'https://open.spotify.com/x' } });
await R.spMenu(1, 1);
o = R.lastMenu();
keepsAll('spotify no devices', o, ['Shuffle', 'Repeat the list', 'Open in Spotify']);
truthy(
  'spotify: Playback header, no Device header',
  headers(o).includes(L('Playback')) && !headers(o).includes(L('Device')),
);
endsWithCard('spotify', o, 'spotify');
devices = [{ id: 'd2', name: 'Phone', is_active: false }];
await R.spMenu(1, 1);
o = R.lastMenu();
keepsAll('spotify 1 device', o, ['Play on Phone']);
truthy('spotify: no Device header over a single device', !headers(o).includes(L('Device')));
devices = [...devices, { id: 'd3', name: 'Tablet', is_active: false }];
await R.spMenu(1, 1);
o = R.lastMenu();
keepsAll('spotify 2 devices', o, ['Play on Phone', 'Play on Tablet']);
truthy('spotify: Device header with 2 devices', headers(o).includes(L('Device')));
(window as any).fetch = f0;
R.set({ spState: sp0 });
