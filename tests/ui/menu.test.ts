// Menu engine: headers, submenus, empty sections, keyboard
const { equal, truthy, q, wait } = RT;
for (const x of document.querySelectorAll('dialog[open]')) x.close();
const m = q('#menu'),
  press = (k: any) =>
    (document.activeElement as any).dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
let hit = '';
R.showMenu(20, 20, [
  'Başlık A',
  ['Bir', () => (hit = 'bir')],
  0,
  'Boş başlık',
  0,
  0,
  null,
  [
    'Alt',
    [
      ['X', () => (hit = 'x')],
      ['Y', () => (hit = 'y'), 'sel'],
    ],
  ],
  null,
]);
equal(
  'headers drawn only with items under them',
  [...m.querySelectorAll('.menuTitle')].map((b) => b.textContent),
  ['Başlık A'],
);
equal('no trailing or double separators', m.querySelectorAll('.menuList>hr').length, 1);
equal('focus skips the header', (document.activeElement as any).textContent, 'Bir');
press('ArrowDown');
const parent = document.activeElement as any;
equal(
  'submenu button',
  [parent.getAttribute('aria-haspopup'), parent.getAttribute('aria-expanded')],
  ['menu', 'false'],
);
press('ArrowRight');
truthy('ArrowRight opens the submenu inside #menu', m.querySelector('.submenu') && m.matches(':popover-open'));
equal('focus moves into it', (document.activeElement as any).textContent, 'X');
press('ArrowDown');
equal('checked item', (document.activeElement as any).getAttribute('aria-checked'), 'true');
press('ArrowLeft');
truthy(
  'ArrowLeft closes only the submenu',
  !m.querySelector('.submenu') && m.matches(':popover-open') && (document.activeElement as any) === parent,
);
press('ArrowRight');
press('Escape');
truthy(
  'Escape closes only the submenu',
  !m.querySelector('.submenu') && m.matches(':popover-open') && (document.activeElement as any) === parent,
);
parent.click();
equal(
  'click on the submenu button opens it and focuses inside',
  [!!m.querySelector('.submenu'), (document.activeElement as any).textContent],
  [true, 'X'],
);
// opened by hover, focus still on the main button: Escape must still close only the submenu
parent.focus();
parent.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
await wait(400);
truthy('hover opened it', !!m.querySelector('.submenu') && (document.activeElement as any) === parent);
press('Escape');
truthy('Escape closes only the hover-opened submenu', !m.querySelector('.submenu') && m.matches(':popover-open'));
press('ArrowRight');
q('.submenu button').click();
equal('submenu item runs and both close', [hit, m.matches(':popover-open')], ['x', false]);
// edge: opened at the bottom-right corner, the submenu stays inside the window
R.showMenu(innerWidth - 5, innerHeight - 5, [['Alt', [...Array(12)].map((_, i) => ['Öğe ' + i, () => {}])]]);
m.querySelector('button').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
const r = q('.submenu').getBoundingClientRect();
truthy('submenu fits the window', r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight);
// hover: passing over another submenu button for less than the delay does not switch
R.showMenu(20, 20, [
  ['A', [['a1', () => {}]]],
  ['B', [['b1', () => {}]]],
]);
const [first, second] = m.querySelectorAll('.menuList>button');
first.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
await wait(400);
second.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
await wait(80);
q('.submenu').dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
await wait(400);
equal('crossing B briefly keeps A open', q('.submenu button').textContent, 'a1');
truthy('submenu lives inside #menu, so one dismiss closes both', m.contains(q('.submenu')));
document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
m.hidePopover();
truthy('closed together', !m.matches(':popover-open'));
// long labels do not wrap
R.showMenu(20, 20, [
  [
    'Alt',
    [
      ['Kısa', () => {}],
      ['Çok uzun bir etiket '.repeat(5), () => {}],
    ],
  ],
]);
m.querySelector('button').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
const [short, long] = q('.submenu').querySelectorAll('button');
equal('long submenu label does not wrap', long.offsetHeight, short.offsetHeight);
// hover closing a keyboard-opened submenu must not drop focus to body
R.showMenu(20, 20, [
  ['A', [['a1', () => {}]]],
  ['Düz', () => {}],
]);
{
  const [opener, plain] = m.querySelectorAll('.menuList>button');
  opener.focus();
  press('ArrowRight');
  truthy('focus is inside the submenu', !!(document.activeElement as any).closest('.submenu'));
  plain.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
  await wait(400);
  truthy('submenu closed by hover', !m.querySelector('.submenu'));
  truthy('focus returns to the parent button', (document.activeElement as any) === opener);
}
// the parent item stays highlighted while its submenu is open
R.showMenu(20, 20, [
  ['A', [['a1', () => {}]]],
  ['Düz', () => {}],
]);
{
  const [opener, plain] = m.querySelectorAll('.menuList>button');
  opener.click();
  truthy(
    'expanded parent has a highlight background',
    getComputedStyle(opener).backgroundColor !== getComputedStyle(plain).backgroundColor,
  );
}
// separator pruning for any run of nulls
const hr = (items: any) => {
  R.showMenu(10, 10, items);
  return m.querySelectorAll('.menuList>hr').length;
};
const f = () => {};
equal('two trailing nulls leave no hr', hr([['a', f], null, null]), 0);
equal('runs of nulls collapse to one hr', hr([null, null, ['a', f], null, null, ['b', f], null]), 1);
// glass skin: the submenu sits in #menu's backdrop root, so it needs its own opaque background
{
  const skin0 = R.K.dataset.skin,
    theme0 = R.K.dataset.theme;
  R.K.dataset.skin = 'glass';
  delete R.K.dataset.theme;
  R.showMenu(20, 20, [['A', [['a1', f]]]]);
  m.querySelector('button').click();
  const cs = getComputedStyle(q('.submenu'));
  equal('glass submenu: no backdrop blur', cs.backdropFilter, 'none');
  const channels = cs.backgroundColor.match(/[\d.]+/g)!;
  truthy(
    'glass submenu: background is near-opaque',
    (channels.length >= 4 && +channels[3] >= 0.9) || channels.length === 3,
  );
  R.K.dataset.skin = skin0;
  if (theme0 !== undefined) R.K.dataset.theme = theme0;
}
// a skipped (0) entry inside a submenu draws no button and does not shift the actions of the buttons after it
hit = '';
R.showMenu(20, 20, [['Alt', [['X', () => (hit = 'x')], 0, ['Z', () => (hit = 'z')]]]]);
q('#menu .menuList>button').click();
equal(
  '0 inside a submenu is skipped',
  [...m.querySelectorAll('.submenu button')].map((b) => b.textContent),
  ['X', 'Z'],
);
([...m.querySelectorAll('.submenu button')].pop() as HTMLElement).click();
equal('the button after a skipped entry runs its own action', hit, 'z');
