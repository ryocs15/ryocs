const { equal, truthy, q, wait } = RT;
const set = (id: string, v: string) => {
  (q(id) as HTMLInputElement).value = v;
  q(id)!.dispatchEvent(new Event('input', { bubbles: true }));
};
const shown = () => R.K.dataset.palette,
  list = () => R.S.settings.ownThemes || [];
const open = () => {
  R.openSettings();
  R.settingsTab('gorunum');
};
const noPreviewListed = (n: string) =>
  truthy(
    n + ': the preview is no tile and no option',
    !q('#settings [data-t="ownPreview"], #settings [data-edit="ownPreview"], #settings option[value="ownPreview"]'),
  );
R.S.theme = 'sage';
R.applySettings();
open();
q('[data-edit=""]')!.click();
equal(
  'starts from the accent and the current style',
  [
    (q('#ownColor') as any).value,
    (q('#ownTint') as any).value,
    (q('#ownBrightness') as any).value,
    q('#ownStyle [data-v=""]')!.getAttribute('aria-pressed'),
  ],
  ['#5e9468', '33', '50', 'true'],
);
truthy('no Delete for a new one', (q('#ownDelete') as any).hidden);
equal('the name field has the focus', document.activeElement!.id, 'ownName');
truthy('no hint without an accent of the user', !q('#ownHint').offsetParent);
set('#ownColor', '#2f6fb3');
equal(
  'live preview',
  [shown(), THEMES.ownPreview.r],
  ['ownPreview', R.ownColors({ color: '#2f6fb3', dark: false, tint: 33, brightness: 50 })],
);
noPreviewListed('editing');
q('#ownStyle [data-v="dark"]')!.click();
equal('dark preview', R.K.dataset.theme, 'dark');
// the window gets the focus back: Settings redraws, the editor stays
set('#ownName', '<i>Sea</i>');
dispatchEvent(new Event('focus'));
await wait(100);
equal('editor kept', [(q('#ownName') as any).value, shown()], ['<i>Sea</i>', 'ownPreview']);
noPreviewListed('window focus');
q('#ownCancel')!.click();
equal('Cancel', [shown(), list().length, (q('#themeEditor') as any).hidden], ['sage', 0, true]);
equal('Cancel: focus back on New theme', (document.activeElement as HTMLElement).dataset.edit, '');
// every other way out drops the changes too
for (const [n, out] of Object.entries<() => void>({
  'another category': () => R.settingsTab('profil'),
  'another theme': () => q('[data-t="ice"]')!.click(),
  'automatic switch': () => q('#setAuto [data-v="sun"]')!.click(),
  'a search in Settings': () => set('#settingsSearch', 'glass'),
  'Settings closed': () => R.closeDialog(q('#settings') as any),
  'PIN lock or a tool closes Settings': () => {
    (q('#settings') as any).close();
    (q('#settings') as any).onDone?.('');
  },
})) {
  R.S.theme = 'sage';
  R.applySettings();
  open();
  q('[data-edit=""]')!.click();
  set('#ownColor', '#2f6fb3');
  out();
  await wait(400);
  equal(n + ': ended', [shown() === 'ownPreview', list().length, (q('#themeEditor') as any).hidden], [false, 0, true]);
}
// the automatic switch is turned off, or a day / night theme is picked, while editing
for (const id of ['#setAuto', '#setDay', '#setNight']) {
  R.S.theme = 'sun';
  R.S.settings.dayTheme = R.S.settings.nightTheme = 'sage';
  R.applySettings();
  open();
  q('[data-edit=""]')!.click();
  if (id === '#setAuto') q('#setAuto [data-v=""]')!.click();
  else {
    q(id).value = 'plum';
    q(id).dispatchEvent(new Event('change'));
  }
  const s = R.S.settings;
  equal(
    id + ' while editing',
    [R.S.theme, s.dayTheme, s.nightTheme, R.preview],
    [
      id === '#setAuto' ? 'sage' : 'sun',
      id === '#setDay' ? 'plum' : 'sage',
      id === '#setNight' ? 'plum' : 'sage',
      null,
    ],
  );
}
delete R.S.settings.dayTheme;
delete R.S.settings.nightTheme;
// the hidden editor's rows are no search results
set('#settingsSearch', 'brightness');
equal('search', q('#settingsHead').textContent, 'No results');
// save a new one: used at once
R.S.theme = 'sage';
R.applySettings();
open();
q('[data-edit=""]')!.click();
set('#ownName', '<i>Sea</i>');
q('#ownSave')!.click();
const id = list()[0].id;
equal('saved and used', [R.S.theme, shown(), list()[0].name, R.isOwnId(id)], [id, id, '<i>Sea</i>', true]);
equal('Save: focus on its tile', (document.activeElement as HTMLElement).dataset.edit, id);
truthy(
  'the name is text, not markup',
  !q('#setThemeOwn i i, #setDay i') && q('#setThemeOwn')!.textContent!.includes('<i>Sea</i>'),
);
truthy(
  'in the day and night lists',
  [q('#setDay'), q('#setNight')].every((s) => s!.querySelector(`option[value="${id}"]`)),
);
// change it while another theme is used: the choice stays
R.S.theme = 'ice';
R.applySettings();
q(`[data-edit="${id}"]`)!.click();
set('#ownName', '   ');
set('#ownTint', '80');
q('#ownSave')!.click();
equal(
  'changed, the choice stays',
  [list()[0].name, list()[0].tint, list()[0].id, shown()],
  ['My theme', 80, id, 'ice'],
);
// with the automatic switch on, a new theme is only saved
R.S.theme = 'sun';
R.applySettings();
q('[data-edit=""]')!.click();
q('#ownSave')!.click();
equal('automatic switch stays on', [R.S.theme, list().length], ['sun', 2]);
truthy('a message says where to choose it', q('#toast')!.textContent!.includes('Day / night'));
// limit
R.S.settings.ownThemes = Array.from({ length: 10 }, (_, i) => ({ ...list()[0], id: 'own-' + i }));
R.applySettings();
R.drawThemes();
q('[data-edit=""]')!.click();
truthy(
  '10 is the limit',
  (q('#themeEditor') as any).hidden && q('#toast')!.textContent!.includes('10 themes are saved already'),
);
// the user's own accent wins: said in the editor
R.S.settings.accent = '#e9a25b';
R.applySettings();
q('[data-edit="own-3"]')!.click();
truthy('hint', q('#ownHint').offsetParent);
truthy('Delete for a saved one', !(q('#ownDelete') as any).hidden);
// the draft survives a shortcut and a click on the category that is already open
q('#ownTint').value = '77';
q('#ownTint').dispatchEvent(new Event('input', { bubbles: true }));
dispatchEvent(new KeyboardEvent('keydown', { key: ',', ctrlKey: true }));
equal('Ctrl+, keeps the draft', R.preview?.tint, 77);
q('.settingsNav [data-b="gorunum"]').click();
equal('the same category keeps the draft', [R.preview?.tint, q('#themeEditor').hidden], [77, false]);
// the day / night lists are written again only when they change
const option = q('#setDay').options[0];
R.drawThemes();
truthy('redraw leaves the lists alone', option === q('#setDay').options[0]);
R.endEditing();
R.S.settings.ownThemes = [{ id: 'own-dark', name: 'Navy', color: '#1f3fa0', dark: false, tint: 33, brightness: 50 }];
R.applySettings();
R.drawThemes();
equal('lists follow the themes', q('#setDay').options[q('#setDay').options.length - 1].textContent, 'Navy');
// glass: the primary button is white glass in light themes, so its text is the theme's, not the one made for the accent
delete R.S.settings.accent;
R.S.settings.glass = true;
const colorOf = (v: string) => {
  const p = document.createElement('i');
  p.style.color = `var(${v})`;
  document.body.append(p);
  const c = getComputedStyle(p).color;
  p.remove();
  return c;
};
for (const [t, v] of [
  ['own-dark', '--tx'],
  ['contrast', '--tx'],
  ['midnight', '--accentText'],
]) {
  R.S.theme = t;
  R.applySettings();
  q('#themeEditor').hidden = false;
  await wait(500);
  equal(`glass, ${t}: the Save button's text`, getComputedStyle(q('#ownSave')).color, colorOf(v));
  q('#themeEditor').hidden = true;
}
