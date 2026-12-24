// lang: tr,pl,es
// Translated texts fit: a label from the dictionary is not cut (nowrap/ellipsis/hidden) and does not stick out of its card or window.
// On the dashboard only texts that are dictionary values are checked, so user data cut on purpose (event, app, song names) is left out.
// Checked as is and with settings windows forced narrow (a small or scaled screen), like ayarsatir.
const { truthy, wait } = RT;
const words = new Set(
  Object.values<string>(DICT)
    .map((v) => v.trim())
    .filter((v) => v.length > 2),
);
const found = new Set();
const inspect = (where: any, root: any) => {
  for (const e of root.querySelectorAll('button,label,span,small,b,h1,h2,h3,h4,th,td,a,p,div')) {
    if (!e.offsetParent || e.children.length > 2) continue;
    const t = (e.innerText || '').trim();
    if (!t || (!words.has(t) && !e.closest('dialog'))) continue; // settings windows hold no user data: all their text counts (news categories are not in the dictionary)
    const cs = getComputedStyle(e),
      cuts = cs.overflow !== 'visible' || cs.textOverflow === 'ellipsis' || cs.whiteSpace === 'nowrap';
    if (cuts && e.scrollWidth > e.clientWidth + 2)
      found.add(`${where}: "${t}" cut (${e.scrollWidth}>${e.clientWidth})`);
    const parentBox = e.parentElement.getBoundingClientRect(),
      box = e.getBoundingClientRect();
    if (box.right > parentBox.right + 2) found.add(`${where}: "${t}" sticks out of its box`); // "Umiarkowana" ran out of its weather tile
    const c = e.closest('dialog[open],.kart,[data-card]');
    if (!c) continue;
    const r = e.getBoundingClientRect(),
      cardBox = c.getBoundingClientRect();
    if (r.right > cardBox.right + 2 || r.left < cardBox.left - 2)
      found.add(`${where}: "${t}" sticks out of its ${c.tagName === 'DIALOG' ? 'window' : 'card'}`);
  }
  // a placeholder is cut silently too ("Szukaj w ustawieniac"): measured by putting it in as the value for a moment
  for (const e of root.querySelectorAll('input[placeholder]')) {
    if (!e.offsetParent || e.value || !words.has(e.placeholder.trim())) continue;
    e.value = e.placeholder;
    const w = e.scrollWidth > e.clientWidth + 2;
    e.value = '';
    if (w) found.add(`${where}: placeholder "${e.placeholder}" cut`);
  }
};
await wait(800);
// air quality words in a weather tile as narrow as the card makes them (3 tiles per row on a small card); the demo weather has no air quality
{
  const g = document.createElement('div');
  g.className = 'wxDetails';
  g.style.width = '260px';
  document.querySelector('[data-card=hava]').append(g);
  for (const v of [10, 30, 50, 70, 90, 120]) {
    g.innerHTML = R.airQuality({ european_aqi: v, pm2_5: 5 });
    inspect('air quality ' + v, g);
  }
  g.remove();
}
// today's look, then the styles with other letters or thicker edges, at the largest text and spacing
for (const [style, textSize, spacing] of [
  ['', '', ''],
  ['terminal', '', ''],
  ['paper', 'large', 'airy'],
  ['terminal', 'large', 'airy'],
  ['comic', 'large', 'airy'],
]) {
  Object.assign(R.S.settings, { style, textSize, spacing });
  R.applySettings();
  await wait(100);
  const at = style && [style, textSize, ''].join(' ');
  inspect(at + 'dashboard', document.querySelector('main'));
  for (const width of ['', 420]) {
    for (const k of Object.keys(R.CARD_OPTIONS)) {
      R.cardSettings(k);
      const d = document.querySelector('dialog[open]');
      if (width) d.style.width = width + 'px';
      await wait(30);
      inspect(at + k + (width && ' ' + width), d);
      d.close();
    }
    R.openSettings();
    const d = R.$('#settings');
    if (width) d.style.width = (width as number) + 200 + 'px';
    await wait(50);
    for (const b of document.querySelectorAll('#settings .settingsNav [role=tab]')) {
      b.click();
      await wait(30);
      inspect(at + 'settings/' + b.dataset.b + (width && ' ' + width), d);
    }
    d.close();
    d.style.width = '';
  }
}
for (const k of ['style', 'textSize', 'spacing']) delete R.S.settings[k];
R.applySettings();
// right-click clock menu and its open Model submenu: no cut text, menu and submenu inside the window (also at the right edge, where the submenu flips left)
for (const [where, x] of [
  ['clock menu', 300],
  ['clock menu at right edge', innerWidth],
]) {
  R.clockMenu(x, 60);
  const m = R.$('#menu');
  m.querySelector('[aria-haspopup]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  await wait(30);
  const a = m.querySelector('.submenu');
  if (!a) {
    found.add(where + ': submenu did not open');
    m.hidePopover();
    continue;
  }
  for (const [part, k] of [
    ['menu', m],
    ['submenu', a],
  ]) {
    const r = k.getBoundingClientRect();
    if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight)
      found.add(`${where}: ${part} outside the window`);
    for (const e of k.querySelectorAll(':scope>button,:scope>.menuTitle'))
      if (e.scrollWidth > e.clientWidth + 1) found.add(`${where}: "${e.innerText.trim()}" cut`);
  }
  if (x === innerWidth && a.getBoundingClientRect().left >= R.$('#menu button').getBoundingClientRect().right)
    found.add(where + ': submenu did not flip left');
  m.hidePopover();
}
// Spanish month titles: only the first letter is raised (text-transform:capitalize gave "Noviembre De 2026")
RT.equal('calendar title not capitalized word by word', getComputedStyle(R.$('.head h1')).textTransform, 'none');
truthy('translated texts fit' + (found.size ? ': ' + [...found].join(' | ') : ''), !found.size);
