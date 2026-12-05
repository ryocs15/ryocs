import { $, COLORS, ICONS, SVG, api, esc, toast } from './core';
import { showMenu } from './menu';
import { closeDialog, openWindow, askForm } from './dialog';
import { menuGroup, cardSubmenu } from './clock';
import { S, save } from './state';
import { fold } from './search';
import type { AppEntry } from './types';

// Apps and games: added from desktop shortcuts or with Browse, opened on click
export const letterColor = (a: string) => COLORS[[...a].reduce((t, c) => t + c.charCodeAt(0), 0) % COLORS.length];
export const appIcon = (u: AppEntry) =>
  u.icon
    ? `<img src="${esc(u.icon)}" alt="">`
    : `<i style="--c:${letterColor(u.name)}">${esc((u.name[0] || '?').toLocaleUpperCase(LOC))}</i>`;
export function drawApps() {
  const l = S.apps;
  $('#apps').innerHTML = l.length
    ? l
        .map(
          (u, i) =>
            `<button class="appBtn" data-u="${i}" draggable="true" title="${esc(u.name)}${i < 9 ? ` (Alt+${i + 1})` : ''}${L(' — open (right-click: edit, drag: reorder)">')}${appIcon(u)}<span>${esc(u.name)}</span></button>`,
        )
        .join('') +
      `${L('<button class="appBtn isNew" data-u="+" title="Add an app or game"><i>+</i><span>Add</span></button>')}`
    : `${L('<div class="appEmpty"><p class="m">Add the apps and games you use most; open them with one click.</p><button class="btn primary" data-u="+">Add app</button></div>')}`;
  // Recently opened: only visible while the card fills empty space (CSS)
  const recent = l
    .map((u, i): [AppEntry, number] => [u, i])
    .filter(([u]) => u.lastOpened)
    .sort((a, b) => b[0].lastOpened! - a[0].lastOpened!)
    .slice(0, 8);
  const mostUsed = l
      .map((u, i): [AppEntry, number] => [u, i])
      .filter(([u]) => u.opens)
      .sort((a, b) => b[0].opens! - a[0].opens!)
      .slice(0, 6),
    max = mostUsed[0]?.[0].opens || 1;
  $('#appRecent').innerHTML = l.length
    ? L('<div class="appPart"><div><h3>Recently opened</h3>') +
      (recent.length
        ? recent
            .map(
              ([u, i]) =>
                `<button data-u="${i}" title="${esc(u.name)}${L(' — open">')}${appIcon(u)}<span>${esc(u.name)}</span><small>${+u.opens! || 0}${Ln(' times · ', u.opens!, ' time · ')}${timeAgo(u.lastOpened!)}</small></button>`,
            )
            .join('')
        : L('<p class="m">Apps you open appear here.</p>')) +
      L('</div><div><h3>Most opened</h3>') +
      (mostUsed.length
        ? mostUsed
            .map(
              ([u, i]) =>
                `<button data-u="${i}" title="${esc(u.name)} — ${+u.opens! || 0}${Ln(' times opened" style="background:linear-gradient(90deg,var(--ln) ', u.opens!, ' time opened" style="background:linear-gradient(90deg,var(--ln) ')}${((+u.opens! || 0) / max) * 100}%,transparent 0)">${appIcon(u)}<span>${esc(u.name)}</span><small>${+u.opens! || 0}</small></button>`,
            )
            .join('')
        : L('<p class="m">Nothing yet.</p>')) +
      '</div></div>'
    : '';
  filterApps();
}
// App search (visible when the card is large): filters icons and lists, Enter opens the first
export function filterApps() {
  const q = fold($('#appSearch').value.trim());
  for (const b of document.querySelectorAll<HTMLElement>('#apps [data-u],#appRecent [data-u]'))
    if (b.dataset.u !== '+') b.hidden = !!q && !fold(S.apps[+b.dataset.u!]?.name).includes(q);
}
export const timeAgo = (t: number) => {
  const min = Math.floor((Date.now() - t) / 6e4);
  return min < 1
    ? L('just now')
    : min < 60
      ? Lf('{0} min ago', min)
      : min < 1440
        ? Lf('{0} h ago', Math.floor(min / 60))
        : new Date(t).toLocaleDateString(LOC, { day: 'numeric', month: 'short' });
};
export async function openApp(i: number, asAdmin?: boolean) {
  const u = S.apps[i];
  if (!u) return;
  $(`#apps [data-u="${i}"]`)?.classList.remove('opening');
  void document.body.offsetWidth;
  $(`#apps [data-u="${i}"]`)?.classList.add('opening');
  const r = await api('/api/apps/open', { path: u.path, admin: !!asAdmin });
  // a moved or uninstalled app: removing it is offered right in the message
  if (r.status === 'ok') toast(u.name + L(' opening…'));
  else
    toast(u.name + L(' could not be opened: ') + String(r.status).slice(0, 120), L('Remove'), () => {
      const k = S.apps.indexOf(u);
      if (k >= 0) {
        S.apps.splice(k, 1);
        drawApps();
        save();
      }
    });
  if (r.status === 'ok') {
    u.opens = (u.opens || 0) + 1;
    u.lastOpened = Date.now();
    drawApps();
    save();
  }
}
// Drag an icon onto another to put it there
export let draggedApp = -1;
export const appMenu = (x: number, y: number, i: number) => {
  const l = S.apps,
    u = l[i];
  showMenu(x, y, [
    [L('Open'), () => openApp(i)],
    /\.exe$/i.test(u.path) ? [L('Open as administrator'), () => openApp(i, true)] : 0,
    null,
    [
      L('Rename…'),
      async () => {
        const v = await askForm(L('Rename'), [{ label: L('Name'), v: u.name, required: 1 }]);
        if (v?.[0]) {
          u.name = v[0].slice(0, 60);
          drawApps();
          save();
        }
      },
    ],
    ...menuGroup(
      L('Order'),
      i > 0 && [
        L('Move left'),
        () => {
          l.splice(i - 1, 0, l.splice(i, 1)[0]);
          drawApps();
          save();
        },
      ],
      i < l.length - 1 && [
        L('Move right'),
        () => {
          l.splice(i + 1, 0, l.splice(i, 1)[0]);
          drawApps();
          save();
        },
      ],
    ),
    null,
    [
      L('Remove'),
      () => {
        l.splice(i, 1);
        drawApps();
        save();
        toast(`"${u.name}${L('" removed')}`, L('Undo'), () => {
          l.splice(i, 0, u);
          drawApps();
          save();
        });
      },
      'danger',
    ],
    null,
    cardSubmenu('uygulamalar'),
  ]);
};
// Add dialog: pick a desktop shortcut or find a file with Browse
export async function addApps() {
  const d = openWindow(
    `${L('<div class="inner"><div class="dh"><h1>Add an app or game</h1><button class="rb" data-close aria-label="Close" title="Close (Esc)">')}${SVG(ICONS.close)}${L('</button></div>\n    <p class="m">Pick from your desktop shortcuts or find an app on your computer (.exe, .lnk, Steam shortcut).</p>\n    <div class="pickList" id="appPick"><p class="m loading">Reading desktop shortcuts…</p></div>\n    <div class="db"><button class="btn" id="appBrowse">Browse…</button><button class="btn" data-close>Cancel</button><button class="btn primary" id="appOk" disabled>Add</button></div></div>')}`,
    true,
  );
  const known = new Set(S.apps.map((u) => u.path.toLocaleLowerCase(LOC))),
    selected = new Map<string, { name: string; path: string }>();
  const updateOk = () => {
    const b = d.querySelector<HTMLButtonElement>('#appOk')!;
    b.disabled = !selected.size;
    b.textContent = selected.size > 1 ? selected.size + Ln(' apps to add', selected.size, ' app to add') : L('Add');
  };
  const add = async (l: { name: string; path: string }[]) => {
    const r = await api('/api/apps/icons', { paths: l.map((u) => u.path) }),
      icons = r.status === 'ok' ? r.data : {};
    for (const u of l) S.apps.push({ name: u.name.slice(0, 60), path: u.path, icon: icons[u.path] || '' });
    drawApps();
    save();
    toast(l.length > 1 ? l.length + Ln(' apps added', l.length, ' app added') : l[0].name + L(' added'));
  };
  d.querySelector<HTMLElement>('#appBrowse')!.onclick = async () => {
    const r = await api('/api/apps/browse', {});
    if (r.status !== 'ok' || !r.data) return;
    const path = r.data,
      name = path
        .split('\\')
        .pop()!
        .replace(/\.(exe|lnk|url|appref-ms)$/i, '');
    if (known.has(path.toLocaleLowerCase(LOC))) return toast(name + L(' is already added'));
    closeDialog(d);
    add([{ name, path }]);
  };
  d.querySelector<HTMLElement>('#appOk')!.onclick = () => {
    const l = [...selected.values()];
    closeDialog(d);
    add(l);
  };
  const r = await api('/api/apps/desktop');
  if (!d.open) return;
  const l: { name: string; path: string }[] = r.status === 'ok' ? r.data : [],
    box = d.querySelector<HTMLElement>('#appPick')!;
  if (!l.length) {
    box.innerHTML = L('<p class="m">No shortcuts found on the desktop. Use Browse to add one.</p>');
    return;
  }
  box.innerHTML = l
    .map((u, i) => {
      const added = known.has(u.path.toLocaleLowerCase(LOC));
      return `<button data-k="${i}" aria-pressed="false"${added ? L(' disabled title="Already added"') : ''}><i></i><span>${esc(u.name)}</span></button>`;
    })
    .join('');
  box.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-k]');
    if (!b) return;
    const u = l[+b.dataset.k!],
      on = !selected.has(u.path);
    on ? selected.set(u.path, u) : selected.delete(u.path);
    b.setAttribute('aria-pressed', on);
    updateOk();
  };
  const icons = await api('/api/apps/icons', { paths: l.map((u) => u.path) });
  if (icons.status === 'ok' && d.open)
    for (const b of box.querySelectorAll<HTMLElement>('[data-k]')) {
      const s = icons.data[l[+b.dataset.k!].path];
      if (s) b.querySelector('i')!.outerHTML = `<img src="${esc(s)}" alt="">`;
    }
}
// wiring, run once by main.ts at startup
export function initApps() {
  $('#appSearch').oninput = filterApps;
  $('#appSearch').onkeydown = (e) => {
    if (e.key === 'Enter') {
      const b = $('#apps [data-u]:not([hidden]):not([data-u="+"])');
      if (b) openApp(+b.dataset.u!);
    } else if (e.key === 'Escape' && (e.target as HTMLInputElement).value) {
      e.stopPropagation();
      (e.target as HTMLInputElement).value = '';
      filterApps();
    }
  };
  $('#apps').onclick = $('#appRecent').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-u]');
    if (!b || !S) return;
    if (b.dataset.u === '+') addApps();
    else openApp(+b.dataset.u!);
  };
  $('#appAdd').onclick = () => S && addApps();
  $('#apps').addEventListener('dragstart', (e) => {
    const b = (e.target as Element).closest?.('[data-u]') as HTMLElement | null | undefined;
    if (!b || b.dataset.u === '+') return e.preventDefault();
    draggedApp = +b.dataset.u!;
    e.dataTransfer!.effectAllowed = 'move';
    e.dataTransfer!.setData('text/plain', '');
    b.classList.add('appDrag');
  });
  $('#apps').addEventListener('dragover', (e) => {
    const b = (e.target as Element).closest?.('[data-u]') as HTMLElement | null | undefined;
    if (draggedApp < 0 || !b || b.dataset.u === '+') return;
    e.preventDefault();
    for (const x of $('#apps').querySelectorAll('.appTarget')) x.classList.toggle('appTarget', x === b);
    b.classList.add('appTarget');
  });
  $('#apps').addEventListener('drop', (e) => {
    const b = (e.target as Element).closest?.('[data-u]') as HTMLElement | null | undefined;
    if (draggedApp < 0 || !b || b.dataset.u === '+') return;
    e.preventDefault();
    const k = +b.dataset.u!,
      l = S.apps;
    if (k !== draggedApp) {
      l.splice(k, 0, l.splice(draggedApp, 1)[0]);
      save();
    }
    draggedApp = -1;
    drawApps();
  });
  $('#apps').addEventListener('dragend', () => {
    draggedApp = -1;
    for (const x of $('#apps').querySelectorAll('.appDrag,.appTarget')) x.classList.remove('appDrag', 'appTarget');
  });
  // Alt+1…9: the first nine apps (while RYOCS has the focus, not while typing or in a dialog)
  addEventListener('keydown', (e) => {
    if (
      !S ||
      !e.altKey ||
      e.ctrlKey ||
      e.shiftKey ||
      !/^Digit[1-9]$/.test(e.code) ||
      (e.target as Element).closest?.('input,textarea') ||
      document.querySelector('dialog[open]')
    )
      return;
    const i = +e.code.slice(5) - 1;
    if (S.apps[i]) {
      e.preventDefault();
      openApp(i);
    }
  });
}
