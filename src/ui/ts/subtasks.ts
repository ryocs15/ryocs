import { $, K, animMs } from './core';
import { menu } from './menu';
import { sor } from './dialog';
import { S, kaydet } from './state';
import { ciz } from './tasks';
// Subtasks: t.alt = [{t, d}]. Ticking them does not complete the task; a repeating task starts its subtasks over at the next date.
export function altIsaretle(i: number, j: number) {
  const a = S.todos[i]?.alt?.[j];
  if (!a) return;
  a.d = !a.d;
  ciz();
  kaydet();
}
export async function altEkle(i: number) {
  const t = S.todos[i],
    v = await sor(
      L('Add subtask'),
      [
        {
          ad: L('Subtask'),
          zorunlu: 1,
          ipucu: L('Separate several with commas'),
        },
      ],
      L('Add'),
    );
  const l = (v?.[0] || '')
    .split(',')
    .map((s) => s.trim().slice(0, 200))
    .filter(Boolean);
  if (!t || !l.length) return;
  t.alt = [...(t.alt || []), ...l.map((s) => ({ t: s, d: false }))].slice(0, 30);
  ciz();
  kaydet();
}
export function altMenu(x: number, y: number, i: number, j: number) {
  const t = S.todos[i],
    a = t?.alt?.[j];
  if (!a) return;
  menu(x, y, [
    [a.d ? L('Undo') : L('Complete'), () => altIsaretle(i, j)],
    [
      L('Edit…'),
      async () => {
        const v = await sor(L('Edit subtask'), [{ ad: L('Subtask'), v: a.t, zorunlu: 1 }]);
        if (v?.[0]) {
          a.t = v[0].slice(0, 200);
          ciz();
          kaydet();
        }
      },
    ],
    null,
    [
      L('Delete'),
      () => {
        const el = $(`#todos [data-ao="${i}:${j}"]`);
        const bitir = () => {
          t.alt!.splice(j, 1);
          if (!t.alt!.length) delete t.alt;
          ciz();
          kaydet();
        };
        if (el && K.dataset.anim !== 'off') {
          el.classList.add('cik');
          setTimeout(bitir, animMs(250));
        } else bitir();
      },
      'teh',
    ],
  ]);
}
