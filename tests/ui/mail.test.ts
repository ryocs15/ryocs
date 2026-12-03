// dil: en
// Gmail card states and layout backups
const { esit, dogru, q, bek } = RT;
let cevap: any = { status: 'no_permission' },
  acilan = null,
  durum: any = null,
  okundu: any = [],
  okCevap = { status: 'ok' };
const f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (p.startsWith('/api/mail?')) return { json: async () => cevap };
  if (p === '/api/mail/action') {
    okundu.push(JSON.parse(a.body).id);
    return { json: async () => okCevap };
  }
  if (p === '/api/open') {
    acilan = JSON.parse(a.body).url;
    return { json: async () => ({ status: 'ok' }) };
  }
  if (p === '/api/state' && a?.method === 'POST') {
    durum = JSON.parse(a.body);
    return new Promise(() => {});
  } // no reload after applying a layout
  return f0(p, a);
};

// a card added after a save existed starts closed
esit('new card starts closed', [R.cardOpen('mail'), R.S.settings.knownCards?.includes('mail')], [false, true]);
R.setCardOpen('mail', true);
await bek(100);
dogru('missing permission', q('#mail').textContent.startsWith('Update the Google permission for Gmail'));
cevap = {
  status: '403: { "error": { "message": "Gmail API has not been used in project 1 before or it is disabled." } }',
};
await R.loadMail(true);
dogru('API turned off', q('#mail').textContent.startsWith('The Gmail API is turned off'));
cevap = { status: 'not_connected' };
await R.loadMail(true);
dogru('not connected', q('#mail').textContent.startsWith('Google connection is missing or has expired.'));

cevap = {
  status: 'ok',
  data: {
    unread: 42,
    list: [
      {
        id: 'a1',
        subject: 'Toplantı <b>notu</b>',
        from: '"Ali Veli" <ali@ornek.com>',
        thread: '18c2ab',
        t: Date.now() - 36e5,
        unread: true,
      },
      { id: 'b2', subject: '', from: 'yalniz@ornek.com', thread: 'kot/../x', t: null, unread: true },
      { id: 'c3', subject: 'Eski', from: 'x@y', thread: 'c3', t: null, unread: false },
    ],
  },
};
await R.loadMail(true);
esit(
  'list',
  [...q('#mail').querySelectorAll('.feedItem')].map((b) => b.textContent),
  ['Toplantı <b>notu</b>Ali Veli · 1 h ago', '(no subject)yalniz@ornek.com', 'Eskix@y'],
);
esit('unread badge', q('#mailCount').textContent, '42');
esit(
  'read mail is not bold',
  [...q('#mail').querySelectorAll('.feedItem')].map((b) => b.classList.contains('isNew')),
  [true, true, false],
);
dogru('subject is escaped', !q('#mail').innerHTML.includes('<b>notu'));
q('#mail .feedItem').click();
esit('opens the thread', acilan, 'https://mail.google.com/mail/u/0/#inbox/18c2ab');
await bek(50);
esit(
  'click marks it read',
  [okundu, q('#mail .feedItem').classList.contains('isNew'), q('#mailCount').textContent],
  [['a1'], false, '41'],
);
acilan = null;
q('#mail .feedItem:nth-child(2)').click();
esit('bad thread id is not opened', [acilan, okundu.length], [null, 1]);
okCevap = { status: 'no_permission' };
R.mailMenu(10, 10, R.mailData.list[1]);
[...q('#menu').querySelectorAll('button')].find((b) => b.textContent === 'Mark as read').click();
await bek(50);
esit(
  'menu: no permission puts it back',
  [
    okundu.at(-1),
    R.mailData.list[1].unread,
    q('#mailCount').textContent,
    q('#toast').textContent.startsWith('Update the Google permission'),
  ],
  ['b2', true, '41', true],
);
okCevap = { status: 'ok' };
R.mailMenu(10, 10, R.mailData.list[1]);
[...q('#menu').querySelectorAll('button')].find((b) => b.textContent === 'Mark as read').click();
await bek(50);
esit('menu: marked read', [R.mailData.list[1].unread, q('#mailCount').textContent], [false, '40']);
cevap = {
  status: 'ok',
  data: {
    unread: 42,
    list: [
      { id: 'a1', subject: 'x', from: 'a@b', thread: '18c2ab', t: null, unread: true },
      { id: 'b2', subject: 'y', from: 'a@b', thread: 'b2', t: null, unread: true },
      { id: 'c3', subject: 'Eski', from: 'x@y', thread: 'c3', t: null, unread: false },
    ],
  },
};
await R.loadMail(true);
esit(
  'older refresh: marked mails stay read',
  [R.mailData.list.map((m: any) => m.unread), q('#mailCount').textContent],
  [[false, false, false], '40'],
);
cevap = {
  status: 'ok',
  data: {
    unread: 40,
    list: [
      { id: 'a1', subject: 'x', from: 'a@b', thread: '18c2ab', t: null, unread: false },
      { id: 'b2', subject: 'y', from: 'a@b', thread: 'b2', t: null, unread: false },
      { id: 'c3', subject: 'Eski', from: 'x@y', thread: 'c3', t: null, unread: false },
    ],
  },
};
await R.loadMail(true);
cevap.data.unread = 41;
cevap.data.list[0].unread = true;
await R.loadMail(true);
esit('made unread again in Gmail: bold again', [R.mailData.list[0].unread, q('#mailCount').textContent], [true, '41']);
R.mailMenu(10, 10, R.mailData.list[2]);
esit(
  'read mail: unread and archive offered',
  [...q('#menu').querySelectorAll('button')].map((b) => b.textContent),
  ['Open in Gmail', 'Mark as unread', 'Archive', 'Card'],
);
q('#menu').hidePopover?.();
cevap = { status: 'İnternete bağlanılamadı' };
await R.loadMail(true);
esit(
  'error keeps the last list',
  [q('#mail').querySelectorAll('.feedItem').length, q('#mailFoot').textContent.endsWith(' · could not refresh')],
  [3, true],
);
cevap = { status: 'ok', data: { unread: 0, list: [] } };
await R.loadMail(true);
esit('empty inbox', [q('#mail').textContent, q('#mailCount').textContent], ['The inbox is empty.', '']);

