// lang: tr
// Gmail card: archive, mark as unread, a failed archive put back, preview text, new-mail notification
const { equal, truthy, q, wait } = RT;
const requests: any = [],
  notices: any = [];
let actionReply = { status: 'ok' },
  reply: any = null;
const f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (p.startsWith('/api/mail?')) return { json: async () => reply };
  if (p === '/api/mail/action') {
    requests.push(JSON.parse(a.body));
    return { json: async () => actionReply };
  }
  if (p === '/api/notify') {
    notices.push(JSON.parse(a.body));
    return { json: async () => ({ status: 'ok' }) };
  }
  return f0(p, a);
};
for (const x of document.querySelectorAll('dialog[open]')) x.close();
R.S.settings.doNotDisturb = false;
R.setCardOpen('mail', true);
await wait(100);
const list = () => [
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
reply = { status: 'ok', data: { unread: 1, list: list() } };
R.set({ seenMails: null });
await R.loadMail(true);
equal('first fetch: no notification', notices.length, 0);
truthy('preview decoded in the tooltip', q('#mail [data-m="0"]').title.endsWith("Don't forget & pay"));
// right-click on a row opens the mail menu
q('#mail [data-m="1"]').dispatchEvent(
  new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 10, clientY: 10 }),
);
truthy('right-click: mail menu', q('#menu').textContent.includes('Arşivle'));
q('#menu').hidePopover();
// archive: gone at once; unread count drops
const pick = (t: any) => [...q('#menu').querySelectorAll('button')].find((b) => b.textContent === t);
R.mailMenu(10, 10, R.mailData.list[0]);
pick('Arşivle').click();
await wait(30);
equal(
  'archived',
  [requests.at(-1), R.mailData.list.map((m: any) => m.id), q('#mailCount').textContent],
  [{ id: 'a', action: 'archive', account: '' }, ['b'], ''],
);
// a refresh that started before the archive still has it: it stays out, the count does not come back
reply = { status: 'ok', data: { unread: 1, list: list() } };
await R.loadMail(true);
equal(
  'late refresh: archived mail stays out',
  [R.mailData.list.map((m: any) => m.id), q('#mailCount').textContent],
  [['b'], ''],
);
reply = { status: 'ok', data: { unread: 0, list: [list()[1]] } };
await R.loadMail(true);
equal('forgotten once gone', R.archivedMails.size, 0);
// mark as unread
R.mailMenu(10, 10, R.mailData.list[0]);
pick('Okunmadı olarak işaretle').click();
await wait(30);
equal(
  'unread',
  [requests.at(-1), R.mailData.list[0].unread, q('#mailCount').textContent],
  [{ id: 'b', action: 'unread', account: '' }, true, '1'],
);
// a refused archive puts the mail back in its place
actionReply = { status: '403: x' };
R.mailMenu(10, 10, R.mailData.list[0]);
pick('Arşivle').click();
await wait(50);
equal(
  'refused archive: back',
  [
    R.mailData.list.map((m: any) => m.id),
    q('#mailCount').textContent,
    q('#toast').textContent.startsWith('Yapılamadı'),
  ],
  [['b'], '1', true],
);
actionReply = { status: 'ok' };
// new unread mail since the last fetch: one notification; off in the card settings: none
reply = {
  status: 'ok',
  data: {
    unread: 2,
    list: [{ id: 'n', subject: 'Toplantı', from: '"Ayşe" <a@x>', thread: 'n', unread: true }, ...list()],
  },
};
await R.loadMail(true);
equal('new mail notified', [notices.length, notices[0]?.title, notices[0]?.text], [1, 'Yeni mail', 'Ayşe: Toplantı']);
await R.loadMail(true);
equal('the same mail again: no second notification', notices.length, 1);
R.S.settings.mailNotices = false;
reply = {
  status: 'ok',
  data: { unread: 3, list: [{ id: 'z', subject: 'X', from: 'x@y', thread: 'z', unread: true }, ...reply.data.list] },
};
await R.loadMail(true);
equal('notifications off', notices.length, 1);
