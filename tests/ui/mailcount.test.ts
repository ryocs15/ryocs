// lang: tr
// Gmail card setting: how many emails per account are fetched (5–50, 15 by default); a change refetches with the new count
const { equal, truthy, wait } = RT;
const requests: any = [];
const f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (String(p).startsWith('/api/mail?')) {
    requests.push(p);
    return { json: async () => ({ status: 'ok', data: { unread: 0, list: [], accounts: [] } }) };
  }
  return f0(p, a);
};
R.setCardOpen('mail', true);
await R.loadMail(true);
equal('default 15', requests.at(-1), '/api/mail?n=15');
R.cardSettings('mail');
const x = document.querySelector('dialog[open] input[data-a=mailCount]');
truthy('setting shown', !!x);
equal('shows the default', x.value, '15');
x.value = '30';
x.dispatchEvent(new Event('change', { bubbles: true }));
await wait(50);
equal('saved', R.S.settings.mailCount, 30);
equal('refetched with the new count', requests.at(-1), '/api/mail?n=30');
x.value = '500';
x.dispatchEvent(new Event('change', { bubbles: true }));
await wait(50);
equal('clamped to 50', [x.value, R.S.settings.mailCount], ['50', 50]);
