// dil: tr
// Apps card: drag to reorder, Alt+1…9, open as administrator, remove offered when an app cannot be opened
const { esit, dogru, q, bek } = RT;
const istek: any = [];
let cevap = { status: 'ok' };
const f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/apps/open') {
    istek.push(JSON.parse(a.body));
    return { json: async () => cevap };
  }
  return f0(p, a);
};
for (const x of document.querySelectorAll('dialog[open]')) x.close();
R.S.uygulamalar = [
  { ad: 'Bir', yol: 'C:\\a\\bir.exe' },
  { ad: 'İki', yol: 'C:\\a\\iki.lnk' },
  { ad: 'Üç', yol: 'C:\\a\\uc.exe' },
];
R.drawApps();
const adlar = () => R.S.uygulamalar.map((u: any) => u.ad);
// drag "Üç" onto "Bir": it goes first
const dt = new DataTransfer(),
  b = (i: any) => q(`#uyglar [data-u="${i}"]`);
b(2).dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer: dt }));
b(0).dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt }));
b(0).dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
esit('dragged to the front', adlar(), ['Üç', 'Bir', 'İki']);
dogru('titles show the shortcut', b(0).title.includes('(Alt+1)'));
// Alt+2 opens the second; typing in a field does not
dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit2', key: '2', altKey: true, bubbles: true }));
await bek(30);
esit('Alt+2', istek.at(-1), { path: 'C:\\a\\bir.exe', admin: false });
istek.length = 0;
q('#ara').focus();
q('#ara').dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit1', key: '1', altKey: true, bubbles: true }));
await bek(30);
esit('in a text field: nothing', istek.length, 0);
q('#ara').blur();
// administrator: only for .exe
R.appMenu(10, 10, 0);
await bek(20);
const ogeler = () => [...q('#menu').querySelectorAll('button')].map((x) => x.textContent);
dogru('exe: open as administrator offered', ogeler().includes('Yönetici olarak aç'));
[...q('#menu').querySelectorAll('button')].find((x) => x.textContent === 'Yönetici olarak aç').click();
await bek(30);
esit('sent as administrator', istek.at(-1), { path: 'C:\\a\\uc.exe', admin: true });
R.appMenu(10, 10, 2);
await bek(20);
dogru('shortcut: not offered', !ogeler().includes('Yönetici olarak aç'));
q('#menu').hidePopover();
// cannot be opened: the message offers to remove it
cevap = { status: 'Dosya bulunamadı' };
await R.openApp(1);
dogru(
  'message with remove',
  q('#tost').textContent.startsWith('Bir açılamadı') && q('#tost button')?.textContent === 'Kaldır',
);
q('#tost button').click();
esit('removed', adlar(), ['Üç', 'İki']);
// the picker lists the desktop shortcuts and saves a picked one with its icon
{
  const f1 = window.fetch,
    ikon = 'data:image/png;base64,AA';
  let yollar: any = null;
  (window as any).fetch = async (p: any, a: any) => {
    if (p !== '/api/apps/icons') return f1(p, a);
    yollar = JSON.parse(a.body).paths;
    return { json: async () => ({ status: 'ok', data: { 'C:/t.url': ikon } }) };
  };
  R.S.uygulamalar = [];
  R.addApps();
  await bek(80);
  const l = [...q('#uygSec').querySelectorAll('[data-k]')];
  esit(
    'picker: names and icons',
    [l.map((x) => x.textContent), yollar, l[1].querySelector('img')?.getAttribute('src')],
    [['GIMP 3.2.4', 'Tetris® Effect Connected'], ['C:/g.lnk', 'C:/t.url'], ikon],
  );
  l[1].click();
  q('#uygTamam').click();
  await bek(80);
  esit('picked: saved', R.S.uygulamalar, [{ ad: 'Tetris® Effect Connected', yol: 'C:/t.url', simge: ikon }]);
  (window as any).fetch = f1;
}
