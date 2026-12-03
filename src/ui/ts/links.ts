import { $, OFFLINE, ICONS, K, SVG, api, esc, toast } from './core';
import { showMenu } from './menu';
import { askForm } from './dialog';
import { goMonth, googleConnected, drawGrid, selectedDate, setSelectedDate } from './calendar';
import { S, save } from './state';
import { taskTab } from './tasks';
import { drawEventForm, addSpecialDay } from './eventdialog';
import { setters } from './test';
import type { Link } from './types';

// Quick links
// Site icons: fetched once per host by Rust from the site itself and kept in localStorage; a failed host is tried again after a day.
// The letter stays under the icon and shows if there is no icon or the image cannot be drawn.
export let FAVICONS: Record<string, { v: string; t: number }> = {};
try {
  FAVICONS = JSON.parse(localStorage[STORAGE.siteIcons] || '{}');
} catch {}
export const favHost = (u: string) => {
    try {
      const x = new URL(u);
      return /^https?:$/.test(x.protocol) ? x.host : '';
    } catch {
      return '';
    }
  },
  askedIcons = new Set();
export function drawLinks() {
  $('#links').innerHTML =
    S.links
      .map((l, i) => {
        const f = FAVICONS[favHost(l.url)]?.v;
        return `<button class="rb" data-l="${i}" title="${esc(l.name)} — ${esc(l.url)}" aria-label="${esc(l.name)}${L(' open">')}${f ? `<img src="${esc(f)}" alt="" onerror="this.remove()">` : ''}<span>${esc((l.name[0] || '?').toLocaleUpperCase(LOC))}</span></button>`;
      })
      .join('') +
    `<button class="rb" data-l="+" title="${L('Quick add')}" aria-label="${L('Quick add')}" aria-haspopup="menu">${SVG(ICONS.plus)}</button>`;
  markOverflow($('#links'));
  for (const l of S.links) {
    const h = favHost(l.url),
      o = FAVICONS[h];
    if (!h || askedIcons.has(h) || (o && (o.v || Date.now() - o.t < 864e5))) continue;
    askedIcons.add(h);
    api('/api/favicon?u=' + encodeURIComponent(l.url)).then((r) => {
      const v =
        r.status === 'ok' && typeof r.data === 'string' && r.data.startsWith('data:image/') && r.data.length < 2e5
          ? r.data
          : '';
      if (r.status === OFFLINE) return askedIcons.delete(h); // offline: try again next time
      FAVICONS[h] = { v, t: Date.now() };
      try {
        localStorage[STORAGE.siteIcons] = JSON.stringify(FAVICONS);
      } catch {}
      if (v) drawLinks();
    });
  }
}
export const markOverflow = (l: HTMLElement) =>
  l.classList.toggle(
    'overflows',
    l.scrollWidth > l.clientWidth + 1 && l.scrollLeft + l.clientWidth < l.scrollWidth - 2,
  );
