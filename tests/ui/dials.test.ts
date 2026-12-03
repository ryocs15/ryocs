// Win7-style dials: each draws its own body, hands take the dial's colours, old values still work
const { equal, truthy, q } = RT;
const W7 = ['chrome', 'night', 'wood', 'flower', 'station', 'glass', 'silver'];
for (const k of W7) {
  R.S.settings.clockStyle = k;
  R.drawDial();
  R.tick();
  const d = q('.dial'),
    y = q('#dialFace');
  truthy(k + ': body drawn', y.querySelectorAll('circle,path,ellipse').length >= 2);
  equal(k + ': model + w7 class', [d.dataset.m, d.classList.contains('w7')], [k, true]);
  truthy(k + ': no theme shadow', getComputedStyle(d).boxShadow === 'none');
  truthy(k + ': hand colour from the dial', getComputedStyle(q('#hh')).stroke !== getComputedStyle(q('#sh')).stroke);
  const ids = [...document.querySelectorAll('[id^=saatG-]')].map((e) => e.id);
  equal(k + ': unique gradient ids', ids.length, new Set(ids).size);
}
R.S.settings.clockStyle = 'glass';
R.S.settings.secondHand = false;
R.drawDial();
truthy('second hand hides on a W7 dial', getComputedStyle(q('#sh')).display === 'none');
R.S.settings.secondHand = true;
R.S.settings.clockStyle = 'olmayan';
R.drawDial();
equal(
  'unknown value falls back to plain',
  [q('.dial').dataset.m, q('.dial').classList.contains('w7')],
  ['plain', false],
);
R.K.dataset.theme = 'dark';
R.S.settings.clockStyle = 'chrome';
R.drawDial();
const a = getComputedStyle(q('#hh')).stroke;
delete R.K.dataset.theme;
R.drawDial();
equal('theme does not change a W7 dial', getComputedStyle(q('#hh')).stroke, a);
equal(
  'in the settings list',
  W7.every((k) => k in R.CLOCK_MODELS),
  true,
);
