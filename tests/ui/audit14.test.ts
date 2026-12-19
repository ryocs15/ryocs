// Audit of the theme project: half an emoji in a save, replacing data after a failed save, damaged task dates,
// messages under the PIN lock, the glass command over a picture, the mail badge
const { equal, truthy, q, wait } = RT;
const f0 = window.fetch;
let saves: any[] = [];
let calls: string[] = [];
let saveAnswer = 'ok';
(window as any).fetch = async (p: string, o: any) => {
  calls.push(p);
  if (p === '/api/state' && o?.method === 'POST') {
    saves.push(o.body);
    return { json: async () => ({ status: saveAnswer }) };
  }
  return f0(p as any, o);
};
const shown = () => q('#toast').matches(':popover-open');
const said = () => q('#toast span').textContent;

// a text cut in the middle of an emoji: the host's JSON reader refuses the half, and with it every save
R.S.todos.push({ text: ('a'.repeat(299) + '😀').slice(0, 300), done: false });
R.S.todos.push({ text: 'whole 😀', done: false });
await R.saveNow();
truthy('no half emoji is sent', !/\\ud[89a-f]/i.test(saves.at(-1)));
truthy('a whole emoji stays', saves.at(-1).includes('whole 😀'));

// data that could not be saved is not replaced
saveAnswer = 'disk full';
calls = [];
const before = R.S;
await R.replaceData('/api/import', { data: {} });
equal('import after a failed save: not sent', calls.includes('/api/import'), false);
truthy('the data stays', R.S === before);
truthy('the user is told', shown() && /disk full/.test(said()));
// the same for what reloads the page (a reload here would end this test without a result)
R.S.settings.layoutBackups = [{ name: 'A', t: 1, v: {} }];
R.drawPresets();
q('#setLayoutPick').value = '0';
await q('#setLayoutLoad').onclick();
q('#setLanguage').value = 'en';
await q('#setLanguage').onchange({ target: q('#setLanguage') });
truthy('no reload after a failed save', true);
saveAnswer = 'ok';

// a damaged date must not stop the panel from drawing
const n = R.normal({
  todos: [
    { text: 'a', due: 5, snoozedFrom: {} },
    { text: 'b', due: 'nonsense' },
    { text: 'c', due: '2026-12-19T10:00', snoozedFrom: '2026-12-18T10:00', repeat: 'day' },
  ],
});
equal('only the damaged dates go', n.todos, [
  { text: 'a' },
  { text: 'b' },
  { text: 'c', due: '2026-12-19T10:00', snoozedFrom: '2026-12-18T10:00', repeat: 'day' },
]);

// the glass command says why nothing changes, like the switch in Settings
const glass = () => R.commands().find((k: any) => k[1] === 'glass theme skin')[2]();
const look = async (theme: string, picture: boolean, on: boolean) => {
  q('#toast').hidePopover();
  R.S.theme = theme;
  R.S.settings.background = picture ? 'picture' : '';
  R.setPicture(picture ? { blob: new Blob(['x']), dark: '#202020', light: '#909090' } : null);
  R.S.settings.glass = !on;
  R.applySettings();
  glass();
  await wait(50);
  return shown() ? said() : '';
};
equal('glass over a picture', await look('', true, true), 'The glass look shows without a picture');
equal('glass in a dark theme', await look('dark', false, true), 'The glass look shows in light themes');
equal('glass in a light theme: it shows, no message', await look('', false, true), '');
equal('glass off: no message', await look('', true, false), '');

// unread mails: the number is readable on every theme's accent
const rgb = (s: string) => {
  const c = document.createElement('canvas').getContext('2d')!;
  c.fillStyle = s;
  c.fillRect(0, 0, 1, 1);
  const v = [...c.getImageData(0, 0, 1, 1).data].slice(0, 3);
  return '#' + v.map((x) => x.toString(16).padStart(2, '0')).join('');
};
await look('', false, false);
q('#mailCount').textContent = '7';
const weak: string[] = [];
for (const k of Object.keys(THEMES)) {
  R.S.theme = k;
  R.applySettings();
  const c = getComputedStyle(q('#mailCount'));
  const v = R.contrastOf(rgb(c.color), rgb(c.backgroundColor));
  if (v < 4.5) weak.push(k + ' ' + v.toFixed(1));
}
equal('mail badge contrast', weak, []);

// locked: a message (an alarm's name) is held back and shown after the PIN
const salt = 'ab';
R.S.settings.pin = { salt, hash: await R.pinHash('1234', salt) };
R.S.settings.name = 'x';
R.S.settings.tipsShown = true;
q('#toast').hidePopover();
R.lockScreen();
R.toast('Doctor at nine');
equal('locked: nothing to read', [shown(), q('#toast').textContent.includes('Doctor')], [false, false]);
q('#lockPin').value = '1234';
q('#lock form').requestSubmit();
await wait(300);
equal('after the PIN', [R.locked, shown(), said()], [false, true, 'Doctor at nine']);
q('#toast').hidePopover();
R.lockScreen();
q('#lockPin').value = '1234';
q('#lock form').requestSubmit();
await wait(300);
equal('shown once', [R.locked, shown()], [false, false]);
(window as any).fetch = f0;