// a ResizeObserver also catches a card resized by hand, not only the window
export const overflowObserver = new ResizeObserver((l) => l.forEach((e) => markOverflow(e.target as HTMLElement)));
export async function editLink(i: number) {
  const l: Partial<Link> = S.links[i] || {},
    v = await askForm(
      l.name ? L('Edit link') : L('Add link'),
      [
        { label: L('Name'), v: l.name, required: 1, hint: L('Mail@hint') },
        { label: L('Address'), v: l.url, required: 1, hint: 'mail.google.com' },
      ],
      l.name ? L('Save') : L('Add'),
    );
  if (!v || !v[0] || !v[1]) return;
  const changed: Link = { name: v[0], url: /^https?:\/\//i.test(v[1]) ? v[1] : 'https://' + v[1] };
  if (l.name) S.links[i] = changed;
  else S.links.push(changed);
  drawLinks();
  save();
}
export const openLink = (i: number) =>
  api('/api/open', { url: S.links[i].url }).then((r) => {
    if (r.status !== 'ok') toast(String(r.status).slice(0, 120));
  });
export const linkMenu = (x: number, y: number, i: number) =>
  showMenu(x, y, [
    [L('Open'), () => openLink(i)],
    [L('Edit…'), () => editLink(i)],
    null,
    [
      L('Delete'),
      () => {
        const l = S.links.splice(i, 1)[0];
        drawLinks();
        save();
        toast(`"${l.name}" ${L('deleted')}`, L('Undo'), () => {
          S.links.splice(i, 0, l);
          drawLinks();
          save();
        });
      },
      'danger',
    ],
  ]);
// Smooth scrolling: one mouse wheel step glides over a few frames instead of jumping at once.
// Small touchpad steps and disabled animation (Settings / reduced motion in the system) are left as they are.
export let smooth: { el: HTMLElement; p: 'scrollLeft' | 'scrollTop'; h: number; raf: number } | null = null;
export function smoothScroll(el: HTMLElement, horizontal: boolean, px: number) {
  const p = horizontal ? 'scrollLeft' : 'scrollTop',
    max = horizontal ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight;
  if (K.dataset.anim === 'off' || Math.abs(px) < 50) {
    el[p] += px;
    return;
  }
  if (smooth?.el !== el || smooth.p !== p || !smooth.raf) {
    if (smooth?.raf) cancelAnimationFrame(smooth.raf);
    smooth = { el, p, h: el[p], raf: 0 };
  }
  smooth!.h = Math.max(0, Math.min(max, smooth!.h + px)); // consecutive steps are added to the target
  const k = smooth!,
    step = () => {
      const d = k.h - el[p],
        o = el[p];
      if (Math.abs(d) < 1) return (k.raf = 0);
      el[p] += Math.sign(d) * Math.max(1, Math.abs(d) * 0.22);
      k.raf = el[p] === o ? 0 : requestAnimationFrame(step);
    }; // stop if it does not move: no endless loop
  if (!k.raf) k.raf = requestAnimationFrame(step);
}
// wiring, run once by main.ts at startup
export function initLinks() {
  for (const s of ['#links', '#newsTabs']) {
    overflowObserver.observe($(s)!);
    $(s)!.addEventListener('scroll', (e) => markOverflow(e.currentTarget as HTMLElement));
  }
  for (const s of ['#links', '#noteTabs', '#newsTabs'])
    $(s)!.addEventListener(
      'wheel',
      (e) => {
        const el = e.currentTarget as HTMLElement;
        if (el.scrollWidth > el.clientWidth && e.deltaY) {
          smoothScroll(el, true, e.deltaY);
          e.preventDefault();
        }
      },
      { passive: false },
    );
  addEventListener(
    'wheel',
    (e) => {
      if (
        e.defaultPrevented ||
        e.ctrlKey ||
        e.shiftKey ||
        K.dataset.anim === 'off' ||
        Math.abs(e.deltaX) > Math.abs(e.deltaY)
      )
        return;
      const px = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
      if (Math.abs(px) < 50) return;
      let el = e.target;
      for (; el instanceof Element; el = el.parentElement)
        if (/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1) break;
      if (!(el instanceof Element)) return;
      if (
        !(smooth?.el === el && smooth.raf) &&
        (px < 0 ? el.scrollTop <= 0 : el.scrollTop >= el.scrollHeight - el.clientHeight - 1)
      )
        return; // at the edge, leave it to the browser
      e.preventDefault();
      smoothScroll(el as HTMLElement, false, px);
    },
    { passive: false },
  );
  $('#links').onclick = (e) => {
    const l = (e.target as HTMLElement).dataset.l;
    if (l === undefined || !S) return;
    if (l !== '+') return openLink(+l);
    const k = (e.target as Element).closest<HTMLElement>('button')!.getBoundingClientRect();
    showMenu(k.left, k.bottom + 6, [
      L('Add'),
      [
        L('Add task'),
        () => {
          if (taskTab !== 'gorev') $('#taskTabs [data-v=gorev]')!.click();
          $('#newTask').focus();
        },
      ],
      [
        L('Add event'),
        async () => {
          if (!googleConnected) return toast(L('Connect Google Calendar first to add events'));
          await goMonth(0);
          setSelectedDate(new Date());
          selectedDate!.setHours(0, 0, 0, 0);
          drawGrid();
          drawEventForm();
          $('#eventName')?.focus();
        },
      ],
      [L('Add important date'), () => (googleConnected ? addSpecialDay() : toast(L('Connect Google Calendar first')))],
      [L('New note'), () => $('#noteTabs [data-n="+"]')!.click()],
      null,
      [L('Add quick link…'), () => editLink(-1)],
    ]);
  };
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  FAVICONS: (v: typeof FAVICONS) => (FAVICONS = v),
});
