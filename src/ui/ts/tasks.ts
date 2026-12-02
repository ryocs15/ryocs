import { $, IKON, K, P, SVG, TEK, animMs, esc, gunStr, kisaTarih, tekAd, tekCoz, tekGun, tost, yerel } from './core';
import { menu } from './menu';
import { sor } from './dialog';
import { grup, kartAltMenu } from './clock';
import { bar7, ekYaz } from './extras';
import { A, S, ara, eslesir, kaydet } from './state';
import { gorevCoz, sonraki } from './taskdates';
import { aliskanlikCiz } from './habits';
import { altEkle, altIsaretle } from './subtasks';
import { notSay } from './notes';
import { setters } from './test';
import type { MenuItem, Todo } from './types';
export let yeniGorev: Todo | null = null;

// Tasks and habits
export let sekme = 'gorev',
  suz = 'tumu',
  surukI: number | null = null;
export function gorunur(t: Todo) {
  if (!eslesir(t.t) && !(ara() && t.alt?.some((a) => eslesir(a.t)))) return false; // search finds a task by its subtasks too
  if (t.d && A('bitenGizle') && !ara()) return false; // card setting: completed tasks hidden (still found by search)
  if (suz === 'bugun') return !!t.due && t.due.slice(0, 10) === gunStr(new Date());
  if (suz === 'geciken') return !t.d && !!t.due && new Date(t.due) < new Date();
  return true;
}
export function ciz() {
  for (const b of $('#sekme').children as HTMLCollectionOf<HTMLElement>)
    b.setAttribute('aria-pressed', b.dataset.v === sekme);
  const g = sekme === 'gorev';
  $('#suzEt').hidden = !g || suz === 'tumu';
  $('#suzEt').innerHTML = SUZ[suz] + SVG(IKON.kapat);
  $('#sonBtn').hidden = !g;
  if (!g) sonAc(false);
  $('#yeni').placeholder = g
    ? L('Yeni görev (Ctrl+N)', 'New task (Ctrl+N)')
    : L('Yeni alışkanlık (Ctrl+N)', 'New habit (Ctrl+N)');
  $('#yeni').setAttribute('aria-label', g ? L('Yeni görev', 'New task') : L('Yeni alışkanlık', 'New habit'));
  if (g) gorevCiz();
  else aliskanlikCiz();
  notSay();
  gorevEk();
}
// Tasks extra (when the card is large): today's progress ring, overdue tasks, completed in the last 7 days
export function gorevEk() {
  let h = '';
  if (sekme === 'gorev' && S.todos.length) {
    const bg = gunStr(new Date()),
      bt = S.todos.filter((t) => t.due?.slice(0, 10) === bg),
      l = bt.length ? bt : S.todos,
      tam = l.filter((t) => t.d).length;
    const gec = S.todos.filter((t) => !t.d && t.due && new Date(t.due) < new Date()).length;
    h =
      `<div class="gOzet"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" fill="none" stroke="var(--ln)" stroke-width="4"/><circle cx="18" cy="18" r="15" fill="none" stroke="var(--ye)" stroke-width="4" stroke-linecap="round" pathLength="100" stroke-dasharray="${(tam / l.length) * 100} 100"/></svg>` +
      `<div><b>${tam}/${l.length}</b><small>${bt.length ? L('bugünkü görev tamamlandı', "of today's tasks done") : L('görev tamamlandı', 'tasks done')}</small>${gec && suz !== 'geciken' ? `<button class="cip" data-gec>${gec}${Ln(' gecikmiş görevi göster</button>', ' overdue tasks</button>', gec, ' overdue task</button>')}` : ''}</div></div>` +
      `${L('<div><h3>Son 7 günde tamamlanan</h3>', '<div><h3>Completed in the last 7 days</h3>')}${bar7(S.biten, L('görev', 'tasks'))}</div>`;
  }
  ekYaz('#gorevEk', h);
}
export function gorevCiz() {
  const simdi = new Date(),
    tasinir = !ara() && suz === 'tumu';
  const satir = (t: Todo, i: number) => {
    const z = t.due && new Date(t.due),
      p = P[t.p!] || P[0];
    const zs = z
      ? `<small class="${!t.d && z < simdi ? 'gec' : ''}">${t.tek ? `<span title="${tekAd(t.tek)}">${SVG(IKON.tekrar)}</span>` : ''}${kisaTarih(z)}</small>`
      : '';
    const al = t.alt || [],
      ab = al.filter((a) => a.d).length;
    return (
      `<div class="row${t.d ? ' done' : ''}${t === yeniGorev ? ' yeni' : ''}" data-r="${i}" draggable="${tasinir}"><button class="dot" style="--c:${p.c}" data-i="${i}" aria-label="${t.d ? L('Geri al', 'Undo') : L('Tamamla', 'Complete')}: ${esc(t.t)} (${p.ad})"></button><span title="${esc(t.t)}">${esc(t.t)}</span>${al.length ? `<small class="altSay${ab === al.length ? ' tam' : ''}">${ab}/${al.length}</small>` : ''}${zs}<button class="x" data-x="${i}${L('" aria-label="Sil: ', '" aria-label="Delete: ')}${esc(t.t)}${L('" title="Sil">', '" title="Delete">')}${SVG(IKON.kapat)}</button></div>` +
      (al.length
        ? `<div class="alt${t.d ? ' done' : ''}" data-ar="${i}">${al.map((a, j) => `<div class="altO${a.d ? ' bitti' : ''}" data-ao="${i}:${j}"><button class="altK" data-ai="${i}:${j}" role="checkbox" aria-checked="${!!a.d}" aria-label="${esc(a.t)}"></button><span>${esc(a.t)}</span></div>`).join('')}</div>`
        : '')
    );
  };
  const html = S.todos.map((t, i) => (gorunur(t) ? satir(t, i) : '')).join('');
  $('#todos').innerHTML =
    html ||
    `<p class="m">${ara() || suz !== 'tumu' ? L('Eşleşen görev yok.', 'No matching tasks.') : L('Liste boş. Aşağıdan ekleyin.', 'The list is empty. Add one below.')}</p>`;
  if (yeniGorev) {
    $('#todos .yeni')?.scrollIntoView({ block: 'nearest' });
    yeniGorev = null;
  }
  sayac();
}
// Short bounce when a number changes (counter, rounds, temperature); not on first write
export function sayiPop(el: HTMLElement | null | undefined) {
  if (!el || K.dataset.anim === 'off') return;
  el.classList.remove('pop');
  void el.offsetWidth;
  el.classList.add('pop');
}
// A tab the user switches to: its content fades in from slightly below (not on refreshes). sec: selector of one or more elements.
export function gecisOynat(sec: string) {
  if (K.dataset.anim === 'off') return;
  for (const el of document.querySelectorAll<HTMLElement>(sec)) {
    el.classList.remove('gecis');
    void el.offsetWidth;
    el.classList.add('gecis');
  }
}
// Rows that appear on a refresh slide in; rows already on screen stay still. k: list name, l: [[row element, id]].
// The first drawing of a list animates nothing (startup, switching tabs).
export const satirSon = new Map();
export function yeniSatirlar(k: string, l: [HTMLElement, unknown][]) {
  const o = satirSon.get(k);
  satirSon.set(k, new Set(l.map((x) => x[1])));
  if (!o || K.dataset.anim === 'off') return;
  for (const [el, id] of l) if (!o.has(id)) el.classList.add('satirGir');
}
// a row leaving (deleted, hidden) shrinks away, then fn redraws
export function satirCik(els: (Element | null)[], fn: () => void) {
  els = els.filter(Boolean);
  if (!els.length || K.dataset.anim === 'off') return fn();
  for (const e of els as Element[]) e.classList.add('cik');
  setTimeout(fn, animMs(220));
}
export function sayac() {
  const e = $('#sayac'),
    y =
      sekme === 'gorev'
        ? S.todos.length
          ? S.todos.filter((t) => t.d).length + '/' + S.todos.length
          : ''
        : S.aliskanlik.length
          ? L('bugün ', 'today ') +
            S.aliskanlik.filter((h) => h.g?.[gunStr(new Date())]).length +
            '/' +
            S.aliskanlik.length
          : '';
  if (e.textContent === y) return;
  const once = e.textContent;
  e.textContent = y;
  if (once && y && once.split('/')[1] === y.split('/')[1]) sayiPop(e); // on number change, not on tab change
}
// Complete/undo: updates the row without redrawing so the transition is visible. A repeating task moves to its next time.
export const bitenSay = (d: number) => {
  const g = gunStr(new Date());
  S.biten[g] = Math.max(0, (S.biten[g] || 0) + d);
}; // number completed per day (tasks extra chart)
export function isaretle(i: number) {
  const t = S.todos[i],
    r = $(`#todos [data-r="${i}"]`);
  if (t.tek && !t.d) {
    const eski = { due: t.due, n: t.n, alt: t.alt && t.alt.map((a) => ({ ...a })) };
    if (t.tek === 'ay') t.ayGun ??= new Date(t.due!).getDate();
    t.due = sonraki(t.due, t.tek, new Date(), t.ayGun);
    delete t.n;
    bitenSay(1);
    if (t.alt) for (const a of t.alt) a.d = false; // the next time starts with its subtasks open
    ciz();
    kaydet();
    return tost(L('Sonraki: ', 'Next: ') + kisaTarih(new Date(t.due)), L('Geri al', 'Undo'), () => {
      t.due = eski.due;
      if (eski.n) t.n = eski.n;
      if (eski.alt) t.alt = eski.alt;
      bitenSay(-1);
      ciz();
      kaydet();
    });
  }
  t.d = !t.d;
  bitenSay(t.d ? 1 : -1);
  gorevEk();
  if (r) {
    r.classList.toggle('done', t.d);
    r.classList.remove('bitti');
    if (t.d) {
      void r.offsetWidth;
      r.classList.add('bitti');
    } // ✓ and dot bounce
    (r.firstChild as HTMLElement).setAttribute(
      'aria-label',
      (t.d ? L('Geri al', 'Undo') : L('Tamamla', 'Complete')) + ': ' + t.t,
    );
    r.querySelector('small')?.classList.toggle('gec', !t.d && new Date(t.due!) < new Date());
  }
  if (suz !== 'tumu') setTimeout(ciz, animMs(400));
  sayac();
  kaydet();
}
export function sil(i: number) {
  const t = S.todos[i];
  $(`#todos [data-r="${i}"]`)?.classList.add('cik');
  setTimeout(() => {
    const k = S.todos.indexOf(t);
    if (k < 0) return;
    S.todos.splice(k, 1);
    ciz();
    kaydet();
    tost(L('Görev silindi', 'Task deleted'), L('Geri al', 'Undo'), () => {
      S.todos.splice(Math.min(k, S.todos.length), 0, t);
      yeniGorev = t;
      ciz();
      kaydet();
    });
  }, animMs(210));
}
export function tasi(a: number, b: number) {
  if (a === b || b < 0 || b >= S.todos.length) return false;
  const [t] = S.todos.splice(a, 1);
  S.todos.splice(b, 0, t);
  ciz();
  kaydet();
  return true;
}
export async function duzenle(i: number) {
  const t = S.todos[i],
    v = await sor(L('Görevi düzenle', 'Edit task'), [
      { ad: L('Görev', 'Task'), v: t.t, zorunlu: 1 },
      { ad: L('Hatırlatma zamanı (isteğe bağlı)', 'Reminder time (optional)'), tip: 'datetime-local', v: t.due },
      { ad: L('Öncelik', 'Priority'), secenek: Object.fromEntries(P.map((p, k) => [k, p.ad])), v: t.p || 0 },
      { ad: L('Tekrar', 'Repeat'), secenek: TEK, v: tekGun(t.tek) ? '' : t.tek || '' },
      {
        ad: L('Ya da belirli günler', 'Or specific days'),
        v: tekGun(t.tek) ? tekAd(t.tek).slice(4) : '',
        ipucu: L('ör. Pzt, Çar, Cum', 'e.g. Mon, Wed, Fri'),
      },
    ]);
  if (!v || !v[0]) return;
  let [ad, due, p, tek, gunler] = v;
  if (tekCoz(gunler)) tek = tekCoz(gunler); // typed days take precedence over the choice
  if (tek && !due) {
    const b = new Date();
    b.setHours(9, 0, 0, 0);
    due = b > new Date() ? yerel(b) : sonraki(yerel(b), tek);
  } // a repeat needs a time
  if (due !== (t.due || '') || tek !== (t.tek || '')) {
    delete t.ayGun;
  } // a new date or repeat: the monthly day comes from the new date
  if (due !== (t.due || '')) {
    delete t.n;
    if (due) t.due = due;
    else delete t.due;
  } // remind again if the time changed
  t.t = ad.slice(0, 200);
  if (+p) t.p = +p;
  else delete t.p;
  if (tek) t.tek = tek;
  else delete t.tek;
  ciz();
  kaydet();
}
export const gorevMenu = (x: number, y: number, i: number) => {
  const t = S.todos[i],
    oncelik = (k: number) => () => {
      if (k) t.p = k;
      else delete t.p;
      ciz();
      kaydet();
    };
  menu(x, y, [
    [
      t.d
        ? L('Geri al', 'Undo')
        : t.tek
          ? L('Tamamla (sonrakine geç)', 'Complete (move to next)')
          : L('Tamamla', 'Complete'),
      () => isaretle(i),
    ],
    [L('Düzenle…', 'Edit…'), () => duzenle(i)],
    [L('Alt görev ekle…', 'Add subtask…'), () => altEkle(i)],
    null,
    [L('Öncelik', 'Priority'), P.map((p, k) => [p.ad, oncelik(k), (t.p || 0) === k ? 'sec' : ''])],
    ...grup(
      L('Hatırlatıcı', 'Reminder'),
      t.due && !t.d && [L('1 saat ertele', 'Snooze 1 hour'), () => ertele(t, 'saat')],
      t.due && !t.d && [L('Yarına ertele', 'Snooze until tomorrow'), () => ertele(t, 'yarin')],
      t.due && [
        L('Hatırlatıcıyı kaldır', 'Remove reminder'),
        () => {
          delete t.due;
          delete t.n;
          delete t.tek;
          ciz();
          kaydet();
        },
      ],
    ),
    ...grup(
      L('Sıra', 'Order'),
      i > 0 && [L('Yukarı taşı', 'Move up'), () => tasi(i, i - 1)],
      i < S.todos.length - 1 && [L('Aşağı taşı', 'Move down'), () => tasi(i, i + 1)],
    ),
    null,
    [L('Sil', 'Delete'), () => sil(i), 'teh'],
    null,
    kartAltMenu('gorevler'),
  ]);
};
// Snooze: an hour from now, or tomorrow at the same time of day (09:00 if it had none); the reminder comes again
export function ertele(t: Todo, ne: string) {
  const d =
    ne === 'saat'
      ? new Date(Date.now() + 36e5)
      : (() => {
          const z = t.due ? new Date(t.due) : new Date();
          const y = new Date();
          y.setDate(y.getDate() + 1);
          y.setHours(t.due ? z.getHours() : 9, t.due ? z.getMinutes() : 0, 0, 0);
          return y;
        })();
  t.due = yerel(d);
  delete t.n;
  ciz();
  kaydet();
  tost(L('Ertelendi: ', 'Snoozed: ') + kisaTarih(d));
}
// the row under the pointer; a task's subtask list counts as the task
export const hedefSatir = (e: Event) =>
  (e.target as Element).closest<HTMLElement>('[data-r]') ||
  $(`#todos [data-r="${(e.target as Element).closest<HTMLElement>('[data-ar]')?.dataset.ar}"]`);
