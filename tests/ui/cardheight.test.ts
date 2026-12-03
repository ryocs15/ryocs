// dil: tr
// Card height "fit content": no card grows into free space, middle rows are auto, list cards stop at half the window,
// a size set by hand still counts, the default (old saves) fills the space
const { equal, truthy, q, wait } = RT;
for (const x of document.querySelectorAll('dialog[open]')) x.close();
delete R.S.settings.cardHeight;
delete R.S.settings.cardMinHeights;
R.sizeCards();
truthy(
  'default: something fills the space',
  [...document.querySelectorAll('main [data-card]')].some((e) => e.classList.contains('grow')),
);
R.openSettings();
await wait(80);
q('#setCardHeight [data-v="content"]').click();
await wait(80);
equal('saved', R.S.settings.cardHeight, 'content');
truthy('switch shows it', q('#setCardHeight [data-v="content"]').getAttribute('aria-pressed') === 'true');
for (const x of document.querySelectorAll('dialog[open]')) x.close();
equal(
  'no open card grows',
  [...document.querySelectorAll('main [data-card]')]
    .filter((e) => !e.hidden && (e.classList.contains('grow') || e.style.flexGrow))
    .map((e) => e.dataset.card),
  [],
);
truthy(
  'middle rows fit their content',
  q('.middle')
    .style.gridTemplateRows.split(' ')
    .every((r: any) => r === 'max-content'),
);
// a long news list stops at half the window
R.setCardOpen('haber', true);
R.newsByCategory[R.newsCategory()] = [...Array(30)].map((_, i) => ({
  b: 'Haber ' + i,
  l: 'https://x/' + i,
  k: 'A',
  t: '',
}));
R.drawNews();
await wait(80);
const h = q('[data-card=haber]').getBoundingClientRect().height;
truthy('list card capped at 50vh', h <= innerHeight / 2 + 1 && h > 100);
// a size set by hand stays
R.S.settings.cardMinHeights = { odak: 420 };
R.sizeCards();
await wait(30);
truthy('minimum height kept', q('[data-card=odak]').getBoundingClientRect().height >= 419);
// back to filling
delete R.S.settings.cardMinHeights;
R.openSettings();
await wait(80);
q('#setCardHeight [data-v=""]').click();
await wait(80);
for (const x of document.querySelectorAll('dialog[open]')) x.close();
equal('default again', [R.S.settings.cardHeight, R.K.dataset.cardHeight], [undefined, '']);
truthy(
  'fills again',
  [...document.querySelectorAll('main [data-card]')].some((e) => e.classList.contains('grow')),
);
