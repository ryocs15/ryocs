import type { Habit } from './types';
import { $, C, esc, gunStr, tost } from './core';
import { menu } from './menu';
import { sor } from './dialog';
import { kartAltMenu } from './clock';
import { S, ara, eslesir, kaydet } from './state';
import { ciz, sayac } from './tasks';
// Habits: ticks of the last 7 days and streak length
export function seri(h: Habit) {
  const d = new Date();
  let n = 0;
  if (!h.g?.[gunStr(d)]) d.setDate(d.getDate() - 1); // if today is not ticked yet, the streak is not counted as broken
  while (h.g?.[gunStr(d)]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
export function aliskanlikCiz() {
  const gunler = [...Array(7)].map((_, k) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + k);
    return d;
  });
  const html = S.aliskanlik
    .map((h, i) =>
      !eslesir(h.ad)
        ? ''
        : `<div class="row" data-h="${i}"><span class="dot" style="--c:${C[i % 4]}"></span><span title="${esc(h.ad)}">${esc(h.ad)}</span><span class="hafta7">${gunler
            .map((d) => {
              const g = gunStr(d),
                on = !!h.g?.[g];
              return `<button class="gn${on ? ' on' : ''}" data-h="${i}" data-gun="${g}" aria-pressed="${on}" aria-label="${esc(h.ad)}, ${d.toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' })}" title="${d.toLocaleDateString(LOC, { weekday: 'short', day: 'numeric', month: 'short' })}"></button>`;
            })
            .join(
              '',
            )}</span><small title="${L('Üst üste gün', 'Days in a row')}">${seri(h)}${Ln(' gün</small></div>', ' days</small></div>', seri(h), ' day</small></div>')}`,
    )
    .join('');
  $('#todos').innerHTML =
    html ||
    `<p class="m">${ara() ? L('Eşleşen alışkanlık yok.', 'No matching habits.') : L('Su içmek, yürüyüş, kitap… Her gün işaretlemek istediğin şeyleri aşağıdan ekle.', 'Drinking water, a walk, reading… Add the things you want to tick off every day below.')}</p>`;
  sayac();
}
export const aliskanlikMenu = (x: number, y: number, i: number) => {
  const h = S.aliskanlik[i];
  menu(x, y, [
    [
      L('Yeniden adlandır…', 'Rename…'),
      async () => {
        const v = await sor(L('Alışkanlık', 'Habit'), [{ ad: L('Ad', 'Name'), v: h.ad, zorunlu: 1 }]);
        if (v?.[0]) {
          h.ad = v[0].slice(0, 100);
          ciz();
          kaydet();
        }
      },
    ],
    null,
    [
      L('Sil', 'Delete'),
      () => {
        S.aliskanlik.splice(i, 1);
        ciz();
        kaydet();
        tost(`"${h.ad}" ${L('silindi', 'deleted')}`, L('Geri al', 'Undo'), () => {
          S.aliskanlik.splice(i, 0, h);
          ciz();
          kaydet();
        });
      },
      'teh',
    ],
    null,
    kartAltMenu('gorevler'),
  ]);
};
