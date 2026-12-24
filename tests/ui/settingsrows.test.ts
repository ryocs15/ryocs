// lang: tr,pl,es
// Settings rows: a label is never squeezed into a narrow column by the control next to it (it broke "Diğer şehirler" letter by letter);
// checked as is and with the window forced to 400 px (a small or scaled screen)
const { truthy, wait } = RT;
const squeezed: any = [],
  inspect = (place: any) => {
    for (const r of document.querySelectorAll('dialog[open] .setRow')) {
      const e = r.firstElementChild;
      if (!e || r.children.length < 2 || !r.offsetParent) continue;
      const l = e.getBoundingClientRect(),
        k = r.lastElementChild.getBoundingClientRect();
      const c = e.cloneNode(true);
      c.style.cssText = 'position:absolute;white-space:nowrap;width:auto';
      r.append(c);
      const full = c.getBoundingClientRect().width;
      c.remove();
      if (l.width + 1 < Math.min(120, full))
        squeezed.push(`${place}: ${e.textContent.trim().slice(0, 40)} (${Math.round(l.width)}px)`);
      else if (k.top < l.bottom - 1 && k.left < l.right - 1)
        squeezed.push(`${place}: ${e.textContent.trim().slice(0, 40)} overlaps its control`);
      if (k.right > r.getBoundingClientRect().right + 1)
        squeezed.push(`${place}: ${e.textContent.trim().slice(0, 40)} control sticks out`);
    }
  };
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
  for (const width of ['', 400]) {
    for (const k of Object.keys(R.CARD_OPTIONS)) {
      R.cardSettings(k);
      const d = document.querySelector('dialog[open]');
      if (width) d.style.width = width + 'px';
      await wait(30);
      inspect(style + ' ' + k + width);
      d.close();
    }
    R.openSettings();
    const d = R.$('#settings');
    if (width) d.style.width = (width as number) + 200 + 'px'; // settings has its 200 px category list beside the rows
    await wait(50);
    for (const b of document.querySelectorAll('#settings .settingsNav [role=tab]')) {
      b.click();
      await wait(30);
      inspect(style + ' ayar/' + b.dataset.b + width);
    }
    d.close();
    d.style.width = '';
  }
}
truthy('no squeezed labels' + (squeezed.length ? ': ' + squeezed.join(' | ') : ''), !squeezed.length);
