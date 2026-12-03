// lang: tr
// Mail account chips sit inside the scrolling mail list: the selected chip's frame keeps room from the list's edge (it was cut)
const { truthy, wait } = RT;
const f0 = window.fetch;
const v = {
  unread: 3,
  list: [{ id: 'a', account: 'a@x.com', subject: 'Merhaba', from: 'x@y', t: Date.now(), unread: true }],
  accounts: [
    { email: 'a@x.com', main: true, unread: 2 },
    { email: 'b@x.com', unread: 1 },
  ],
};
(window as any).fetch = async (p: any, a: any) =>
  p.startsWith('/api/mail?') ? { json: async () => ({ status: 'ok', data: v }) } : f0(p, a);
for (const x of document.querySelectorAll('dialog[open]')) x.close();
R.setCardOpen('mail', true);
await wait(100);
await R.loadMail(true);
await wait(100);
const l = R.$('#mail').getBoundingClientRect(),
  c = R.$('#mail .mailAccounts [aria-pressed=true]').getBoundingClientRect();
truthy(
  `selected chip has room on top and left (${Math.round(c.top - l.top)}, ${Math.round(c.left - l.left)} px)`,
  c.top - l.top >= 4 && c.left - l.left >= 4,
);
