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
  if (p === '/api/mail/action') {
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
R.S.settings.doNotDisturb = false;
R.setCardOpen('mail', true);
await bek(100);
const liste = () => [
  {
    id: 'a',
    subject: 'Fatura',
    from: '"Banka" <b@x>',
    thread: 'a',
    unread: true,
    preview: 'Don&#39;t forget &amp; pay',
  },
  { id: 'b', subject: 'Eski', from: 'c@x', thread: 'b', unread: false },
];
cevap = { status: 'ok', data: { unread: 1, list: liste() } };
R.set({ seenMails: null });
await R.loadMail(true);
esit('first fetch: no notification', bild.length, 0);
dogru('preview decoded in the tooltip', q('#mail [data-m="0"]').title.endsWith("Don't forget & pay"));
// right-click on a row opens the mail menu
q('#mail [data-m="1"]').dispatchEvent(
  new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 10, clientY: 10 }),
);
dogru('right-click: mail menu', q('#menu').textContent.includes('Arşivle'));
q('#menu').hidePopover();
// archive: gone at once; unread count drops
const sec = (t: any) => [...q('#menu').querySelectorAll('button')].find((b) => b.textContent === t);
R.mailMenu(10, 10, R.mailData.list[0]);
sec('Arşivle').click();
await bek(30);
esit(
  'archived',
  [istek.at(-1), R.mailData.list.map((m: any) => m.id), q('#mailCount').textContent],
  [{ id: 'a', action: 'archive', account: '' }, ['b'], ''],
);
// a refresh that started before the archive still has it: it stays out, the count does not come back
cevap = { status: 'ok', data: { unread: 1, list: liste() } };
await R.loadMail(true);
esit(
  'late refresh: archived mail stays out',
  [R.mailData.list.map((m: any) => m.id), q('#mailCount').textContent],
  [['b'], ''],
);
cevap = { status: 'ok', data: { unread: 0, list: [liste()[1]] } };
await R.loadMail(true);
esit('forgotten once gone', R.archivedMails.size, 0);
// mark as unread
R.mailMenu(10, 10, R.mailData.list[0]);
sec('Okunmadı olarak işaretle').click();
await bek(30);
esit(
  'unread',
  [istek.at(-1), R.mailData.list[0].unread, q('#mailCount').textContent],
  [{ id: 'b', action: 'unread', account: '' }, true, '1'],
);
// a refused archive puts the mail back in its place
islemCevap = { status: '403: x' };
R.mailMenu(10, 10, R.mailData.list[0]);
sec('Arşivle').click();
await bek(50);
esit(
  'refused archive: back',
  [
    R.mailData.list.map((m: any) => m.id),
    q('#mailCount').textContent,
    q('#toast').textContent.startsWith('Yapılamadı'),
  ],
  [['b'], '1', true],
);
islemCevap = { status: 'ok' };
// new unread mail since the last fetch: one notification; off in the card settings: none
cevap = {
  status: 'ok',
  data: {
    unread: 2,
    list: [{ id: 'n', subject: 'Toplantı', from: '"Ayşe" <a@x>', thread: 'n', unread: true }, ...liste()],
  },
};
await R.loadMail(true);
esit('new mail notified', [bild.length, bild[0]?.title, bild[0]?.text], [1, 'Yeni mail', 'Ayşe: Toplantı']);
await R.loadMail(true);
esit('the same mail again: no second notification', bild.length, 1);
R.S.settings.mailNotices = false;
cevap = {
  status: 'ok',
  data: { unread: 3, list: [{ id: 'z', subject: 'X', from: 'x@y', thread: 'z', unread: true }, ...cevap.data.list] },
};
await R.loadMail(true);
esit('notifications off', bild.length, 1);
