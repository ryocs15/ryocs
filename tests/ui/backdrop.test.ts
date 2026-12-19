// lang: en
// What the moving background costs: no blur where it is not seen, a limited frame rate, still on battery
const { equal, truthy, q, wait } = RT;
const blur = (s: string) => getComputedStyle(q(s)!).backdropFilter;
R.S.settings.glass = true;
for (const b of ['light', 'aurora']) {
  R.S.settings.background = b;
  R.applySettings();
  equal(b + ': soft already, no blur', ['.frame', '.card', 'nav'].map(blur), ['none', 'none', 'none']);
  // the card that follows the pointer is drawn over text: it must blur it
  q('.card')!.classList.add('dragged');
  truthy(b + ': a dragged card blurs', blur('.card').includes('blur'));
  q('.card')!.classList.remove('dragged');
  R.openSettings();
  truthy(b + ': a dialog still blurs', blur('#settings').includes('blur'));
  document.querySelectorAll('dialog[open]').forEach((d: any) => d.close());
}
R.S.settings.background = 'stars';
R.applySettings();
for (const s of ['.frame', '.card', 'nav']) truthy('stars: ' + s + ' still blurs', blur(s).includes('blur'));
// headless Edge asks for reduced motion: animations are turned on here
R.S.settings.animations = true;
R.S.settings.background = 'light';
R.applySettings();
await wait(100);
const easings = () =>
  [...document.querySelectorAll('#backdrop i')]
    .flatMap((e) => e.getAnimations())
    .map((a) => a.effect!.getTiming().easing);
R.limitFrames(144);
equal('fast screen: 60 steps per second over 22 s and 16 s', easings(), ['steps(1320)', 'steps(960)']);
R.limitFrames(60);
equal('60 Hz screen: unchanged', easings(), ['linear', 'linear']);
R.limitFrames(144);
R.S.settings.background = 'fireflies';
R.applySettings();
await wait(100);
R.limitFrames(144);
truthy(
  'another pattern, two animations each: all limited',
  easings().length === 12 && easings().every((e) => e.startsWith('steps(')),
);
// headless virtual time never runs requestAnimationFrame: a timer stands in, handing out timestamps of its own clock
// that advance by a fixed gap (a screen of that rate), so a slow machine cannot change what is measured
const realRaf = window.requestAnimationFrame;
let gap = 7; // a fast screen
let clock = 0;
window.requestAnimationFrame = (cb) => setTimeout(() => cb((clock += gap)), 0) as unknown as number;
const hz = await R.frameRate();
truthy('the screen rate is measured: fast, got ' + hz, hz > 90);
gap = 16.7;
truthy('the screen rate is measured: 60 Hz', Math.abs((await R.frameRate()) - 60) < 6);
// the wiring: from the opposite state, focus and a new pattern end in the easing the measured rate calls for
const steps = () => easings().length > 0 && easings().every((e) => e.startsWith('steps('));
const linear = () => easings().length > 0 && easings().every((e) => e === 'linear');
gap = 7;
R.limitFrames(60);
window.dispatchEvent(new Event('focus'));
await wait(1500);
truthy('focus on a fast screen limits', steps());
gap = 16.7;
R.limitFrames(144);
window.dispatchEvent(new Event('focus'));
await wait(1500);
truthy('focus on a 60 Hz screen leaves it linear', linear());
gap = 7;
R.limitFrames(60);
R.S.settings.background = 'bubbles';
R.applySettings();
// headless virtual time draws no frames, so the browser sends no animationstart: send it
q('#backdrop')!.dispatchEvent(new Event('animationstart'));
await wait(1500);
truthy('a new pattern (animationstart) limits on a fast screen', steps());
window.requestAnimationFrame = realRaf;
// still on battery: only the pattern stops, whatever the PC is plugged into
R.batteryChanged(true);
R.K.classList.remove('asleep');
const state = () => getComputedStyle(q('#backdrop i')!).animationPlayState.split(',')[0];
equal('plugged in: it moves', [R.K.classList.contains('onBattery'), state()], [false, 'running']);
R.batteryChanged(false);
equal('on battery: still', state(), 'paused');
// the demo page has no Spotify card playing: a bar of its own stands in
const wave = document.body.appendChild(document.createElement('i'));
wave.className = 'wave';
wave.innerHTML = '<i></i>';
equal(
  'on battery: the Spotify bars keep going',
  getComputedStyle(wave.firstElementChild!).animationPlayState.split(',')[0],
  'running',
);
wave.remove();
R.batteryChanged(true);
equal('plugged in: moves again', state(), 'running');