export const SUZ: Record<string, string> = {
  tumu: L('Tümü', 'All'),
  bugun: L('Bugün', 'Today'),
  geciken: L('Geciken', 'Overdue'),
};
export function sonAc(ac: boolean) {
  $('#son').hidden = !ac;
  $('#sonBtn').setAttribute('aria-expanded', ac);
  if (!ac) $('#son').value = '';
  $('#sonBtn').classList.toggle('dolu', ac && !!$('#son').value);
}
// Shows a task/habit in its list: switches tab, removes the filter, scrolls to the row and highlights it
export function gorevGoster(t: string, i: number) {
  if (sekme !== t) $(`#sekme [data-v=${t}]`)!.click();
  if (suz !== 'tumu') {
    suz = 'tumu';
    ciz();
  }
  const r = $(`#todos [data-${t === 'gorev' ? 'r' : 'h'}="${i}"]`);
  if (!r) return;
  r.scrollIntoView({ block: 'center', behavior: 'smooth' });
  r.classList.remove('vurgu');
  void r.offsetWidth;
  r.classList.add('vurgu');
}
// wiring, run once by main.ts at startup
export function initTasks() {
  $('#gorevEk').onclick = (e) => {
    if ((e.target as Element).closest<HTMLElement>('[data-gec]')) {
      suz = 'geciken';
      ciz();
    }
  };
  $('#todos').onclick = (e) => {
    const ai = (e.target as Element).closest<HTMLElement>('[data-ai]')?.dataset.ai;
    if (ai) {
      const [i, j] = ai.split(':');
      return altIsaretle(+i, +j);
    }
    const { i, x, h, gun } = (e.target as HTMLElement).dataset;
    if (gun !== undefined) {
      const a = S.aliskanlik[h as unknown as number];
      a.g = a.g || {};
      if (a.g[gun]) delete a.g[gun];
      else a.g[gun] = 1;
      ciz();
      kaydet();
      return;
    }
    if (i !== undefined) isaretle(+i);
    else if (x !== undefined) sil(+x);
  };
  $('#todos').ondblclick = (e) => {
    const r = (e.target as Element).closest<HTMLElement>('[data-r]');
    if (r && !(e.target as Element).closest<HTMLElement>('button')) duzenle(+r.dataset.r!);
  };
  $('#todos').onkeydown = (e) => {
    const i = (e.target as HTMLElement).dataset.i;
    if (i === undefined || !e.altKey || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const j = +i + (e.key === 'ArrowUp' ? -1 : 1);
    if (tasi(+i, j)) $(`#todos [data-i="${j}"]`)?.focus();
  };
  $('#todos').ondragstart = (e) => {
    const r = (e.target as Element).closest<HTMLElement>('[data-r]');
    if (!r) return;
    surukI = +r.dataset.r!;
    r.classList.add('suruk');
    e.dataTransfer!.effectAllowed = 'move';
  };
  $('#todos').ondragover = (e) => {
    if (surukI === null) return;
    e.preventDefault();
    const r = hedefSatir(e);
    for (const x of document.querySelectorAll('.ustu')) if (x !== r) x.classList.remove('ustu');
    r?.classList.add('ustu');
  };
  $('#todos').ondrop = (e) => {
    e.preventDefault();
    const r = hedefSatir(e);
    if (r && surukI !== null) {
      const a = surukI;
      surukI = null;
      tasi(a, +r.dataset.r!);
    }
  };
  $('#todos').ondragend = () => {
    surukI = null;
    ciz();
  };
  $('#sekme').onclick = (e) => {
    const v = (e.target as HTMLElement).dataset.v;
    if (v && S && v !== sekme) {
      sekme = v;
      ciz();
      gecisOynat('#todos');
    }
  };
  $('#suzEt').onclick = () => {
    suz = 'tumu';
    ciz();
  };
  $('#tmenu').onclick = (e) => {
    if (!S) return;
    const b = (e.currentTarget as HTMLElement).getBoundingClientRect();
    if (sekme !== 'gorev')
      return menu(b.right - 190, b.bottom + 6, [[L('Yeni alışkanlık', 'New habit'), () => $('#yeni').focus()]]);
    const eski = S.todos,
      biten = eski.filter((t) => t.d).length;
    menu(b.right - 190, b.bottom + 6, [
      ...Object.keys(SUZ).map((v): MenuItem => [
        L('Göster: ', 'Show: ') + SUZ[v],
        () => {
          suz = v;
          ciz();
        },
        suz === v ? 'sec' : '',
      ]),
      null,
      [
        L('Tümünü tamamla', 'Complete all'),
        () => {
          let n = 0;
          for (const t of S.todos)
            if (!t.tek && !t.d) {
              t.d = true;
              n++;
            }
          bitenSay(n);
          ciz();
          kaydet();
        },
      ], // counted for the 7-day chart like single ones
      [
        L('Önceliğe göre sırala', 'Sort by priority'),
        () => {
          const o = S.todos.slice();
          S.todos.sort((a, b) => (b.p || 0) - (a.p || 0) || (a.d as unknown as number) - (b.d as unknown as number));
          ciz();
          kaydet();
          tost(L('Sıralandı', 'Sorted'), L('Geri al', 'Undo'), () => {
            S.todos = o;
            ciz();
            kaydet();
          });
        },
      ],
      null,
      [
        `${L('Tamamlananları temizle (', 'Clear completed (')}${biten})`,
        () => {
          if (!biten) return tost(L('Tamamlanmış görev yok', 'No completed tasks'));
          S.todos = eski.filter((t) => !t.d);
          ciz();
          kaydet();
          tost(biten + Ln(' görev silindi', ' tasks deleted', biten, ' task deleted'), L('Geri al', 'Undo'), () => {
            S.todos = eski;
            ciz();
            kaydet();
          });
        },
        'teh',
      ],
    ]);
  };
  $('#sonBtn').onclick = () => {
    const ac = $('#son').hidden;
    sonAc(ac as boolean);
    if (ac) $('#son').focus();
  };
  $('#son').oninput = () => $('#sonBtn').classList.toggle('dolu', !!$('#son').value);
  $('#tform').onsubmit = (e) => {
    e.preventDefault();
    const t = $('#yeni').value.trim(),
      due = $('#son').value;
    if (!t || !S) return;
    if (sekme === 'aliskanlik') {
      S.aliskanlik.push({ ad: t.slice(0, 100), g: {} });
      $('#yeni').value = '';
      ciz();
      kaydet();
      return;
    }
    if (suz !== 'tumu') suz = 'tumu'; // yeni görev süzgeçte gizli kalmasın
    const c = due ? { t } : gorevCoz(t); // a date typed in the text, unless one was picked
    S.todos.push((yeniGorev = due ? { t, d: false, due } : c.due ? { t: c.t, d: false, due: c.due } : { t, d: false }));
    if (c.due) tost(L('Hatırlatma: ', 'Reminder: ') + kisaTarih(new Date(c.due)));
    $('#yeni').value = '';
    sonAc(false);
    ciz();
    kaydet();
  };
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  sekme: (v: string) => (sekme = v),
  suz: (v: string) => (suz = v),
});
