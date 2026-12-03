// lang: en
// Gmail card states and layout backups
const { equal, truthy, q, wait } = RT;
let reply: any = { status: 'no_permission' },
  opened = null,
  action: any = null,
  markedRead: any = [],
  readReply = { status: 'ok' };
const f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (p.startsWith('/api/mail?')) return { json: async () => reply };
  if (p === '/api/mail/action') {
    markedRead.push(JSON.parse(a.body).id);
    return { json: async () => readReply };
  }
  if (p === '/api/open') {
    opened = JSON.parse(a.body).url;
    return { json: async () => ({ status: 'ok' }) };
  }
  if (p === '/api/state' && a?.method === 'POST') {
    action = JSON.parse(a.body);
    return new Promise(() => {});
  } // no reload after applying a layout
  return f0(p, a);
};

// a card added after a save existed starts closed
equal('new card starts closed', [R.cardOpen('mail'), R.S.settings.knownCards?.includes('mail')], [false, true]);
R.setCardOpen('mail', true);
await wait(100);
truthy('missing permission', q('#mail').textContent.startsWith('Update the Google permission for Gmail'));
reply = {
  status: '403: { "error": { "message": "Gmail API has not been used in project 1 before or it is disabled." } }',
};
await R.loadMail(true);
truthy('API turned off', q('#mail').textContent.startsWith('The Gmail API is turned off'));
reply = { status: 'not_connected' };
await R.loadMail(true);
truthy('not connected', q('#mail').textContent.startsWith('Google connection is missing or has expired.'));

reply = {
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
equal(
  'list',
  [...q('#mail').querySelectorAll('.feedItem')].map((b) => b.textContent),
  ['Toplantı <b>notu</b>Ali Veli · 1 h ago', '(no subject)yalniz@ornek.com', 'Eskix@y'],
);
equal('unread badge', q('#mailCount').textContent, '42');
equal(
  'read mail is not bold',
  [...q('#mail').querySelectorAll('.feedItem')].map((b) => b.classList.contains('isNew')),
  [true, true, false],
);
truthy('subject is escaped', !q('#mail').innerHTML.includes('<b>notu'));
q('#mail .feedItem').click();
equal('opens the thread', opened, 'https://mail.google.com/mail/u/0/#inbox/18c2ab');
await wait(50);
equal(
  'click marks it read',
  [markedRead, q('#mail .feedItem').classList.contains('isNew'), q('#mailCount').textContent],
  [['a1'], false, '41'],
);
opened = null;
q('#mail .feedItem:nth-child(2)').click();
equal('bad thread id is not opened', [opened, markedRead.length], [null, 1]);
readReply = { status: 'no_permission' };
R.mailMenu(10, 10, R.mailData.list[1]);
[...q('#menu').querySelectorAll('button')].find((b) => b.textContent === 'Mark as read').click();
await wait(50);
equal(
  'menu: no permission puts it back',
  [
    markedRead.at(-1),
    R.mailData.list[1].unread,
    q('#mailCount').textContent,
    q('#toast').textContent.startsWith('Update the Google permission'),
  ],
  ['b2', true, '41', true],
);
readReply = { status: 'ok' };
R.mailMenu(10, 10, R.mailData.list[1]);
[...q('#menu').querySelectorAll('button')].find((b) => b.textContent === 'Mark as read').click();
await wait(50);
equal('menu: marked read', [R.mailData.list[1].unread, q('#mailCount').textContent], [false, '40']);
reply = {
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
equal(
  'older refresh: marked mails stay read',
  [R.mailData.list.map((m: any) => m.unread), q('#mailCount').textContent],
  [[false, false, false], '40'],
);
reply = {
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
reply.data.unread = 41;
reply.data.list[0].unread = true;
await R.loadMail(true);
equal('made unread again in Gmail: bold again', [R.mailData.list[0].unread, q('#mailCount').textContent], [true, '41']);
R.mailMenu(10, 10, R.mailData.list[2]);
equal(
  'read mail: unread and archive offered',
  [...q('#menu').querySelectorAll('button')].map((b) => b.textContent),
  ['Open in Gmail', 'Mark as unread', 'Archive', 'Card'],
);
q('#menu').hidePopover?.();
reply = { status: 'İnternete bağlanılamadı' };
await R.loadMail(true);
equal(
  'error keeps the last list',
  [q('#mail').querySelectorAll('.feedItem').length, q('#mailFoot').textContent.endsWith(' · could not refresh')],
  [3, true],
);
reply = { status: 'ok', data: { unread: 0, list: [] } };
await R.loadMail(true);
equal('empty inbox', [q('#mail').textContent, q('#mailCount').textContent], ['The inbox is empty.', '']);

// layout backups
R.drawPresets();
equal('no backups yet', [q('#setLayoutPick').textContent, q('#setLayoutLoad').disabled], ['No saved layouts', true]);
R.set({ askForm: async () => ['Çalışma düzeni'] });
R.S.settings.cardWeights = { takvim: 2 };
R.S.settings.layout = { left: ['saat'], middle: ['takvim'], right: ['hava'] };
await q('#setLayoutSave').onclick();
equal(
  'backup saved',
  R.S.settings.layoutBackups.map((y: any) => [y.name, Object.keys(y.v)]),
  [['Çalışma düzeni', ['layout', 'cardWeights', 'closedCards']]],
);
R.S.settings.cardWeights = { takvim: 0.5 };
R.S.settings.layout = { left: ['hava'], middle: ['saat'], right: ['takvim'] };
R.S.settings.sideRatios = { 'a|b': 0.6 };
q('#setLayoutPick').value = '0';
q('#setLayoutLoad').onclick();
await wait(100);
equal(
  'backup applied',
  action && [
    action.ayar.kartBoy,
    action.ayar.yerlesim,
    action.ayar.yanOran,
    action.ayar.yerYedek.map((y: any) => y.ad),
  ],
  [
    { takvim: 2 },
    { sol: ['saat'], orta: ['takvim'], sag: ['hava'] },
    undefined,
    ['Previous layout (automatic)', 'Çalışma düzeni'],
  ],
);
equal('previous layout kept', action?.ayar.yerYedek[0].v.yanOran, { 'a|b': 0.6 });
R.S.settings.layoutBackups = [{ name: 'bozuk' }, null, { name: 'iyi', t: 1, v: {} }];
equal('broken backups are skipped', R.drawPresets().length, 1);
