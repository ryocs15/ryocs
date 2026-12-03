// lang: tr
// Developer options: off by default hides the tools and their Ctrl+F commands; the switch shows both and is saved
const { equal, truthy, q } = RT;
const labels = () => R.commands().map((k: any) => k[0]);
R.drawSettings();
truthy('off by default: tools hidden', q('#setDeveloperArea').hidden);
truthy('off by default: no diagnostic commands', !labels().includes('Kare hızını ölç'));
q('#setDeveloper').click();
equal('switch saved', R.S.settings.developer, true);
truthy('on: tools shown', !q('#setDeveloperArea').hidden);
truthy('on: commands in Ctrl+F', labels().includes('Kare hızını ölç') && labels().includes('Yerleşimi denetle'));
q('#setDeveloper').click();
truthy('off again: hidden', q('#setDeveloperArea').hidden && !labels().includes('Yerleşimi denetle'));
