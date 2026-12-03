import type { Habit } from './types';
import { $, COLORS, esc, dayStr, toast } from './core';
import { showMenu } from './menu';
import { askForm } from './dialog';
import { cardSubmenu } from './clock';
import { S, searchText, matchesSearch, save } from './state';
import { drawTasks, drawTaskCount } from './tasks';
// Habits: ticks of the last 7 days and streak length
export function streak(h: Habit) {
  const d = new Date();
  let n = 0;
  if (!h.days?.[dayStr(d)]) d.setDate(d.getDate() - 1); // if today is not ticked yet, the streak is not counted as broken
  while (h.days?.[dayStr(d)]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
export function drawHabits() {
  const days = [...Array(7)].map((_, k) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + k);
    return d;
  });
  const html = S.habits
    .map((h, i) =>
      !matchesSearch(h.name)
        ? ''
        : `<div class="row" data-h="${i}"><span class="dot" style="--c:${COLORS[i % 4]}"></span><span title="${esc(h.name)}">${esc(h.name)}</span><span class="week7">${days
            .map((d) => {
              const g = dayStr(d),
                on = !!h.days?.[g];
              return `<button class="habitDay${on ? ' on' : ''}" data-h="${i}" data-day="${g}" aria-pressed="${on}" aria-label="${esc(h.name)}, ${d.toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' })}" title="${d.toLocaleDateString(LOC, { weekday: 'short', day: 'numeric', month: 'short' })}"></button>`;
            })
            .join(
              '',
            )}</span><small title="${L('Days in a row')}">${streak(h)}${Ln(' days</small></div>', streak(h), ' day</small></div>')}`,
    )
    .join('');
  $('#todos').innerHTML =
    html ||
    `<p class="m">${searchText() ? L('No matching habits.') : L('Drinking water, a walk, reading… Add the things you want to tick off every day below.')}</p>`;
  drawTaskCount();
}
export const habitMenu = (x: number, y: number, i: number) => {
  const h = S.habits[i];
  showMenu(x, y, [
    [
      L('Rename…'),
      async () => {
        const v = await askForm(L('Habit'), [{ label: L('Name'), v: h.name, required: 1 }]);
        if (v?.[0]) {
          h.name = v[0].slice(0, 100);
          drawTasks();
          save();
        }
      },
    ],
    null,
    [
      L('Delete'),
      () => {
        S.habits.splice(i, 1);
        drawTasks();
        save();
        toast(`"${h.name}" ${L('deleted')}`, L('Undo'), () => {
          S.habits.splice(i, 0, h);
          drawTasks();
          save();
        });
      },
      'danger',
    ],
    null,
    cardSubmenu('gorevler'),
  ]);
};
