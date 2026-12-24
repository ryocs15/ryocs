// lang: en,tr,pl,es
// time: 60000
// window: 1456,819|1076,772
// Every button can be hit: at least 24 x 24 px of it answers to the pointer, nothing covers it, it stays inside its card. In every style, small and large
const { equal, truthy, q, wait } = RT;
document.querySelectorAll('dialog[open]').forEach((d) => d.close());
R.S.settings.animations = false;
R.S.settings.background = 'none';
R.applySettings();
for (const k of Object.keys(R.CARD_NAMES)) R.setCardOpen(k, true);
await wait(600);

const CONTROLS =
  'button,input:not([type=file]),select,textarea,summary,[role=button],[role=switch],[role=slider],[role=tab],[tabindex="0"]';
const found = new Map<string, string>(); // problem -> where it was first seen
let checked = 0;
const nameOf = (e: any) =>
  e.id
    ? '#' + e.id
    : (e.closest('[id]') ? '#' + e.closest('[id]').id + ' ' : '') +
      e.tagName.toLowerCase() +
      (e.className ? '.' + String(e.className).trim().split(/\s+/).join('.') : '');
const look = (where: string, root: any) => {
  for (const e of root.querySelectorAll(CONTROLS)) {
    if (e.disabled || !e.checkVisibility({ visibilityProperty: true })) continue;
    if (!e.getBoundingClientRect().width) continue;
    e.scrollIntoView({ block: 'center', inline: 'center' });
    const r = e.getBoundingClientRect(),
      x = r.left + r.width / 2,
      y = r.top + r.height / 2;
    const note = (what: string) => {
      const k = nameOf(e) + ': ' + what;
      if (!found.has(k)) found.set(k, `${where}, ${Math.round(r.width)}x${Math.round(r.height)}`);
    };
    checked++;
    const label = e.closest('label');
    for (const [side, a, b] of [
      ['middle', 0, 0],
      ['left', -11.5, 0],
      ['right', 11.5, 0],
      ['top', 0, -11.5],
      ['bottom', 0, 11.5],
    ] as const) {
      const t = document.elementFromPoint(x + a, y + b);
      if (t && (e.contains(t) || label?.contains(t))) continue;
      note(side + ' misses' + (side === 'middle' && t ? ', covered by ' + nameOf(t) : ''));
    }
    const c = e.closest('dialog,.card,nav,#titlebar')?.getBoundingClientRect();
    if (r.left < -1 || r.right > innerWidth + 1 || (c && (r.left < c.left - 1 || r.right > c.right + 1)))
      note('sticks out');
    if (
      e.tagName === 'BUTTON' &&
      e.textContent.trim() &&
      !e.children.length &&
      getComputedStyle(e).textOverflow !== 'ellipsis' &&
      e.scrollWidth > e.clientWidth + 1
    )
      note('text cut');
  }
};
const LOOKS = [{}, { textSize: 'small', spacing: 'tight' }, { textSize: 'large', spacing: 'airy' }];
for (const style of Object.keys(R.STYLES))
  for (const more of LOOKS) {
    for (const k of ['textSize', 'spacing']) delete R.S.settings[k];
    Object.assign(R.S.settings, more, { style });
    R.applySettings();
    R.sizeCards();
    await wait(60);
    const where = [style, ...Object.values(more)].join(' ');
    look(where, document.body);
    R.openSettings();
    for (const b of document.querySelectorAll('#settings .settingsNav [role=tab]') as any) {
      b.click();
      look(where + ' settings/' + b.dataset.b, q('#settings'));
    }
    q('#settings').close();
    await wait(20);
  }
equal(
  'every control answers on 24 x 24 px',
  [...found].map(([a, b]) => `${a} (${b})`),
  [],
);
truthy('controls were checked', checked > 3000);
for (const k of ['style', 'textSize', 'spacing']) delete R.S.settings[k];
R.applySettings();

// the small delete buttons show when the keyboard reaches them
const x = q('.x')!;
x.focus({ focusVisible: true });
equal('a focused delete button shows', getComputedStyle(x).opacity, '1');

// menus: long ones scroll and stay in the window
const m = q('#menu');
const press = (key: string) =>
  document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
const inside = (e: any) => {
  const r = e.getBoundingClientRect();
  return r.top >= 7.5 && r.left >= 0 && r.bottom <= innerHeight - 7.5 && r.right <= innerWidth;
};
const long = (): any[] => [...Array(40)].map((_, i) => ['Item ' + i, () => 0]);
let menus = 0;
const real: any[][] = [];
for (const e of document.querySelectorAll(
  'main [data-card], .focusBody, #todos .row, #appList button, #links button, #noteTabs button',
) as any) {
  e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 300, clientY: 600 }));
  if (!m.matches(':popover-open')) continue;
  menus++;
  truthy('a menu is inside the window: ' + nameOf(e), inside(m));
  real.push(m.items);
  m.hidePopover();
}
truthy('menus were opened', menus > 10);
for (const items of real.slice(0, 4)) {
  R.showMenu(300, 600, [
    ...items,
    ...long(),
    [
      'Last',
      [
        ['Sub 1', () => 0],
        ['Sub 2', () => 0],
      ],
    ],
  ]);
  truthy('a long menu is inside the window', inside(m));
  const all = [...m.querySelectorAll('button')] as any[],
    last = all.at(-1);
  press('ArrowUp');
  equal('up from the first item goes to the last', (document.activeElement as any).textContent, 'Last');
  const r = last.getBoundingClientRect();
  truthy('and shows it', last.contains(document.elementFromPoint(r.left + 20, r.top + r.height / 2)));
  truthy(
    'the focused item has a ring',
    parseFloat(getComputedStyle(last).outlineWidth) >= 2 && getComputedStyle(last).outlineStyle === 'solid',
  );
  press('ArrowRight');
  const s = q('.submenu')!;
  truthy('its submenu is inside the window', !!s && inside(s));
  const sb = s?.querySelector('button')?.getBoundingClientRect();
  truthy('and is not clipped', sb && s.contains(document.elementFromPoint(sb.left + 20, sb.top + sb.height / 2)));
  m.hidePopover();
}
// scrolling the list away closes the submenu that hangs on it
R.showMenu(300, 600, [['First', [['Sub', () => 0]]], ...long()]);
press('ArrowRight');
truthy('submenu open', !!q('.submenu'));
const list = m.querySelector('.menuList');
list.dispatchEvent(new Event('scroll'));
truthy('a scroll that moves nothing keeps it', !!q('.submenu'));
list.scrollTop = 300;
list.dispatchEvent(new Event('scroll')); // the browser sends it with the next drawn frame, which a hidden test page may never draw
truthy('scrolling closes the submenu', !q('.submenu'));
m.hidePopover();

// a menu over the open settings window can be clicked
R.openSettings();
let hit = 0;
R.showMenu(innerWidth / 2, 200, [['Here', () => hit++]]);
const b = m.querySelector('button').getBoundingClientRect();
(document.elementFromPoint(b.left + 10, b.top + 10) as any)?.click();
equal('a menu over Settings answers', hit, 1);
truthy('it lives in the settings window, else a real click cannot reach it', q('#settings').contains(m));
q('#settings').close();
R.showMenu(20, 200, [['Here', () => hit++]]);
truthy('and moves back', m.parentElement === document.body && m.matches(':popover-open'));
m.hidePopover();
