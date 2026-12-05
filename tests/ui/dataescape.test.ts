// A data file can come from an import or from OneDrive: numbers and colours in it must never become page markup
// (a script in the page has the key that starts programs through /api/apps/open)
const { equal } = RT;
const bad = '"><b id=pwn></b>',
  today = R.dayStr(new Date());
const n = R.normal({
  focusDays: { [today]: bad, '2026-01-01': 3 },
  doneDays: { [today]: bad },
  apps: [{ name: 'a', path: 'C:\\a.exe', opens: bad, lastOpened: bad }],
  todos: [{ text: 't' }],
  settings: {
    dailyGoal: bad,
    workMinutes: bad,
    breakMinutes: 50,
    mailCount: bad,
    accent: bad,
    eventStyles: { byKind: { diger: { color: bad, icon: '★' } }, byEvent: { e1: { color: '#336699' } } },
  },
});
equal(
  'counts are numbers or gone',
  [n.focusDays[today], n.doneDays[today], n.apps[0].opens, n.apps[0].lastOpened],
  [undefined, undefined, undefined, undefined],
);
equal(
  'number settings are numbers or gone',
  [n.settings.dailyGoal, n.settings.workMinutes, n.settings.breakMinutes, n.settings.mailCount],
  [undefined, undefined, 50, undefined],
);
equal(
  'colours are #rrggbb or gone',
  [n.settings.accent, n.settings.eventStyles.byKind.diger, n.settings.eventStyles.byEvent.e1],
  [undefined, { icon: '★' }, { color: '#336699' }],
);
// and where they are drawn, a value that slipped past is shown as text
const S0 = R.S;
R.setS({
  ...n,
  focusDays: { [today]: bad },
  doneDays: { [today]: bad },
  apps: [{ name: 'a', path: 'C:\\a.exe', opens: bad, lastOpened: 1 }],
  settings: {
    ...n.settings,
    dailyGoal: bad,
    workMinutes: bad,
    accent: bad,
    eventStyles: { byKind: { diger: { color: bad, icon: bad } } },
  },
});
R.drawFocus();
R.drawFocusStats();
R.drawApps();
R.drawTaskExtra();
R.openSettings();
R.cardSettings('odak');
await RT.wait(300);
equal('nothing from the file became markup', document.getElementById('pwn'), null);
for (const d of document.querySelectorAll('dialog[open]')) (d as HTMLDialogElement).close();
R.setS(S0);
