import { $, esc } from './core';
import type { MenuButton, MenuEntry, MenuItem } from './types';

// Popup menu: og = [name, function, class] | [name, [items]] (one-level submenu) | 'Header' | null (separator) | 0 (skip)
// When the button that opened the menu is pressed again, light dismiss closes the menu; the following click must not reopen it
export let basilan: Element | null = null;
export const menuHtml = (l: MenuEntry[]) =>
  (l as (MenuItem | string | null)[])
    .map((o) =>
      o === null
        ? '<hr>'
        : typeof o === 'string'
          ? `<div class="mBas" role="presentation">${esc(o)}</div>`
          : Array.isArray(o[1])
            ? `<button role="menuitem" aria-haspopup="menu" aria-expanded="false">${esc(o[0])}</button>`
            : `<button role="${o[2] === 'sec' ? 'menuitemradio" aria-checked="true' : 'menuitem'}" class="${o[2] || ''}">${esc(o[0])}</button>`,
    )
    .join('');
// buttons come in the same order as the item entries; headers and separators have no button
export const menuBagla = (k: HTMLElement, l: MenuEntry[]) => {
  const it = l.filter(Array.isArray) as MenuItem[];
  k.querySelectorAll<MenuButton>(':scope>button').forEach((b, i) => (b._o = it[i]));
};
export function altKapat() {
  const m = $('#menu');
  clearTimeout(m.hT);
  const a = m.querySelector('.altMenu');
  if (a?.contains(document.activeElement)) m.querySelector<HTMLElement>('[aria-expanded=true]')?.focus(); // else focus falls to body
  a?.remove();
  for (const b of m.querySelectorAll('[aria-expanded]')) b.setAttribute('aria-expanded', 'false');
}
export function altAc(b: MenuButton, odak?: number) {
  const m = $('#menu');
  altKapat();
  b.setAttribute('aria-expanded', 'true');
  const a = document.createElement('div');
  a.className = 'altMenu';
  a.setAttribute('role', 'menu');
  const l = (b._o[1] as MenuEntry[]).filter((o) => o !== 0);
  a.innerHTML = menuHtml(l);
  menuBagla(a, l);
  m.append(a);
  // absolute inside #menu (a fixed child would be offset by the skin's backdrop-filter); measured after insert
  const mr = m.getBoundingClientRect(),
    br = b.getBoundingClientRect(),
    w = a.offsetWidth,
    h = a.offsetHeight;
  let x = br.right;
  if (x + w > innerWidth - 8) x = Math.max(8, br.left - w);
  a.style.left = x - mr.left + 'px';
  a.style.top = Math.max(8, Math.min(br.top - 6, innerHeight - 8 - h)) - mr.top + 'px';
  if (odak) a.querySelector('button')?.focus();
}
export function menu(x: number, y: number, og: MenuEntry[]) {
  const m = $('#menu');
  if (basilan && basilan === m.kapanan && performance.now() - m.kapanT < 500) {
    m.kapanan = null;
    return;
  }
  m.sahip = basilan;
  // drop headers with nothing under them, then leading/trailing/double separators
  og = og.filter((o) => o !== 0);
  og = og.filter((o, i) => typeof o !== 'string' || Array.isArray(og[i + 1]));
  og = og.filter((o, i) => o !== null || (i > 0 && og[i - 1] !== null));
  while (og.at(-1) === null) og.pop();
  m.og = og; // the menu last shown (tests read it)
  clearTimeout(m.hT);
  m.innerHTML = menuHtml(og);
  menuBagla(m, og);
  m.onclick = (e) => {
    const b = (e.target as Element).closest<MenuButton>('button');
    if (!b) return;
    if (Array.isArray(b._o[1])) return altAc(b, 1);
    m.hidePopover();
    b._o[1]();
  };
  m.hidePopover();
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
      basilan = (e.target as Element).closest('button');
      const m = $('#menu');
      if (basilan && basilan === m.sahip && m.matches(':popover-open')) {
        m.kapanan = basilan;
        m.kapanT = performance.now();
      } // the toggle event comes after the click, it is marked here
    },
    true,
  );
  // hover opens/switches a submenu after a delay, so the pointer can cross other buttons on the way to it
  $('#menu').addEventListener('mouseover', (e) => {
    const m = $('#menu');
    clearTimeout(m.hT);
    const b = (e.target as Element).closest<MenuButton>('button');
    if (!b || b.closest('.altMenu') || (e.target as Element).closest('.altMenu')) return;
    if (b.getAttribute('aria-expanded') === 'true') return;
    m.hT = setTimeout(() => (Array.isArray(b._o[1]) ? altAc(b) : altKapat()), 250);
  });
  $('#menu').onkeydown = (e) => {
    const m = $('#menu'),
      f = document.activeElement as MenuButton,
      a = f.closest('.altMenu');
    if (e.key === 'ArrowRight' && Array.isArray(f._o?.[1])) {
      e.preventDefault();
      return altAc(f, 1);
    }
    // Escape closes only the submenu whenever one is open (it may have been opened by hover)
    if (m.querySelector('.altMenu') && (e.key === 'Escape' || (a && e.key === 'ArrowLeft'))) {
      e.preventDefault();
      const s = m.querySelector<HTMLElement>('[aria-expanded=true]');
      altKapat();
      return s!.focus();
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const b = [...(a || m).querySelectorAll<HTMLElement>(':scope>button')],
      i = b.indexOf(f);
    b[(i + (e.key === 'ArrowUp' ? -1 : 1) + b.length) % b.length].focus();
  };
}
