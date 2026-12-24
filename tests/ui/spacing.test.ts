// lang: en
// window: 1456,1000
// The spacing factor reaches the cards and the gaps between them, and the layout code follows it
const { equal, truthy, q, wait } = RT;
const css = (s: string, k: string) => getComputedStyle(q(s)!).getPropertyValue(k);
R.S.settings.animations = false;
R.applySettings();
for (const [space, padding, gap] of [
  ['1', '18px', 14],
  ['1.25', '22.5px', 17.5],
  ['0.75', '13.5px', 10.5],
] as const) {
  R.K.style.setProperty('--space', space);
  await wait(50);
  equal('card padding at ' + space, css('[data-card=haber]', 'padding-left'), padding);
  equal('gap between columns at ' + space, css('main', 'column-gap'), gap + 'px');
  equal('the layout code reads the gap at ' + space, R.gapNow(), gap);
}
// a dialog keeps its size: only the dashboard gets tighter or airier
R.K.style.removeProperty('--space');
const before = R.$('#menu').className && css('.menu', 'padding');
R.K.style.setProperty('--space', '1.25');
equal('menus keep their padding', css('.menu', 'padding'), before);
truthy('the menu has padding', before !== '0px');
