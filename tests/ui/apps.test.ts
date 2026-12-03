// lang: tr
// Apps card: drag to reorder, Alt+1…9, open as administrator, remove offered when an app cannot be opened
const { equal, truthy, q, wait } = RT;
const requests: any = [];
let reply = { status: 'ok' };
const f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/apps/open') {
    requests.push(JSON.parse(a.body));
    return { json: async () => reply };
  }
  return f0(p, a);
};
for (const x of document.querySelectorAll('dialog[open]')) x.close();
R.S.apps = [
  { name: 'Bir', path: 'C:\\a\\bir.exe' },
  { name: 'İki', path: 'C:\\a\\iki.lnk' },
  { name: 'Üç', path: 'C:\\a\\uc.exe' },
];
R.drawApps();
const names = () => R.S.apps.map((u: any) => u.name);
// drag "Üç" onto "Bir": it goes first
const dt = new DataTransfer(),
  b = (i: any) => q(`#apps [data-u="${i}"]`);
b(2).dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer: dt }));
b(0).dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt }));
b(0).dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
equal('dragged to the front', names(), ['Üç', 'Bir', 'İki']);
truthy('titles show the shortcut', b(0).title.includes('(Alt+1)'));
// Alt+2 opens the second; typing in a field does not
dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit2', key: '2', altKey: true, bubbles: true }));
await wait(30);
equal('Alt+2', requests.at(-1), { path: 'C:\\a\\bir.exe', admin: false });
requests.length = 0;
q('#search').focus();
q('#search').dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit1', key: '1', altKey: true, bubbles: true }));
await wait(30);
equal('in a text field: nothing', requests.length, 0);
q('#search').blur();
// administrator: only for .exe
R.appMenu(10, 10, 0);
await wait(20);
const items = () => [...q('#menu').querySelectorAll('button')].map((x) => x.textContent);
truthy('exe: open as administrator offered', items().includes('Yönetici olarak aç'));
[...q('#menu').querySelectorAll('button')].find((x) => x.textContent === 'Yönetici olarak aç').click();
await wait(30);
equal('sent as administrator', requests.at(-1), { path: 'C:\\a\\uc.exe', admin: true });
R.appMenu(10, 10, 2);
await wait(20);
truthy('shortcut: not offered', !items().includes('Yönetici olarak aç'));
q('#menu').hidePopover();
// cannot be opened: the message offers to remove it
reply = { status: 'Dosya bulunamadı' };
await R.openApp(1);
truthy(
  'message with remove',
  q('#toast').textContent.startsWith('Bir açılamadı') && q('#toast button')?.textContent === 'Kaldır',
);
q('#toast button').click();
equal('removed', names(), ['Üç', 'İki']);
// the picker lists the desktop shortcuts and saves a picked one with its icon
{
  const f1 = window.fetch,
    icon = 'data:image/png;base64,AA';
  let asked: any = null;
  (window as any).fetch = async (p: any, a: any) => {
    if (p !== '/api/apps/icons') return f1(p, a);
    asked = JSON.parse(a.body).paths;
    return { json: async () => ({ status: 'ok', data: { 'C:/t.url': icon } }) };
  };
  R.S.apps = [];
  R.addApps();
  await wait(80);
  const l = [...q('#appPick').querySelectorAll('[data-k]')];
  equal(
    'picker: names and icons',
    [l.map((x) => x.textContent), asked, l[1].querySelector('img')?.getAttribute('src')],
    [['GIMP 3.2.4', 'Tetris® Effect Connected'], ['C:/g.lnk', 'C:/t.url'], icon],
  );
  l[1].click();
  q('#appOk').click();
  await wait(80);
  equal('picked: saved', R.S.apps, [{ name: 'Tetris® Effect Connected', path: 'C:/t.url', icon: icon }]);
  (window as any).fetch = f1;
}
