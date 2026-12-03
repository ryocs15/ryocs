// lang: tr
// Several Gmail accounts: chips with unread counts, "all" merged with a colour dot per account, one account only, actions carry the
// account, opening uses that account's Gmail, a disconnected account offers to reconnect, the notification says the account,
// the settings list extra accounts and remove them
const { equal, truthy, q, wait } = RT;
const actions: any = [],
  notices: any = [],
  removed: any = [];
let opened = null;
const f0 = window.fetch;
const m = (id: any, h: any, subject: any, minutes: any, unread: any) => ({
  id,
  account: h,
  subject: subject,
  from: 'X <x@y>',
  thread: 'z' + id,
  t: Date.now() - minutes * 6e4,
  unread: unread,
});
let reply: any = {
  status: 'ok',
  data: {
    unread: 3,
    list: [
      m('b', 'is@gmail.com', 'İş 1', 3, true),
      m('a', 'ben@gmail.com', 'Ana 1', 5, true),
      m('c', 'is@gmail.com', 'İş 2', 60, false),
      m('d', 'ben@gmail.com', 'Ana 2', 90, true),
    ],
    accounts: [
      { email: 'ben@gmail.com', main: true, unread: 2 },
      { email: 'is@gmail.com', unread: 1 },
      { email: 'eski@gmail.com', error: 'not_connected' },
    ],
  },
};
let config: any = {
  status: 'ok',
  data: {
    google: 'ok',
    spotify: 'no_credentials',
    mail_accounts: [
      { email: 'is@gmail.com', status: 'ok' },
      { email: 'eski@gmail.com', status: 'not_connected' },
    ],
    shortcuts: [],
    version: 'x',
    city: 'A',
  },
};
(window as any).fetch = async (p: any, a: any) => {
  const j = (v: any) => ({ json: async () => v });
  if (p.startsWith('/api/mail?')) return j(reply);
  if (p === '/api/mail/action') {
    actions.push(JSON.parse(a.body));
    return j({ status: 'ok' });
  }
  if (p === '/api/open') {
    opened = JSON.parse(a.body).url;
    return j({ status: 'ok' });
  }
  if (p === '/api/notify') {
    notices.push(JSON.parse(a.body));
    return j({ status: 'ok' });
  }
  if (p === '/api/config') return j(config);
  if (p === '/api/mail/remove') {
    removed.push(JSON.parse(a.body).email);
    return j({ status: 'ok' });
  }
  return f0(p, a);
};
for (const x of document.querySelectorAll('dialog[open]')) x.close();
delete R.S.settings.mailAccount;
R.setCardOpen('mail', true);
await wait(100);
await R.loadMail(true);
const chips = () => [...q('#mail').querySelectorAll('[data-mh]')].map((b) => b.textContent);
const rows = () => [...q('#mail').querySelectorAll('.feedItem b')].map((b) => b.textContent);
equal('chips with counts', chips(), ['Tümü · 3', 'ben · 2', 'is · 1', 'eski !']);
equal('all: merged, newest first', rows(), ['İş 1', 'Ana 1', 'İş 2', 'Ana 2']);
truthy('all: a colour dot per account', q('#mail .feedItem .mailDot') !== null);
equal('badge: total', q('#mailCount').textContent, '3');
// one account
q('#mail [data-mh="is@gmail.com"]').click();
equal(
  'one account',
  [rows(), q('#mailCount').textContent, R.S.settings.mailAccount],
  [['İş 1', 'İş 2'], '1', 'is@gmail.com'],
);
// opening uses that account; marking read carries the account and lowers its count
q('#mail .feedItem').click();
await wait(30);
equal('opens in that account', opened, 'https://mail.google.com/mail/u/is%40gmail.com/#inbox/zb');
equal('action carries the account', actions.at(-1), { id: 'b', action: 'read', account: 'is@gmail.com' });
equal('its count went down', [q('#mailCount').textContent, chips()[2]], ['', 'is']);
// a disconnected account: reconnect offered
q('#mail [data-mh="eski@gmail.com"]').click();
truthy('reconnect offered', q('#mail').textContent.includes('bağlantısı koptu') && !!q('#mail [data-mail-connect]'));
q('#mail [data-mh=""]').click();
equal('back to all', R.S.settings.mailAccount, undefined);
// new mail notification names the account
reply.data.list = [m('e', 'is@gmail.com', 'Yeni teklif', 0, true), ...reply.data.list];
await R.loadMail(true);
await wait(30);
equal('notification says the account', notices.at(-1)?.title, 'Yeni mail · is@gmail.com');
// a newly added account: its unread inbox is remembered, not announced
const n0 = notices.length;
reply.data.list = [
  ...reply.data.list,
  m('y1', 'yeni@gmail.com', 'Eski okunmamış', 200, true),
  m('y2', 'yeni@gmail.com', 'Bir tane daha', 300, true),
];
reply.data.accounts = [...reply.data.accounts, { email: 'yeni@gmail.com', unread: 2 }];
await R.loadMail(true);
await wait(30);
equal('added account: no burst of notifications', notices.length, n0);
// settings: the extra accounts are listed and can be removed
R.openSettings();
await wait(150);
equal(
  'settings list',
  [...q('#setMail').querySelectorAll('.setRow>span')].map((s) => s.childNodes[1].textContent),
  ['is@gmail.com', 'eski@gmail.com'],
);
truthy('reconnect button for the broken one', q('#setMail [data-pb]') !== null);
q('#setMail [data-ps="is@gmail.com"]').click();
await wait(80);
q('#ask form')?.requestSubmit();
await wait(80);
equal('removed', removed, ['is@gmail.com']);
for (const x of document.querySelectorAll('dialog[open]')) x.close();
// Outlook: opens its own web link, the menu says Outlook, the action carries the account
reply = {
  status: 'ok',
  data: {
    unread: 1,
    list: [
      {
        id: 'AAMk-x_y=',
        account: 'ben@outlook.com',
        subject: 'Outlook mail',
        from: '"Ayşe" <a@b>',
        t: Date.now(),
        unread: true,
        preview: '',
        link: 'https://outlook.live.com/owa/?ItemID=AAMk',
      },
      {
        id: 'AAMk2',
        account: 'ben@outlook.com',
        subject: 'Kötü link',
        from: 'x',
        t: Date.now() - 6e4,
        unread: false,
        link: 'https://kotu.example/x',
      },
    ],
    accounts: [
      { email: 'ben@gmail.com', main: true, unread: 0 },
      { email: 'ben@outlook.com', unread: 1 },
    ],
  },
};
await R.loadMail(true);
q('#mail [data-mh="ben@outlook.com"]').click();
q('#mail .feedItem').click();
await wait(30);
equal('Outlook: its web link', opened, 'https://outlook.live.com/owa/?ItemID=AAMk');
equal('Outlook action carries the account', actions.at(-1), {
  id: 'AAMk-x_y=',
  action: 'read',
  account: 'ben@outlook.com',
});
q('#mail .feedItem:nth-of-type(2)').click();
await wait(30);
equal('a strange link is not opened, Outlook on the web is', opened, 'https://outlook.live.com/mail/');
R.mailMenu(10, 10, R.mailData.list[0]);
await wait(20);
truthy(
  'menu says Outlook',
  [...q('#menu').querySelectorAll('button')].some((b) => b.textContent === 'Outlook’ta aç'),
);
q('#menu').hidePopover();
// colours: right-click a chip → change colour; a bad value never reaches the page; back to the default
q('#mail [data-mh="ben@outlook.com"]').dispatchEvent(
  new MouseEvent('contextmenu', { bubbles: true, clientX: 10, clientY: 10 }),
);
await wait(30);
[...q('#menu').querySelectorAll('button')].find((b) => b.textContent === 'Rengini değiştir…').click();
await wait(60);
q('#ask input[name=a0]').value = '#123abc';
q('#ask form').requestSubmit();
await wait(60);
equal('colour saved', R.S.settings.mailColors, { 'ben@outlook.com': '#123abc' });
truthy('chip uses it', q('#mail [data-mh="ben@outlook.com"] .mailDot').style.getPropertyValue('--c') === '#123abc');
R.S.settings.mailColors = { 'ben@outlook.com': 'red;background:url(x)' };
R.drawMail();
truthy('bad value ignored', !q('#mail').innerHTML.includes('url(x)'));
R.resetMailColor('ben@outlook.com');
equal('default again', R.S.settings.mailColors, undefined);
delete R.S.settings.mailAccount;
// Outlook setup: the guide opens with the redirect address to copy, a wrong ID is refused
config.data.microsoft = 'no_credentials';
await R.addMailAccount('microsoft');
await wait(80);
truthy('guide with the redirect address', q('#ask').textContent.includes('http://localhost:8765/callback/microsoft'));
q('#ask input[name=id]').value = 'yanlis';
q('#ask form').requestSubmit();
await wait(30);
truthy('wrong ID refused', q('#ask .errorText').textContent.startsWith('Uygulama (istemci) kimliği'));
for (const x of document.querySelectorAll('dialog[open]')) x.close();
// waiting for a sign-in: an account that was already connected does not count, one added after the dialog opened does
const start = Math.floor(Date.now() / 1000);
config.data.mail_accounts = [{ email: 'eski@outlook.com', type: 'microsoft', status: 'ok', added: start - 500 }];
R.waitMailAccount('microsoft', start);
await wait(1700);
truthy('an old account is not taken as the new one', !q('#ask').textContent.includes('eklendi'));
config.data.mail_accounts.push({ email: 'yeni@outlook.com', type: 'microsoft', status: 'ok', added: start + 1 });
await wait(1700);
truthy('the new one is', q('#ask').textContent.includes('yeni@outlook.com eklendi'));
for (const x of document.querySelectorAll('dialog[open]')) x.close();
truthy('card is called Mail', q('[data-card=mail] h2').textContent.startsWith('Mail'));
// one account only (older answer without "accounts"): no chips, as before
reply = {
  status: 'ok',
  data: { unread: 1, list: [{ id: 'z', subject: 'Tek', from: 'a@b', thread: 'zz', t: null, unread: true }] },
};
await R.loadMail(true);
equal('single account: no chips', [chips(), rows()], [[], ['Tek']]);
(window as any).fetch = f0;
