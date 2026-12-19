// time: 40000
// The message bar can be used with Settings open (a modal window: everything outside it is dead), without it, and while Settings closes
const { equal, truthy, q, wait } = RT;
const d = q('#settings'),
  t = q('#toast');
let undone = 0;
const say = () => R.toast('Gone', 'Undo', () => undone++);
// what a mouse or the Tab key reaches, not only .click()
const usable = () => {
  const b = q('#toast button')!,
    r = b.getBoundingClientRect();
  b.focus();
  return [
    document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === b,
    document.activeElement === b,
    t.parentElement.id || t.parentElement.localName,
  ];
};
const look = () => {
  const of = (e: Element) =>
    Object.fromEntries([...getComputedStyle(e)].map((k) => [k, getComputedStyle(e)[k as any]]));
  const r = t.getBoundingClientRect();
  return { bar: of(t), button: of(q('#toast button')!), at: [r.x, r.y, r.width, r.height] };
};
const differs = (a: any, b: any) =>
  ['bar', 'button']
    .flatMap((k) => Object.keys(a[k]).filter((p) => a[k][p] !== b[k][p]))
    .concat(JSON.stringify(a.at) === JSON.stringify(b.at) ? [] : ['place']);
for (const x of document.querySelectorAll('dialog[open]')) x.close();
await wait(100);
say();
await wait(400);
equal('Settings closed', usable(), [true, true, 'body']);
// the look is the same in both places, also with the glass look, whose rules change windows
for (const glass of [false, true]) {
  R.S.theme = '';
  R.S.settings.glass = glass;
  R.applySettings();
  say();
  await wait(400);
  q('#toast button')!.focus();
  const outside = look();
  R.openSettings();
  await wait(400);
  equal('Settings opened under a message', usable(), [true, true, 'settings']);
  equal('same look, glass ' + glass, differs(outside, look()), []);
  d.close();
  await wait(100);
}
R.S.settings.glass = false;
R.applySettings();
// shown while open; a press on it is no press outside Settings
R.openSettings();
say();
await wait(400);
equal('Settings open', usable(), [true, true, 'settings']);
for (const e of ['span', 'button'])
  q('#toast ' + e)!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
q('#toast button')!.click();
await wait(300);
equal('Undo ran, Settings still open, message gone', [undone, d.open, t.matches(':popover-open')], [1, true, false]);
// every way Settings closes: the message stays for the rest of its time
for (const [n, out] of Object.entries<() => void>({
  X: () => q('#settings [data-close]')!.click(),
  Esc: () => d.dispatchEvent(new Event('cancel', { cancelable: true })),
  'a press outside': () => d.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })),
  // its event comes with the next frame, and the tests run without frames
  'close() itself': () => {
    d.close();
    d.dispatchEvent(new Event('close'));
  },
})) {
  R.openSettings();
  say();
  out();
  await wait(700);
  equal(n, [d.open, ...usable()], [false, true, true, 'body']);
}
R.openSettings();
say();
R.windowClosed();
await wait(700);
equal('window hidden', [d.open, ...usable()], [false, true, true, 'body']);
R.hiddenChanged(false);
await wait(5800);
truthy('gone when its time is over', !t.matches(':popover-open'));
// the PIN lock: the message must not come out on top of the lock screen
R.S.settings.pin = { salt: 'a', hash: 'b' };
R.openSettings();
say();
R.windowClosed();
await wait(700);
const r = t.getBoundingClientRect();
equal(
  'under the lock screen',
  [R.locked, t.parentElement.localName, t.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))],
  [true, 'body', false],
);
truthy('not above it', q('#lock').open && t.matches(':popover-open'));
