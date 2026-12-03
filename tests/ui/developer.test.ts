// dil: tr
// Developer options: off by default hides the tools and their Ctrl+F commands; the switch shows both and is saved
const { esit, dogru, q } = RT;
const ara = () => R.commands().map((k: any) => k[0]);
R.drawSettings();
dogru('off by default: tools hidden', q('#setDeveloperArea').hidden);
dogru('off by default: no diagnostic commands', !ara().includes('Kare hızını ölç'));
q('#setDeveloper').click();
esit('switch saved', R.S.settings.developer, true);
dogru('on: tools shown', !q('#setDeveloperArea').hidden);
dogru('on: commands in Ctrl+F', ara().includes('Kare hızını ölç') && ara().includes('Yerleşimi denetle'));
q('#setDeveloper').click();
dogru('off again: hidden', q('#setDeveloperArea').hidden && !ara().includes('Yerleşimi denetle'));
