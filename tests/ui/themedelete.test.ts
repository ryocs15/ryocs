const { equal, truthy, q } = RT;
const own = (i: string, dark = false) => ({
  id: 'own-' + i,
  name: i,
  color: '#c27b88',
  dark,
  tint: 33,
  brightness: 50,
});
const state = () => [
  R.S.theme,
  R.S.settings.dayTheme,
  R.S.settings.nightTheme,
  R.S.settings.ownThemes.map((o: any) => o.id).join(),
];
const undo = () => q('#toast button')!.click();
R.S.settings.ownThemes = [own('a'), own('b', true), own('c')];
R.S.settings.dayTheme = 'own-a';
R.S.settings.nightTheme = 'own-b';
R.S.theme = 'own-b';
R.applySettings();
const before = state();
R.deleteTheme('own-b');
equal('a dark one in use: Dark, night back to default', state(), ['dark', 'own-a', undefined, 'own-a,own-c']);
undo();
equal('Undo: same place, all choices', state(), before);
equal('Undo shows it again', R.K.dataset.palette, 'own-b');
R.S.theme = 'own-c';
R.deleteTheme('own-c');
equal('a light one in use: Light', R.S.theme, '');
R.S.theme = 'sun';
R.deleteTheme('own-a');
equal('automatic switch stays on, day back to default', state(), ['sun', undefined, 'own-b', 'own-b']);
// deleted at 10, a new one saved, then Undo: 11 would lose one at the next load
R.S.settings.ownThemes = Array.from({ length: 10 }, (_, i) => own('' + i));
R.deleteTheme('own-3');
const again = q('#toast button') as HTMLElement;
R.S.settings.ownThemes.push(own('new'));
again.click();
equal(
  'Undo refuses',
  [R.S.settings.ownThemes.length, R.S.settings.ownThemes.some((o: any) => o.id === 'own-3')],
  [10, false],
);
truthy('and says why', q('#toast')!.textContent!.includes('10 themes are saved already'));
// the button in the open editor
R.openSettings();
R.settingsTab('gorunum');
q('[data-edit="own-5"]')!.click();
(q('#ownDelete') as HTMLElement).click();
truthy(
  'Delete: gone, editor closed, no preview, tile gone',
  !R.S.settings.ownThemes.some((o: any) => o.id === 'own-5') &&
    q('#themeEditor')!.hidden &&
    !THEMES.ownPreview &&
    !q('#settings [data-t="own-5"]'),
);
equal('the focus is on New theme', (document.activeElement as HTMLElement).dataset.edit, '');
undo();
truthy('Undo with Settings open redraws the tile', !!q('#settings [data-t="own-5"]'));
// 10 saved, one deleted, New theme opened, then Undo: Save would make it 11
R.S.settings.ownThemes = Array.from({ length: 10 }, (_, i) => own('' + i));
R.applySettings();
R.drawThemes();
q('[data-edit="own-5"]')!.click();
q('#ownDelete')!.click();
q('[data-edit=""]')!.click();
q('#ownName').value = 'Draft';
q('#ownName').dispatchEvent(new Event('input', { bubbles: true }));
undo();
q('#ownSave')!.click();
equal(
  'Save at the limit: refused, the draft stays in the editor',
  [R.S.settings.ownThemes.length, R.preview?.name, q('#themeEditor').hidden, q('#ownName').value],
  [10, 'Draft', false, 'Draft'],
);
truthy('with the reason', q('#toast')!.textContent!.includes('10 themes are saved already'));
