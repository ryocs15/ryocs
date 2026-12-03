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
  u.simge
    ? `<img src="${esc(u.simge)}" alt="">`
    : `<i style="--c:${letterColor(u.ad)}">${esc((u.ad[0] || '?').toLocaleUpperCase(LOC))}</i>`;
export function drawApps() {
  const l = S.uygulamalar;
  $('#uyglar').innerHTML = l.length
    ? l
        .map(
          (u, i) =>
            `<button class="uygB" data-u="${i}" draggable="true" title="${esc(u.ad)}${i < 9 ? ` (Alt+${i + 1})` : ''}${L(' — open (right-click: edit, drag: reorder)">')}${appIcon(u)}<span>${esc(u.ad)}</span></button>`,
        )
        .join('') +
      `${L('<button class="uygB yeni" data-u="+" title="Add an app or game"><i>+</i><span>Add</span></button>')}`
    : `${L('<div class="uygBos"><p class="m">Add the apps and games you use most; open them with one click.</p><button class="btn ana" data-u="+">Add app</button></div>')}`;
  // Recently opened: only visible while the card fills empty space (CSS)
  const recent = l
    .map((u, i): [AppEntry, number] => [u, i])
    .filter(([u]) => u.son)
    .sort((a, b) => b[0].son! - a[0].son!)
    .slice(0, 8);
  const mostUsed = l
      .map((u, i): [AppEntry, number] => [u, i])
      .filter(([u]) => u.n)
      .sort((a, b) => b[0].n! - a[0].n!)
      .slice(0, 6),
    max = mostUsed[0]?.[0].n || 1;
  $('#uygSon').innerHTML = l.length
    ? L('<div class="uygBol"><div><h3>Recently opened</h3>') +
      (recent.length
        ? recent
            .map(
              ([u, i]) =>
                `<button data-u="${i}" title="${esc(u.ad)}${L(' — open">')}${appIcon(u)}<span>${esc(u.ad)}</span><small>${u.n}${Ln(' times · ', u.n!, ' time · ')}${timeAgo(u.son!)}</small></button>`,
            )
            .join('')
        : L('<p class="m">Apps you open appear here.</p>')) +
      L('</div><div><h3>Most opened</h3>') +
      (mostUsed.length
        ? mostUsed
            .map(
              ([u, i]) =>
                `<button data-u="${i}" title="${esc(u.ad)} — ${u.n}${Ln(' times opened" style="background:linear-gradient(90deg,var(--ln) ', u.n!, ' time opened" style="background:linear-gradient(90deg,var(--ln) ')}${(u.n! / max) * 100}%,transparent 0)">${appIcon(u)}<span>${esc(u.ad)}</span><small>${u.n}</small></button>`,
            )
            .join('')
        : L('<p class="m">Nothing yet.</p>')) +
      '</div></div>'
    : '';
  filterApps();
}
// App search (visible when the card is large): filters icons and lists, Enter opens the first
export function filterApps() {
  const q = fold($('#uygAra').value.trim());
  for (const b of document.querySelectorAll<HTMLElement>('#uyglar [data-u],#uygSon [data-u]'))
    if (b.dataset.u !== '+') b.hidden = !!q && !fold(S.uygulamalar[+b.dataset.u!]?.ad).includes(q);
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
  const u = S.uygulamalar[i];
  if (!u) return;
  $(`#uyglar [data-u="${i}"]`)?.classList.remove('acil');
  void document.body.offsetWidth;
  $(`#uyglar [data-u="${i}"]`)?.classList.add('acil');
  const r = await api('/api/apps/open', { path: u.yol, admin: !!asAdmin });
  // a moved or uninstalled app: removing it is offered right in the message
  if (r.status === 'ok') toast(u.ad + L(' opening…'));
  else
    toast(u.ad + L(' could not be opened: ') + String(r.status).slice(0, 120), L('Remove'), () => {
      const k = S.uygulamalar.indexOf(u);
      if (k >= 0) {
        S.uygulamalar.splice(k, 1);
        drawApps();
        save();
      }
    });
  if (r.status === 'ok') {
    u.n = (u.n || 0) + 1;
    u.son = Date.now();
    drawApps();
    save();
  }
}
// Drag an icon onto another to put it there
export let draggedApp = -1;
export const appMenu = (x: number, y: number, i: number) => {
  const l = S.uygulamalar,
    u = l[i];
  showMenu(x, y, [
    [L('Open'), () => openApp(i)],
    /\.exe$/i.test(u.yol) ? [L('Open as administrator'), () => openApp(i, true)] : 0,
    null,
    [
      L('Rename…'),
      async () => {
        const v = await askForm(L('Rename'), [{ label: L('Name'), v: u.ad, required: 1 }]);
        if (v?.[0]) {
          u.ad = v[0].slice(0, 60);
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
        toast(`"${u.ad}${L('" removed')}`, L('Undo'), () => {
          l.splice(i, 0, u);
          drawApps();
          save();
        });
      },
      'teh',
    ],
    null,
    cardSubmenu('uygulamalar'),
  ]);
};
// Add dialog: pick a desktop shortcut or find a file with Browse
export async function addApps() {
  const d = openWindow(
    `${L('<div class="ic"><div class="dh"><h1>Add an app or game</h1><button class="rb" data-kapat aria-label="Close" title="Close (Esc)">')}${SVG(ICONS.close)}${L('</button></div>\n    <p class="m">Pick from your desktop shortcuts or find an app on your computer (.exe, .lnk, Steam shortcut).</p>\n    <div class="secList" id="uygSec"><p class="m yuk">Reading desktop shortcuts…</p></div>\n    <div class="db"><button class="btn" id="uygGozat">Browse…</button><button class="btn" data-kapat>Cancel</button><button class="btn ana" id="uygTamam" disabled>Add</button></div></div>')}`,
    true,
  );
  const known = new Set(S.uygulamalar.map((u) => u.yol.toLocaleLowerCase(LOC))),
    selected = new Map<string, { name: string; path: string }>();
  const updateOk = () => {
    const b = d.querySelector<HTMLButtonElement>('#uygTamam')!;
    b.disabled = !selected.size;
    b.textContent = selected.size > 1 ? selected.size + Ln(' apps to add', selected.size, ' app to add') : L('Add');
  };
  const add = async (l: { name: string; path: string }[]) => {
    const r = await api('/api/apps/icons', { paths: l.map((u) => u.path) }),
      icons = r.status === 'ok' ? r.data : {};
    for (const u of l) S.uygulamalar.push({ ad: u.name.slice(0, 60), yol: u.path, simge: icons[u.path] || '' });
    drawApps();
    save();
    toast(l.length > 1 ? l.length + Ln(' apps added', l.length, ' app added') : l[0].name + L(' added'));
  };
  d.querySelector<HTMLElement>('#uygGozat')!.onclick = async () => {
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
  d.querySelector<HTMLElement>('#uygTamam')!.onclick = () => {
    const l = [...selected.values()];
    closeDialog(d);
    add(l);
  };
  const r = await api('/api/apps/desktop');
  if (!d.open) return;
  const l: { name: string; path: string }[] = r.status === 'ok' ? r.data : [],
    box = d.querySelector<HTMLElement>('#uygSec')!;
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
  $('#uygAra').oninput = filterApps;
  $('#uygAra').onkeydown = (e) => {
    if (e.key === 'Enter') {
      const b = $('#uyglar [data-u]:not([hidden]):not([data-u="+"])');
      if (b) openApp(+b.dataset.u!);
    } else if (e.key === 'Escape' && (e.target as HTMLInputElement).value) {
      e.stopPropagation();
      (e.target as HTMLInputElement).value = '';
      filterApps();
    }
  };
  $('#uyglar').onclick = $('#uygSon').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-u]');
    if (!b || !S) return;
    if (b.dataset.u === '+') addApps();
    else openApp(+b.dataset.u!);
  };
  $('#uygEkle').onclick = () => S && addApps();
  $('#uyglar').addEventListener('dragstart', (e) => {
    const b = (e.target as Element).closest?.('[data-u]') as HTMLElement | null | undefined;
    if (!b || b.dataset.u === '+') return e.preventDefault();
    draggedApp = +b.dataset.u!;
    e.dataTransfer!.effectAllowed = 'move';
    e.dataTransfer!.setData('text/plain', '');
    b.classList.add('surukle');
  });
  $('#uyglar').addEventListener('dragover', (e) => {
    const b = (e.target as Element).closest?.('[data-u]') as HTMLElement | null | undefined;
    if (draggedApp < 0 || !b || b.dataset.u === '+') return;
    e.preventDefault();
    for (const x of $('#uyglar').querySelectorAll('.hedef')) x.classList.toggle('hedef', x === b);
    b.classList.add('hedef');
  });
  $('#uyglar').addEventListener('drop', (e) => {
    const b = (e.target as Element).closest?.('[data-u]') as HTMLElement | null | undefined;
    if (draggedApp < 0 || !b || b.dataset.u === '+') return;
    e.preventDefault();
    const k = +b.dataset.u!,
      l = S.uygulamalar;
    if (k !== draggedApp) {
      l.splice(k, 0, l.splice(draggedApp, 1)[0]);
      save();
    }
    draggedApp = -1;
    drawApps();
  });
  $('#uyglar').addEventListener('dragend', () => {
    draggedApp = -1;
    for (const x of $('#uyglar').querySelectorAll('.surukle,.hedef')) x.classList.remove('surukle', 'hedef');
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
    if (S.uygulamalar[i]) {
      e.preventDefault();
      openApp(i);
    }
  });
}
