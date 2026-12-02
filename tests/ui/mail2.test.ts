// dil: tr
// Gmail card: archive, mark as unread, a failed archive put back, preview text, new-mail notification
const { esit, dogru, q, bek } = RT;
const istek: any = [],
  bild: any = [];
let islemCevap = { status: 'ok' },
  cevap: any = null;
const f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (p.startsWith('/api/mail?')) return { json: async () => cevap };
  if (p === '/api/mail_islem') {
    istek.push(JSON.parse(a.body));
    return { json: async () => islemCevap };
  }
  if (p === '/api/notify') {
    bild.push(JSON.parse(a.body));
    return { json: async () => ({ status: 'ok' }) };
  }
  return f0(p, a);
};
for (const x of document.querySelectorAll('dialog[open]')) x.close();
R.S.ayar.rahatsiz = false;
R.kartAc('mail', true);
await bek(100);
const liste = () => [
  { id: 'a', konu: 'Fatura', kimden: '"Banka" <b@x>', zincir: 'a', yeni: true, ozet: 'Don&#39;t forget &amp; pay' },
  { id: 'b', konu: 'Eski', kimden: 'c@x', zincir: 'b', yeni: false },
];
cevap = { status: 'ok', data: { okunmamis: 1, liste: liste() } };
R.set({ mailGorulen: null });
await R.mail(true);
esit('first fetch: no notification', bild.length, 0);
dogru('preview decoded in the tooltip', q('#mail [data-m="0"]').title.endsWith("Don't forget & pay"));
// archive: gone at once; unread count drops
const sec = (t: any) => [...q('#menu').querySelectorAll('button')].find((b) => b.textContent === t);
R.mailMenu(10, 10, R.mailV.liste[0]);
sec('Arşivle').click();
await bek(30);
esit(
  'archived',
  [istek.at(-1), R.mailV.liste.map((m: any) => m.id), q('#mailSay').textContent],
  [{ id: 'a', islem: 'arsiv', hesap: '' }, ['b'], ''],
);
// a refresh that started before the archive still has it: it stays out, the count does not come back
cevap = { status: 'ok', data: { okunmamis: 1, liste: liste() } };
await R.mail(true);
esit(
  'late refresh: archived mail stays out',
  [R.mailV.liste.map((m: any) => m.id), q('#mailSay').textContent],
  [['b'], ''],
);
cevap = { status: 'ok', data: { okunmamis: 0, liste: [liste()[1]] } };
await R.mail(true);
esit('forgotten once gone', R.mailArsiv.size, 0);
// mark as unread
R.mailMenu(10, 10, R.mailV.liste[0]);
sec('Okunmadı olarak işaretle').click();
await bek(30);
esit(
  'unread',
  [istek.at(-1), R.mailV.liste[0].yeni, q('#mailSay').textContent],
  [{ id: 'b', islem: 'okunmadi', hesap: '' }, true, '1'],
);
// a refused archive puts the mail back in its place
islemCevap = { status: '403: x' };
R.mailMenu(10, 10, R.mailV.liste[0]);
sec('Arşivle').click();
await bek(50);
esit(
  'refused archive: back',
  [R.mailV.liste.map((m: any) => m.id), q('#mailSay').textContent, q('#tost').textContent.startsWith('Yapılamadı')],
  [['b'], '1', true],
);
islemCevap = { status: 'ok' };
// new unread mail since the last fetch: one notification; off in the card settings: none
cevap = {
  status: 'ok',
  data: {
    okunmamis: 2,
    liste: [{ id: 'n', konu: 'Toplantı', kimden: '"Ayşe" <a@x>', zincir: 'n', yeni: true }, ...liste()],
  },
};
await R.mail(true);
esit('new mail notified', [bild.length, bild[0]?.baslik, bild[0]?.metin], [1, 'Yeni mail', 'Ayşe: Toplantı']);
await R.mail(true);
esit('the same mail again: no second notification', bild.length, 1);
R.S.ayar.mailBildir = false;
cevap = {
  status: 'ok',
  data: { okunmamis: 3, liste: [{ id: 'z', konu: 'X', kimden: 'x@y', zincir: 'z', yeni: true }, ...cevap.data.liste] },
};
await R.mail(true);
esit('notifications off', bild.length, 1);
