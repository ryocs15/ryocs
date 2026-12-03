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
  if (!h.g?.[dayStr(d)]) d.setDate(d.getDate() - 1); // if today is not ticked yet, the streak is not counted as broken
  while (h.g?.[dayStr(d)]) {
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
  const html = S.aliskanlik
    .map((h, i) =>
      !matchesSearch(h.ad)
        ? ''
        : `<div class="row" data-h="${i}"><span class="dot" style="--c:${COLORS[i % 4]}"></span><span title="${esc(h.ad)}">${esc(h.ad)}</span><span class="hafta7">${days
            .map((d) => {
              const g = dayStr(d),
                on = !!h.g?.[g];
              return `<button class="gn${on ? ' on' : ''}" data-h="${i}" data-gun="${g}" aria-pressed="${on}" aria-label="${esc(h.ad)}, ${d.toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' })}" title="${d.toLocaleDateString(LOC, { weekday: 'short', day: 'numeric', month: 'short' })}"></button>`;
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
  const h = S.aliskanlik[i];
  showMenu(x, y, [
    [
      L('Rename…'),
      async () => {
        const v = await askForm(L('Habit'), [{ label: L('Name'), v: h.ad, required: 1 }]);
        if (v?.[0]) {
          h.ad = v[0].slice(0, 100);
          drawTasks();
          save();
        }
      },
    ],
    null,
    [
      L('Delete'),
      () => {
        S.aliskanlik.splice(i, 1);
        drawTasks();
        save();
        toast(`"${h.ad}" ${L('deleted')}`, L('Undo'), () => {
          S.aliskanlik.splice(i, 0, h);
          drawTasks();
          save();
        });
      },
      'teh',
    ],
    null,
    cardSubmenu('gorevler'),
  ]);
};
