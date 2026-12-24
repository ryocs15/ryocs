import { $, esc } from './core';
import type { MenuButton, MenuEntry, MenuItem } from './types';

// Popup menu: items = [name, function, class] | [name, [items]] (one-level submenu) | 'Header' | null (separator) | 0 (skip)
// When the button that opened the menu is pressed again, light dismiss closes the menu; the following click must not reopen it
export let pressed: Element | null = null;
export const menuHtml = (l: MenuEntry[]) =>
  (l as (MenuItem | string | null)[])
    .map((o) =>
      o === null
        ? '<hr>'
        : typeof o === 'string'
          ? `<div class="menuTitle" role="presentation">${esc(o)}</div>`
          : Array.isArray(o[1])
            ? `<button role="menuitem" aria-haspopup="menu" aria-expanded="false">${esc(o[0])}</button>`
            : `<button role="${o[2] === 'sel' ? 'menuitemradio" aria-checked="true' : 'menuitem'}" class="${o[2] || ''}">${esc(o[0])}</button>`,
    )
    .join('');
// buttons come in the same order as the item entries; headers and separators have no button
export const wireMenu = (k: HTMLElement, l: MenuEntry[]) => {
  const it = l.filter(Array.isArray) as MenuItem[];
  k.querySelectorAll<MenuButton>(':scope>button').forEach((b, i) => (b._o = it[i]));
};
export function closeSubmenu() {
  const m = $('#menu');
  clearTimeout(m.hoverTimer);
  const a = m.querySelector('.submenu');
  if (a?.contains(document.activeElement)) m.querySelector<HTMLElement>('[aria-expanded=true]')?.focus(); // else focus falls to body
  a?.remove();
  for (const b of m.querySelectorAll('[aria-expanded]')) b.setAttribute('aria-expanded', 'false');
}
export function openSubmenu(b: MenuButton, focusIndex?: number) {
  const m = $('#menu');
  closeSubmenu();
  b.setAttribute('aria-expanded', 'true');
  const a = document.createElement('div');
  a.className = 'submenu';
  a.setAttribute('role', 'menu');
  const l = (b._o[1] as MenuEntry[]).filter((o) => o !== 0);
  a.innerHTML = menuHtml(l);
  wireMenu(a, l);
  m.append(a); // beside the list, not in it: the list scrolls and would clip it
  // absolute inside #menu (a fixed child would be offset by the skin's backdrop-filter); measured after insert
  const mr = m.getBoundingClientRect(),
    br = b.getBoundingClientRect(),
    w = a.offsetWidth,
    h = a.offsetHeight;
  let x = br.right;
  if (x + w > innerWidth - 8) x = Math.max(8, br.left - w);
  a.style.left = x - mr.left + 'px';
  a.style.top = Math.max(8, Math.min(br.top - 6, innerHeight - 8 - h)) - mr.top + 'px';
  m.querySelector<HTMLElement>('.menuList')!.onscroll = () =>
    b.getBoundingClientRect().top !== br.top && closeSubmenu(); // its item moved away
  if (focusIndex) a.querySelector('button')?.focus();
}
// a menu opened from the settings window belongs in it: a modal window makes everything outside it unclickable
function placeMenu() {
  const m = $('#menu'),
    home = $('#settings').open ? $('#settings') : document.body;
  if (m.parentElement !== home) home.append(m);
}
export function showMenu(x: number, y: number, items: MenuEntry[]) {
  const m = $('#menu');
  if (pressed && pressed === m.lastClosed && performance.now() - m.closedAt < 500) {
    m.lastClosed = null;
    return;
  }
  m.owner = pressed;
  // drop headers with nothing under them, then leading/trailing/double separators
  items = items.filter((o) => o !== 0);
  items = items.filter((o, i) => typeof o !== 'string' || Array.isArray(items[i + 1]));
  items = items.filter((o, i) => o !== null || (i > 0 && items[i - 1] !== null));
  while (items.at(-1) === null) items.pop();
  m.items = items; // the menu last shown (tests read it)
  clearTimeout(m.hoverTimer);
  m.innerHTML = `<div class="menuList" role="presentation">${menuHtml(items)}</div>`;
  wireMenu(m.querySelector<HTMLElement>('.menuList')!, items);
  m.onclick = (e) => {
    const b = (e.target as Element).closest<MenuButton>('button');
    if (!b) return;
    if (Array.isArray(b._o[1])) return openSubmenu(b, 1);
    m.hidePopover();
    b._o[1]();
  };
  m.hidePopover();
  placeMenu();
  m.showPopover();
  m.style.left = Math.max(8, Math.min(x, innerWidth - m.offsetWidth - 8)) + 'px';
  m.style.top = Math.max(8, Math.min(y, innerHeight - m.offsetHeight - 8)) + 'px';
  m.querySelector('button')?.focus();
}
// wiring, run once by main.ts at startup
export function initMenu() {
  addEventListener(
    'pointerdown',
    (e) => {
      pressed = (e.target as Element).closest('button');
      const m = $('#menu');
      if (pressed && pressed === m.owner && m.matches(':popover-open')) {
        m.lastClosed = pressed;
        m.closedAt = performance.now();
      } // the toggle event comes after the click, it is marked here
    },
    true,
  );
  // hover opens/switches a submenu after a delay, so the pointer can cross other buttons on the way to it
  $('#menu').addEventListener('mouseover', (e) => {
    const m = $('#menu');
    clearTimeout(m.hoverTimer);
    const b = (e.target as Element).closest<MenuButton>('button');
    if (!b || b.closest('.submenu') || (e.target as Element).closest('.submenu')) return;
    if (b.getAttribute('aria-expanded') === 'true') return;
    m.hoverTimer = setTimeout(() => (Array.isArray(b._o[1]) ? openSubmenu(b) : closeSubmenu()), 250);
  });
  $('#menu').onkeydown = (e) => {
    const m = $('#menu'),
      f = document.activeElement as MenuButton,
      a = f.closest('.submenu');
    if (e.key === 'ArrowRight' && Array.isArray(f._o?.[1])) {
      e.preventDefault();
      return openSubmenu(f, 1);
    }
    // Escape closes only the submenu whenever one is open (it may have been opened by hover)
    if (m.querySelector('.submenu') && (e.key === 'Escape' || (a && e.key === 'ArrowLeft'))) {
      e.preventDefault();
      const s = m.querySelector<HTMLElement>('[aria-expanded=true]');
      closeSubmenu();
      return s!.focus();
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const b = [...(a || m.querySelector('.menuList'))!.querySelectorAll(':scope>button')] as HTMLElement[],
      i = b.indexOf(f);
    b[(i + (e.key === 'ArrowUp' ? -1 : 1) + b.length) % b.length].focus();
  };
}