// layout backups
R.drawPresets();
esit('no backups yet', [q('#setLayoutPick').textContent, q('#setLayoutLoad').disabled], ['No saved layouts', true]);
R.set({ askForm: async () => ['Çalışma düzeni'] });
R.S.settings.cardWeights = { takvim: 2 };
R.S.settings.layout = { left: ['saat'], middle: ['takvim'], right: ['hava'] };
await q('#setLayoutSave').onclick();
esit(
  'backup saved',
  R.S.settings.layoutBackups.map((y: any) => [y.name, Object.keys(y.v)]),
  [['Çalışma düzeni', ['layout', 'cardWeights', 'closedCards']]],
);
R.S.settings.cardWeights = { takvim: 0.5 };
R.S.settings.layout = { left: ['hava'], middle: ['saat'], right: ['takvim'] };
R.S.settings.sideRatios = { 'a|b': 0.6 };
q('#setLayoutPick').value = '0';
q('#setLayoutLoad').onclick();
await bek(100);
esit(
  'backup applied',
  durum && [durum.ayar.kartBoy, durum.ayar.yerlesim, durum.ayar.yanOran, durum.ayar.yerYedek.map((y: any) => y.ad)],
  [
    { takvim: 2 },
    { sol: ['saat'], orta: ['takvim'], sag: ['hava'] },
    undefined,
    ['Previous layout (automatic)', 'Çalışma düzeni'],
  ],
);
esit('previous layout kept', durum?.ayar.yerYedek[0].v.yanOran, { 'a|b': 0.6 });
R.S.settings.layoutBackups = [{ name: 'bozuk' }, null, { name: 'iyi', t: 1, v: {} }];
esit('broken backups are skipped', R.drawPresets().length, 1);
