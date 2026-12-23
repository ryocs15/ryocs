// My day: every text is readable in every theme (4.5 : 1 on the card's own colour)
const { equal, q } = RT;
const D = '2026-12-23';
const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
// the colour as drawn: names, color-mix() and see-through colours become plain numbers on the card's colour
const rgb = (color: string, under: string) => {
  for (const x of [under, color]) {
    c.fillStyle = x;
    c.fillRect(0, 0, 1, 1);
  }
  const v = [...c.getImageData(0, 0, 1, 1).data].slice(0, 3);
  return '#' + v.map((x) => x.toString(16).padStart(2, '0')).join('');
};
R.set({
  planNow: () => new Date(D + 'T10:40'),
  upcoming: [
    { id: 'a', summary: 'All day', _t: 'p', start: { date: D }, end: { date: '2026-12-24' } },
    { id: 'e', summary: 'E', _t: 'p', start: { dateTime: D + 'T09:00' }, end: { dateTime: D + 'T10:00' } },
  ],
});
R.S.todos = [
  { text: 'open', done: false, plan: { start: D + 'T12:00', minutes: 30 } },
  { text: 'done', done: true, plan: { start: D + 'T13:00', minutes: 30 } },
  { text: 'left', done: false, plan: { start: D + 'T08:00', minutes: 30 } },
];
R.S.settings.animations = false;
R.S.settings.glass = false;
R.setCardOpen('plan', true);
R.drawTasks();
const weak = new Set<string>();
const texts = [
  '#planSum',
  '#plan .planTime',
  '#plan .planTask:not(.done) b',
  '#plan .planTask.done b',
  '#plan .planWhat small',
  '#plan .planEvent b',
  '#plan .planGap .planWhat',
  '#plan .planNow',
  '#plan .planAllDay button',
  '#plan .planLeft h3',
  '#plan .planMove button',
];
for (const theme of Object.keys(THEMES)) {
  R.S.theme = theme;
  R.applySettings();
  const bg = getComputedStyle(R.K).getPropertyValue('--bg').trim();
  for (const s of texts) {
    const n = R.contrastOf(rgb(getComputedStyle(q(s)).color, bg), rgb(bg, '#fff'));
    if (!(n >= 4.5)) weak.add(`${theme || 'light'} ${s} ${n.toFixed(2)}`);
  }
}
equal('readable in every theme', [...weak], []);
