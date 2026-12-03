// dil: tr
// Several Gmail accounts: chips with unread counts, "all" merged with a colour dot per account, one account only, actions carry the
// account, opening uses that account's Gmail, a disconnected account offers to reconnect, the notification says the account,
// the settings list extra accounts and remove them
const { esit, dogru, q, bek } = RT;
const islem: any = [],
  bildirim: any = [],
  silinen: any = [];
let acilan = null;
const f0 = window.fetch;
const m = (id: any, h: any, konu: any, dk: any, yeni: any) => ({
  id,
  account: h,
  subject: konu,
  from: 'X <x@y>',
  thread: 'z' + id,
  t: Date.now() - dk * 6e4,
  unread: yeni,
});
let cevap: any = {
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
let ayar: any = {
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
  if (p.startsWith('/api/mail?')) return j(cevap);
  if (p === '/api/mail/action') {
    islem.push(JSON.parse(a.body));
    return j({ status: 'ok' });
  }
  if (p === '/api/open') {
    acilan = JSON.parse(a.body).url;
    return j({ status: 'ok' });
  }
  if (p === '/api/notify') {
    bildirim.push(JSON.parse(a.body));
    return j({ status: 'ok' });
  }
  if (p === '/api/config') return j(ayar);
  if (p === '/api/mail/remove') {
    silinen.push(JSON.parse(a.body).email);
    return j({ status: 'ok' });
  }
  return f0(p, a);
};
for (const x of document.querySelectorAll('dialog[open]')) x.close();
delete R.S.settings.mailAccount;
R.setCardOpen('mail', true);
await bek(100);
await R.loadMail(true);
const cipler = () => [...q('#mail').querySelectorAll('[data-mh]')].map((b) => b.textContent);
const satir = () => [...q('#mail').querySelectorAll('.feedItem b')].map((b) => b.textContent);
esit('chips with counts', cipler(), ['Tümü · 3', 'ben · 2', 'is · 1', 'eski !']);
esit('all: merged, newest first', satir(), ['İş 1', 'Ana 1', 'İş 2', 'Ana 2']);
dogru('all: a colour dot per account', q('#mail .feedItem .mailDot') !== null);
esit('badge: total', q('#mailCount').textContent, '3');
// one account
q('#mail [data-mh="is@gmail.com"]').click();
esit(
  'one account',
  [satir(), q('#mailCount').textContent, R.S.settings.mailAccount],
  [['İş 1', 'İş 2'], '1', 'is@gmail.com'],
);
// opening uses that account; marking read carries the account and lowers its count
q('#mail .feedItem').click();
await bek(30);
esit('opens in that account', acilan, 'https://mail.google.com/mail/u/is%40gmail.com/#inbox/zb');
esit('action carries the account', islem.at(-1), { id: 'b', action: 'read', account: 'is@gmail.com' });
esit('its count went down', [q('#mailCount').textContent, cipler()[2]], ['', 'is']);
// a disconnected account: reconnect offered
q('#mail [data-mh="eski@gmail.com"]').click();
dogru('reconnect offered', q('#mail').textContent.includes('bağlantısı koptu') && !!q('#mail [data-mail-connect]'));
q('#mail [data-mh=""]').click();
esit('back to all', R.S.settings.mailAccount, undefined);
// new mail notification names the account
cevap.data.list = [m('e', 'is@gmail.com', 'Yeni teklif', 0, true), ...cevap.data.list];
await R.loadMail(true);
await bek(30);
esit('notification says the account', bildirim.at(-1)?.title, 'Yeni mail · is@gmail.com');
// a newly added account: its unread inbox is remembered, not announced
const n0 = bildirim.length;
cevap.data.list = [
  ...cevap.data.list,
  m('y1', 'yeni@gmail.com', 'Eski okunmamış', 200, true),
  m('y2', 'yeni@gmail.com', 'Bir tane daha', 300, true),
];
cevap.data.accounts = [...cevap.data.accounts, { email: 'yeni@gmail.com', unread: 2 }];
await R.loadMail(true);
await bek(30);
esit('added account: no burst of notifications', bildirim.length, n0);
// settings: the extra accounts are listed and can be removed
R.openSettings();
await bek(150);
esit(
  'settings list',
  [...q('#setMail').querySelectorAll('.setRow>span')].map((s) => s.childNodes[1].textContent),
  ['is@gmail.com', 'eski@gmail.com'],
);
dogru('reconnect button for the broken one', q('#setMail [data-pb]') !== null);
q('#setMail [data-ps="is@gmail.com"]').click();
await bek(80);
q('#ask form')?.requestSubmit();
await bek(80);
esit('removed', silinen, ['is@gmail.com']);
for (const x of document.querySelectorAll('dialog[open]')) x.close();
// Outlook: opens its own web link, the menu says Outlook, the action carries the account
cevap = {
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
await bek(30);
esit('Outlook: its web link', acilan, 'https://outlook.live.com/owa/?ItemID=AAMk');
esit('Outlook action carries the account', islem.at(-1), {
  id: 'AAMk-x_y=',
  action: 'read',
  account: 'ben@outlook.com',
});
q('#mail .feedItem:nth-of-type(2)').click();
await bek(30);
esit('a strange link is not opened, Outlook on the web is', acilan, 'https://outlook.live.com/mail/');
R.mailMenu(10, 10, R.mailData.list[0]);
await bek(20);
dogru(
  'menu says Outlook',
  [...q('#menu').querySelectorAll('button')].some((b) => b.textContent === 'Outlook’ta aç'),
);
q('#menu').hidePopover();
// colours: right-click a chip → change colour; a bad value never reaches the page; back to the default
q('#mail [data-mh="ben@outlook.com"]').dispatchEvent(
  new MouseEvent('contextmenu', { bubbles: true, clientX: 10, clientY: 10 }),
);
await bek(30);
[...q('#menu').querySelectorAll('button')].find((b) => b.textContent === 'Rengini değiştir…').click();
await bek(60);
q('#ask input[name=a0]').value = '#123abc';
q('#ask form').requestSubmit();
await bek(60);
esit('colour saved', R.S.settings.mailColors, { 'ben@outlook.com': '#123abc' });
dogru('chip uses it', q('#mail [data-mh="ben@outlook.com"] .mailDot').style.getPropertyValue('--c') === '#123abc');
R.S.settings.mailColors = { 'ben@outlook.com': 'red;background:url(x)' };
R.drawMail();
dogru('bad value ignored', !q('#mail').innerHTML.includes('url(x)'));
R.resetMailColor('ben@outlook.com');
esit('default again', R.S.settings.mailColors, undefined);
delete R.S.settings.mailAccount;
// Outlook setup: the guide opens with the redirect address to copy, a wrong ID is refused
ayar.data.microsoft = 'no_credentials';
await R.addMailAccount('microsoft');
await bek(80);
dogru('guide with the redirect address', q('#ask').textContent.includes('http://localhost:8765/callback/microsoft'));
q('#ask input[name=id]').value = 'yanlis';
q('#ask form').requestSubmit();
await bek(30);
dogru('wrong ID refused', q('#ask .errorText').textContent.startsWith('Uygulama (istemci) kimliği'));
for (const x of document.querySelectorAll('dialog[open]')) x.close();
// waiting for a sign-in: an account that was already connected does not count, one added after the dialog opened does
const bas = Math.floor(Date.now() / 1000);
ayar.data.mail_accounts = [{ email: 'eski@outlook.com', type: 'microsoft', status: 'ok', added: bas - 500 }];
R.waitMailAccount('microsoft', bas);
await bek(1700);
dogru('an old account is not taken as the new one', !q('#ask').textContent.includes('eklendi'));
ayar.data.mail_accounts.push({ email: 'yeni@outlook.com', type: 'microsoft', status: 'ok', added: bas + 1 });
await bek(1700);
dogru('the new one is', q('#ask').textContent.includes('yeni@outlook.com eklendi'));
for (const x of document.querySelectorAll('dialog[open]')) x.close();
dogru('card is called Mail', q('[data-card=mail] h2').textContent.startsWith('Mail'));
// one account only (older answer without "accounts"): no chips, as before
cevap = {
  status: 'ok',
  data: { unread: 1, list: [{ id: 'z', subject: 'Tek', from: 'a@b', thread: 'zz', t: null, unread: true }] },
};
await R.loadMail(true);
esit('single account: no chips', [cipler(), satir()], [[], ['Tek']]);
(window as any).fetch = f0;
