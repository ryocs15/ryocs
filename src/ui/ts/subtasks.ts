import { $, K, animMs } from './core';
import { showMenu } from './menu';
import { askForm } from './dialog';
import { S, save } from './state';
import { drawTasks } from './tasks';
// Subtasks: t.alt = [{t, d}]. Ticking them does not complete the task; a repeating task starts its subtasks over at the next date.
export function toggleSubtask(i: number, j: number) {
  const a = S.todos[i]?.alt?.[j];
  if (!a) return;
  a.d = !a.d;
  drawTasks();
  save();
}
export async function addSubtask(i: number) {
  const t = S.todos[i],
    v = await askForm(
      L('Add subtask'),
      [
        {
          label: L('Subtask'),
          required: 1,
          hint: L('Separate several with commas'),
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
  drawTasks();
  save();
}
export function subtaskMenu(x: number, y: number, i: number, j: number) {
  const t = S.todos[i],
    a = t?.alt?.[j];
  if (!a) return;
  showMenu(x, y, [
    [a.d ? L('Undo') : L('Complete'), () => toggleSubtask(i, j)],
    [
      L('Edit…'),
      async () => {
        const v = await askForm(L('Edit subtask'), [{ label: L('Subtask'), v: a.t, required: 1 }]);
        if (v?.[0]) {
          a.t = v[0].slice(0, 200);
          drawTasks();
          save();
        }
      },
    ],
    null,
    [
      L('Delete'),
      () => {
        const el = $(`#todos [data-ao="${i}:${j}"]`);
        const finish = () => {
          t.alt!.splice(j, 1);
          if (!t.alt!.length) delete t.alt;
          drawTasks();
          save();
        };
        if (el && K.dataset.anim !== 'off') {
          el.classList.add('cik');
          setTimeout(finish, animMs(250));
        } else finish();
      },
      'teh',
    ],
  ]);
}
