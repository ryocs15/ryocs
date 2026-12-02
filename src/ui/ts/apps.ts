import { $, C, IKON, SVG, api, esc, tost } from './core';
import { menu } from './menu';
import { kapat, pencere, sor } from './dialog';
import { grup, kartAltMenu } from './clock';
import { S, kaydet } from './state';
import { katla } from './search';
import type { AppEntry } from './types';

// Apps and games: added from desktop shortcuts or with Browse, opened on click
export const harfRenk = (a: string) => C[[...a].reduce((t, c) => t + c.charCodeAt(0), 0) % C.length];
export const uygSimge = (u: AppEntry) =>
  u.simge
    ? `<img src="${esc(u.simge)}" alt="">`
    : `<i style="--c:${harfRenk(u.ad)}">${esc((u.ad[0] || '?').toLocaleUpperCase(LOC))}</i>`;
export function uygCiz() {
  const l = S.uygulamalar;
  $('#uyglar').innerHTML = l.length
    ? l
        .map(
          (u, i) =>
            `<button class="uygB" data-u="${i}" draggable="true" title="${esc(u.ad)}${i < 9 ? ` (Alt+${i + 1})` : ''}${L(' — aç (sağ tık: düzenle, sürükle: sırala)">', ' — open (right-click: edit, drag: reorder)">')}${uygSimge(u)}<span>${esc(u.ad)}</span></button>`,
        )
        .join('') +
      `${L('<button class="uygB yeni" data-u="+" title="Uygulama ya da oyun ekle"><i>+</i><span>Ekle</span></button>', '<button class="uygB yeni" data-u="+" title="Add an app or game"><i>+</i><span>Add</span></button>')}`
    : `${L('<div class="uygBos"><p class="m">En çok kullandığın uygulamaları ve oyunları buraya ekle; tek tıkla açılsınlar.</p><button class="btn ana" data-u="+">Uygulama ekle</button></div>', '<div class="uygBos"><p class="m">Add the apps and games you use most; open them with one click.</p><button class="btn ana" data-u="+">Add app</button></div>')}`;
  // Recently opened: only visible while the card fills empty space (CSS)
  const son = l
    .map((u, i): [AppEntry, number] => [u, i])
    .filter(([u]) => u.son)
    .sort((a, b) => b[0].son! - a[0].son!)
    .slice(0, 8);
  const cok = l
      .map((u, i): [AppEntry, number] => [u, i])
      .filter(([u]) => u.n)
      .sort((a, b) => b[0].n! - a[0].n!)
      .slice(0, 6),
    en = cok[0]?.[0].n || 1;
  $('#uygSon').innerHTML = l.length
    ? L('<div class="uygBol"><div><h3>Son açılanlar</h3>', '<div class="uygBol"><div><h3>Recently opened</h3>') +
      (son.length
        ? son
            .map(
              ([u, i]) =>
                `<button data-u="${i}" title="${esc(u.ad)}${L(' — aç">', ' — open">')}${uygSimge(u)}<span>${esc(u.ad)}</span><small>${u.n}${Ln(' kez · ', ' times · ', u.n!, ' time · ')}${oncesi(u.son!)}</small></button>`,
            )
            .join('')
        : L('<p class="m">Açtığın uygulamalar burada görünür.</p>', '<p class="m">Apps you open appear here.</p>')) +
      L('</div><div><h3>En çok açılanlar</h3>', '</div><div><h3>Most opened</h3>') +
      (cok.length
        ? cok
            .map(
              ([u, i]) =>
                `<button data-u="${i}" title="${esc(u.ad)} — ${u.n}${Ln(' kez açıldı" style="background:linear-gradient(90deg,var(--ln) ', ' times opened" style="background:linear-gradient(90deg,var(--ln) ', u.n!, ' time opened" style="background:linear-gradient(90deg,var(--ln) ')}${(u.n! / en) * 100}%,transparent 0)">${uygSimge(u)}<span>${esc(u.ad)}</span><small>${u.n}</small></button>`,
            )
            .join('')
        : L('<p class="m">Henüz yok.</p>', '<p class="m">Nothing yet.</p>')) +
      '</div></div>'
    : '';
  uygSuz();
}
// App search (visible when the card is large): filters icons and lists, Enter opens the first
export function uygSuz() {
  const q = katla($('#uygAra').value.trim());
  for (const b of document.querySelectorAll<HTMLElement>('#uyglar [data-u],#uygSon [data-u]'))
    if (b.dataset.u !== '+') b.hidden = !!q && !katla(S.uygulamalar[+b.dataset.u!]?.ad).includes(q);
}
export const oncesi = (t: number) => {
  const dk = Math.floor((Date.now() - t) / 6e4);
  return dk < 1
    ? L('az önce', 'just now')
    : dk < 60
      ? Lf('{0} dk önce', '{0} min ago', dk)
      : dk < 1440
        ? Lf('{0} sa önce', '{0} h ago', Math.floor(dk / 60))
        : new Date(t).toLocaleDateString(LOC, { day: 'numeric', month: 'short' });
};
export async function uygAc(i: number, yonetici?: boolean) {
  const u = S.uygulamalar[i];
  if (!u) return;
  $(`#uyglar [data-u="${i}"]`)?.classList.remove('acil');
  void document.body.offsetWidth;
  $(`#uyglar [data-u="${i}"]`)?.classList.add('acil');
  const r = await api('/api/uygulama', { yol: u.yol, yonetici: !!yonetici });
  // a moved or uninstalled app: removing it is offered right in the message
  if (r.durum === 'ok') tost(u.ad + L(' açılıyor…', ' opening…'));
  else
    tost(
      u.ad + L(' açılamadı: ', ' could not be opened: ') + String(r.durum).slice(0, 120),
      L('Kaldır', 'Remove'),
      () => {
        const k = S.uygulamalar.indexOf(u);
        if (k >= 0) {
          S.uygulamalar.splice(k, 1);
          uygCiz();
          kaydet();
        }
      },
    );
  if (r.durum === 'ok') {
    u.n = (u.n || 0) + 1;
    u.son = Date.now();
    uygCiz();
    kaydet();
  }
}
// Drag an icon onto another to put it there
export let uygSur = -1;
export const uygMenu = (x: number, y: number, i: number) => {
  const l = S.uygulamalar,
    u = l[i];
  menu(x, y, [
    [L('Aç', 'Open'), () => uygAc(i)],
    /\.exe$/i.test(u.yol) ? [L('Yönetici olarak aç', 'Open as administrator'), () => uygAc(i, true)] : 0,
    null,
    [
      L('Yeniden adlandır…', 'Rename…'),
      async () => {
        const v = await sor(L('Yeniden adlandır', 'Rename'), [{ ad: L('Ad', 'Name'), v: u.ad, zorunlu: 1 }]);
        if (v?.[0]) {
          u.ad = v[0].slice(0, 60);
          uygCiz();
          kaydet();
        }
      },
    ],
    ...grup(
      L('Sıra', 'Order'),
      i > 0 && [
        L('Sola taşı', 'Move left'),
        () => {
          l.splice(i - 1, 0, l.splice(i, 1)[0]);
          uygCiz();
          kaydet();
        },
      ],
      i < l.length - 1 && [
        L('Sağa taşı', 'Move right'),
        () => {
          l.splice(i + 1, 0, l.splice(i, 1)[0]);
          uygCiz();
          kaydet();
        },
      ],
    ),
    null,
    [
      L('Kaldır', 'Remove'),
      () => {
        l.splice(i, 1);
        uygCiz();
        kaydet();
        tost(`"${u.ad}${L('" kaldırıldı', '" removed')}`, L('Geri al', 'Undo'), () => {
          l.splice(i, 0, u);
          uygCiz();
          kaydet();
        });
      },
      'teh',
    ],
    null,
    kartAltMenu('uygulamalar'),
  ]);
};
// Add dialog: pick a desktop shortcut or find a file with Browse
export async function uygEkle() {
  const d = pencere(
    `${L('<div class="ic"><div class="dh"><h1>Uygulama ya da oyun ekle</h1><button class="rb" data-kapat aria-label="Kapat" title="Kapat (Esc)">', '<div class="ic"><div class="dh"><h1>Add an app or game</h1><button class="rb" data-kapat aria-label="Close" title="Close (Esc)">')}${SVG(IKON.kapat)}${L('</button></div>\n    <p class="m">Masaüstündeki kısayollardan seç ya da bilgisayarında bir uygulama bul (.exe, .lnk, Steam kısayolu).</p>\n    <div class="secList" id="uygSec"><p class="m yuk">Masaüstü kısayolları okunuyor…</p></div>\n    <div class="db"><button class="btn" id="uygGozat">Gözat…</button><button class="btn" data-kapat>Vazgeç</button><button class="btn ana" id="uygTamam" disabled>Ekle</button></div></div>', '</button></div>\n    <p class="m">Pick from your desktop shortcuts or find an app on your computer (.exe, .lnk, Steam shortcut).</p>\n    <div class="secList" id="uygSec"><p class="m yuk">Reading desktop shortcuts…</p></div>\n    <div class="db"><button class="btn" id="uygGozat">Browse…</button><button class="btn" data-kapat>Cancel</button><button class="btn ana" id="uygTamam" disabled>Add</button></div></div>')}`,
    true,
  );
  const var_ = new Set(S.uygulamalar.map((u) => u.yol.toLocaleLowerCase(LOC))),
    secili = new Map<string, { ad: string; yol: string }>();
  const tamam = () => {
    const b = d.querySelector<HTMLButtonElement>('#uygTamam')!;
    b.disabled = !secili.size;
    b.textContent =
      secili.size > 1
        ? secili.size + Ln(' uygulama ekle', ' apps to add', secili.size, ' app to add')
        : L('Ekle', 'Add');
  };
  const ekle = async (l: { ad: string; yol: string }[]) => {
    const r = await api('/api/simgeler', { yollar: l.map((u) => u.yol) }),
      sm = r.durum === 'ok' ? r.veri : {};
    for (const u of l) S.uygulamalar.push({ ad: u.ad.slice(0, 60), yol: u.yol, simge: sm[u.yol] || '' });
    uygCiz();
    kaydet();
    tost(
      l.length > 1
        ? l.length + Ln(' uygulama eklendi', ' apps added', l.length, ' app added')
        : l[0].ad + L(' eklendi', ' added'),
    );
  };
  d.querySelector<HTMLElement>('#uygGozat')!.onclick = async () => {
    const r = await api('/api/dosya-sec', {});
    if (r.durum !== 'ok' || !r.veri) return;
    const yol = r.veri,
      ad = yol
        .split('\\')
        .pop()
        .replace(/\.(exe|lnk|url|appref-ms)$/i, '');
    if (var_.has(yol.toLocaleLowerCase(LOC))) return tost(ad + L(' zaten ekli', ' is already added'));
    kapat(d);
    ekle([{ ad, yol }]);
  };
  d.querySelector<HTMLElement>('#uygTamam')!.onclick = () => {
    const l = [...secili.values()];
    kapat(d);
    ekle(l);
  };
  const r = await api('/api/kisayollar');
  if (!d.open) return;
  const l: { ad: string; yol: string }[] = r.durum === 'ok' ? r.veri : [],
    kut = d.querySelector<HTMLElement>('#uygSec')!;
  if (!l.length) {
    kut.innerHTML = L(
      '<p class="m">Masaüstünde kısayol bulunamadı. Gözat ile ekleyebilirsin.</p>',
      '<p class="m">No shortcuts found on the desktop. Use Browse to add one.</p>',
    );
    return;
  }
  kut.innerHTML = l
    .map((u, i) => {
      const ekli = var_.has(u.yol.toLocaleLowerCase(LOC));
      return `<button data-k="${i}" aria-pressed="false"${ekli ? L(' disabled title="Zaten ekli"', ' disabled title="Already added"') : ''}><i></i><span>${esc(u.ad)}</span></button>`;
    })
    .join('');
  kut.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-k]');
    if (!b) return;
    const u = l[+b.dataset.k!],
      on = !secili.has(u.yol);
    on ? secili.set(u.yol, u) : secili.delete(u.yol);
    b.setAttribute('aria-pressed', on);
    tamam();
  };
  const sm = await api('/api/simgeler', { yollar: l.map((u) => u.yol) });
  if (sm.durum === 'ok' && d.open)
    for (const b of kut.querySelectorAll<HTMLElement>('[data-k]')) {
      const s = sm.veri[l[+b.dataset.k!].yol];
      if (s) b.querySelector('i')!.outerHTML = `<img src="${esc(s)}" alt="">`;
    }
}
// wiring, run once by main.ts at startup
export function initApps() {
  $('#uygAra').oninput = uygSuz;
  $('#uygAra').onkeydown = (e) => {
    if (e.key === 'Enter') {
      const b = $('#uyglar [data-u]:not([hidden]):not([data-u="+"])');
      if (b) uygAc(+b.dataset.u!);
    } else if (e.key === 'Escape' && (e.target as HTMLInputElement).value) {
      e.stopPropagation();
      (e.target as HTMLInputElement).value = '';
      uygSuz();
    }
  };
  $('#uyglar').onclick = $('#uygSon').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-u]');
    if (!b || !S) return;
    if (b.dataset.u === '+') uygEkle();
    else uygAc(+b.dataset.u!);
  };
  $('#uygEkle').onclick = () => S && uygEkle();
  $('#uyglar').addEventListener('dragstart', (e) => {
    const b = (e.target as Element).closest?.('[data-u]') as HTMLElement | null | undefined;
    if (!b || b.dataset.u === '+') return e.preventDefault();
    uygSur = +b.dataset.u!;
    e.dataTransfer!.effectAllowed = 'move';
    e.dataTransfer!.setData('text/plain', '');
    b.classList.add('surukle');
  });
  $('#uyglar').addEventListener('dragover', (e) => {
    const b = (e.target as Element).closest?.('[data-u]') as HTMLElement | null | undefined;
    if (uygSur < 0 || !b || b.dataset.u === '+') return;
    e.preventDefault();
    for (const x of $('#uyglar').querySelectorAll('.hedef')) x.classList.toggle('hedef', x === b);
    b.classList.add('hedef');
  });
  $('#uyglar').addEventListener('drop', (e) => {
    const b = (e.target as Element).closest?.('[data-u]') as HTMLElement | null | undefined;
    if (uygSur < 0 || !b || b.dataset.u === '+') return;
    e.preventDefault();
    const k = +b.dataset.u!,
      l = S.uygulamalar;
    if (k !== uygSur) {
      l.splice(k, 0, l.splice(uygSur, 1)[0]);
      kaydet();
    }
    uygSur = -1;
    uygCiz();
  });
  $('#uyglar').addEventListener('dragend', () => {
    uygSur = -1;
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
      uygAc(i);
    }
  });
}
