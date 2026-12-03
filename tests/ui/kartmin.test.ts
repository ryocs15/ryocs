// sure: 30000
// A card's hand-set minimum height (cardMinHeights) below its content: when the middle column overflows, the card below must not overlap it
const { esit, bek, q } = RT;
const yerl = {
  'middle': ['odak', 'uygulamalar', 'saat', 'takvim', 'notlar'],
  'right': ['gorevler', 'sistem', 'haber', 'mail', 'pano', 'kur', 'ekran'],
  'left': ['spotify', 'hava'],
};
for (const ky of ['content', undefined])
  for (const m of [300, 400]) {
    Object.assign(R.S.settings, { layout: yerl, cardMinHeights: { takvim: m } });
    if (ky) R.S.settings.cardHeight = ky;
    else delete R.S.settings.cardHeight;
    R.applyLayout();
    await bek(300);
    const a = q('[data-kart=takvim]').getBoundingClientRect(),
      b = q('[data-kart=notlar]').getBoundingClientRect();
    esit(`${ky || 'normal'} min${m}: the card below starts after the calendar`, b.top >= a.bottom, true);
  }
