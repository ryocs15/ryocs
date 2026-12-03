// title bar: background and text colour match the top edge of the theme
export function sendTitleColor() {
  window.ipc?.postMessage(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
} // Windows menus and scrollbars follow the theme
export const openedAt = performance.now();
// Title bar: drag on empty space, double-click to maximize; buttons minimize / maximize / close to tray
export const windowCommand = (k: string) => window.ipc?.postMessage(k);
// An open dialog (settings, details) makes the rest of the page unclickable; so the title bar keeps working,
// events are caught at window level, from the mouse position
export const titleBar = document.getElementById('titlebar')!,
  inside = (el: Element, e: MouseEvent) => {
    const r = el.getBoundingClientRect();
    return e.clientX >= r.left && e.clientX < r.right && e.clientY >= r.top && e.clientY < r.bottom;
  };
export const titleButton = (e: MouseEvent) =>
  [...titleBar.querySelectorAll<HTMLElement>('[data-p]')].find((b) => inside(b, e));
export let pressedTitleButton: HTMLElement | null = null;
// Resizing from the edge (when not maximized): within 6 px of an edge the cursor changes and pressing lets Windows resize
export let windowMaximized = true;
export function windowState(b: boolean) {
  windowMaximized = b;
  const d = document.getElementById('winMaximize')!,
    t = b ? L('Restore down') : L('Maximize');
  d.title = d.ariaLabel = t;
  d.querySelector('path')!.setAttribute('d', b ? 'M3.5 4.5h5v5h-5zM5 3h4.5v4.5' : 'M3 3h6v6H3z');
}
export const edgeDirection = (e: MouseEvent) => {
  if (windowMaximized) return '';
  const k = 8,
    y =
      (e.clientY < k ? 'n' : e.clientY >= innerHeight - k ? 's' : '') +
      (e.clientX < k ? 'w' : e.clientX >= innerWidth - k ? 'e' : '');
  return y;
};
export const CURSORS: Record<string, string> = {
  n: 'ns-resize',
  s: 'ns-resize',
  e: 'ew-resize',
  w: 'ew-resize',
  ne: 'nesw-resize',
  sw: 'nesw-resize',
  nw: 'nwse-resize',
  se: 'nwse-resize',
};
// wiring, run once by main.ts at startup
export function initTitlebar() {
  addEventListener(
    'mousedown',
    (e) => {
      if (e.button || !inside(titleBar, e) || edgeDirection(e)) return;
      e.preventDefault();
      e.stopPropagation(); // and the open dialog's "close on outside click" is not triggered either
      pressedTitleButton = titleButton(e) || null;
      if (!pressedTitleButton) windowCommand(e.detail === 2 ? 'maximize' : 'drag');
    },
    true,
  );
  addEventListener(
    'mouseup',
    (e) => {
      const b = pressedTitleButton;
      pressedTitleButton = null;
      if (b && titleButton(e) === b) {
        e.stopPropagation();
        windowCommand(b.dataset.p!);
      }
    },
    true,
  );
  titleBar.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-p]');
    if (b && !e.detail) windowCommand(b.dataset.p!);
  }); // by keyboard (Enter/Space)
  addEventListener(
    'mousemove',
    (e) => {
      const y = edgeDirection(e),
        h = document.documentElement;
      h.classList.toggle('kenar', !!y);
      if (y) h.style.setProperty('--cursor', CURSORS[y]);
    },
    { passive: true },
  );
  addEventListener(
    'mousedown',
    (e) => {
      const y = !e.button && edgeDirection(e);
      if (y) {
        e.preventDefault();
        e.stopPropagation();
        windowCommand('resize:' + y);
      }
    },
    true,
  );
}
