// time: 30000
// A card's hand-set minimum height (cardMinHeights) below its content: when the middle column overflows, the card below must not overlap it
const { equal, wait, q } = RT;
const layout = {
  'middle': ['odak', 'uygulamalar', 'saat', 'takvim', 'notlar'],
  'right': ['gorevler', 'sistem', 'haber', 'mail', 'pano', 'kur', 'ekran'],
  'left': ['spotify', 'hava'],
};
for (const ky of ['content', undefined])
  for (const m of [300, 400]) {
    Object.assign(R.S.settings, { layout: layout, cardMinHeights: { takvim: m } });
    if (ky) R.S.settings.cardHeight = ky;
    else delete R.S.settings.cardHeight;
    R.applyLayout();
    await wait(300);
    const a = q('[data-card=takvim]').getBoundingClientRect(),
      b = q('[data-card=notlar]').getBoundingClientRect();
    equal(`${ky || 'normal'} min${m}: the card below starts after the calendar`, b.top >= a.bottom, true);
  }
