// Menu engine: headers, submenus, empty sections, keyboard
const { esit, dogru, q, bek } = RT;
for (const x of document.querySelectorAll('dialog[open]')) x.close();
const m = q('#menu'),
  tus = (k: any) =>
    (document.activeElement as any).dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
let vurulan = '';
R.showMenu(20, 20, [
  'Başlık A',
  ['Bir', () => (vurulan = 'bir')],
  0,
  'Boş başlık',
  0,
  0,
  null,
  [
    'Alt',
    [
      ['X', () => (vurulan = 'x')],
      ['Y', () => (vurulan = 'y'), 'sel'],
    ],
  ],
  null,
]);
esit(
  'headers drawn only with items under them',
  [...m.querySelectorAll('.menuTitle')].map((b) => b.textContent),
  ['Başlık A'],
);
esit('no trailing or double separators', m.querySelectorAll(':scope>hr').length, 1);
esit('focus skips the header', (document.activeElement as any).textContent, 'Bir');
tus('ArrowDown');
const alt = document.activeElement as any;
esit('submenu button', [alt.getAttribute('aria-haspopup'), alt.getAttribute('aria-expanded')], ['menu', 'false']);
tus('ArrowRight');
dogru('ArrowRight opens the submenu inside #menu', m.querySelector('.submenu') && m.matches(':popover-open'));
esit('focus moves into it', (document.activeElement as any).textContent, 'X');
tus('ArrowDown');
esit('checked item', (document.activeElement as any).getAttribute('aria-checked'), 'true');
tus('ArrowLeft');
dogru(
  'ArrowLeft closes only the submenu',
  !m.querySelector('.submenu') && m.matches(':popover-open') && (document.activeElement as any) === alt,
);
tus('ArrowRight');
tus('Escape');
dogru(
  'Escape closes only the submenu',
  !m.querySelector('.submenu') && m.matches(':popover-open') && (document.activeElement as any) === alt,
);
alt.click();
esit(
  'click on the submenu button opens it and focuses inside',
  [!!m.querySelector('.submenu'), (document.activeElement as any).textContent],
  [true, 'X'],
);
// opened by hover, focus still on the main button: Escape must still close only the submenu
alt.focus();
alt.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
await bek(400);
dogru('hover opened it', !!m.querySelector('.submenu') && (document.activeElement as any) === alt);
tus('Escape');
dogru('Escape closes only the hover-opened submenu', !m.querySelector('.submenu') && m.matches(':popover-open'));
tus('ArrowRight');
q('.submenu button').click();
esit('submenu item runs and both close', [vurulan, m.matches(':popover-open')], ['x', false]);
// edge: opened at the bottom-right corner, the submenu stays inside the window
R.showMenu(innerWidth - 5, innerHeight - 5, [['Alt', [...Array(12)].map((_, i) => ['Öğe ' + i, () => {}])]]);
m.querySelector('button').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
const r = q('.submenu').getBoundingClientRect();
dogru('submenu fits the window', r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight);
// hover: passing over another submenu button for less than the delay does not switch
R.showMenu(20, 20, [
  ['A', [['a1', () => {}]]],
  ['B', [['b1', () => {}]]],
]);
const [ba, bb] = m.querySelectorAll(':scope>button');
ba.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
await bek(400);
bb.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
await bek(80);
q('.submenu').dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
await bek(400);
esit('crossing B briefly keeps A open', q('.submenu button').textContent, 'a1');
dogru('submenu lives inside #menu, so one dismiss closes both', m.contains(q('.submenu')));
document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
m.hidePopover();
dogru('closed together', !m.matches(':popover-open'));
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
const [k1, k2] = q('.submenu').querySelectorAll('button');
esit('long submenu label does not wrap', k2.offsetHeight, k1.offsetHeight);
// hover closing a keyboard-opened submenu must not drop focus to body
R.showMenu(20, 20, [
  ['A', [['a1', () => {}]]],
  ['Düz', () => {}],
]);
{
  const [pa, dz] = m.querySelectorAll(':scope>button');
  pa.focus();
  tus('ArrowRight');
  dogru('focus is inside the submenu', !!(document.activeElement as any).closest('.submenu'));
  dz.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
  await bek(400);
  dogru('submenu closed by hover', !m.querySelector('.submenu'));
  dogru('focus returns to the parent button', (document.activeElement as any) === pa);
}
// the parent item stays highlighted while its submenu is open
R.showMenu(20, 20, [
  ['A', [['a1', () => {}]]],
  ['Düz', () => {}],
]);
{
  const [pa, dz] = m.querySelectorAll(':scope>button');
  pa.click();
  dogru(
    'expanded parent has a highlight background',
    getComputedStyle(pa).backgroundColor !== getComputedStyle(dz).backgroundColor,
  );
}
// separator pruning for any run of nulls
const hr = (og: any) => {
  R.showMenu(10, 10, og);
  return m.querySelectorAll(':scope>hr').length;
};
const f = () => {};
esit('two trailing nulls leave no hr', hr([['a', f], null, null]), 0);
esit('runs of nulls collapse to one hr', hr([null, null, ['a', f], null, null, ['b', f], null]), 1);
// glass skin: the submenu sits in #menu's backdrop root, so it needs its own opaque background
{
  const sk = R.K.dataset.skin,
    th = R.K.dataset.theme;
  R.K.dataset.skin = 'glass';
  delete R.K.dataset.theme;
  R.showMenu(20, 20, [['A', [['a1', f]]]]);
  m.querySelector('button').click();
  const cs = getComputedStyle(q('.submenu'));
  esit('glass submenu: no backdrop blur', cs.backdropFilter, 'none');
  const al = cs.backgroundColor.match(/[\d.]+/g)!;
  dogru('glass submenu: background is near-opaque', (al.length >= 4 && +al[3] >= 0.9) || al.length === 3);
  R.K.dataset.skin = sk;
  if (th !== undefined) R.K.dataset.theme = th;
}
// a skipped (0) entry inside a submenu draws no button and does not shift the actions of the buttons after it
vurulan = '';
R.showMenu(20, 20, [['Alt', [['X', () => (vurulan = 'x')], 0, ['Z', () => (vurulan = 'z')]]]]);
q('#menu>button').click();
esit(
  '0 inside a submenu is skipped',
  [...m.querySelectorAll('.submenu button')].map((b) => b.textContent),
  ['X', 'Z'],
);
([...m.querySelectorAll('.submenu button')].pop() as HTMLElement).click();
esit('the button after a skipped entry runs its own action', vurulan, 'z');
