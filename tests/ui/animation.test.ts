// lang: tr
// Animation pass: new rows on a refresh slide in (only the new ones, not on the first drawing), switching tabs fades the content in,
// deleted rows shrink away, menus and the toast close with a transition; with animations off nothing of that runs
const { equal, truthy, q, wait } = RT;
for (const x of document.querySelectorAll('dialog[open]')) x.close();
R.K.dataset.anim = '';
// news: first drawing still, then only the new story
R.setCardOpen('haber', true);
const k = R.newsCategory();
R.lastRows.delete('haber:' + k);
R.newsByCategory[k] = [
  { b: 'Bir', l: 'https://x/1', k: 'A', t: '' },
  { b: 'İki', l: 'https://x/2', k: 'A', t: '' },
];
R.drawNews();
equal('first drawing: no row animates', q('#newsList').querySelectorAll('.rowIn').length, 0);
R.newsByCategory[k] = [{ b: 'Yeni', l: 'https://x/3', k: 'A', t: '' }, ...R.newsByCategory[k]];
R.drawNews();
equal(
  'only the new row animates',
  [...q('#newsList').querySelectorAll('.rowIn')].map((b) => b.querySelector('b').textContent),
  ['Yeni'],
);
// switching the task tab fades the list in
R.set({ taskTab: 'task' });
R.drawTasks();
q('#taskTabs [data-v="habit"]').click();
truthy('tab switch: content fades in', q('#todos').classList.contains('fading'));
q('#taskTabs [data-v="task"]').click();
// hiding a source: its rows shrink away first, then the list is redrawn without them
R.S.settings.hiddenSources = [];
R.drawNews();
R.hideSource('A');
truthy('rows leave with an animation', q('#newsList').querySelectorAll('.feedItem.leaving').length === 3);
await wait(400);
equal(
  'then hidden',
  [
    R.setting('hiddenSources'),
    [...q('#newsList').querySelectorAll('.feedItem')].filter((b) => b.title.endsWith('— A')).length,
  ],
  [['A'], 0],
);
R.S.settings.hiddenSources = [];
// menus and the toast close with a transition the browser understands
truthy(
  'menu closes with a transition',
  getComputedStyle(q('#menu')).transitionProperty.includes('opacity') &&
    /allow-discrete/.test(getComputedStyle(q('#menu')).transitionBehavior),
);
truthy('toast closes with a transition', getComputedStyle(q('#toast')).transitionProperty.includes('opacity'));
// animations off: nothing is added
R.K.dataset.anim = 'off';
R.newsByCategory[k] = [{ b: 'Başka', l: 'https://x/4', k: 'B', t: '' }, ...R.newsByCategory[k]];
R.drawNews();
equal('off: no slide-in', q('#newsList').querySelectorAll('.rowIn').length, 0);
q('#todos').classList.remove('fading');
R.playTransition('#todos');
truthy('off: no fade', !q('#todos').classList.contains('fading'));
R.K.dataset.anim = '';
