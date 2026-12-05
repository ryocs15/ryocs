// lang: en,tr,pl,es
// The page runs under a strict security policy (only its own scripts, no inline handlers): buttons drawn into cards still work,
// in every language (the translated markup carries the same data- attributes)
const { equal, truthy } = RT;
truthy('the policy is on the page', !!document.querySelector('meta[http-equiv="Content-Security-Policy"]'));
const f = window.fetch,
  asked: string[] = [];
(window as any).fetch = (p: any, o: any) => {
  if (p.startsWith('/api/connect/')) {
    asked.push(p);
    return Promise.resolve({ json: async () => ({ status: 'error' }) });
  }
  return f(p, o);
};
const el = document.createElement('div');
document.body.append(el);
R.connectPrompt(el, { status: 'not_connected' }, 'Spotify', 'spotify');
el.querySelector('button')!.click();
await RT.wait(100);
equal('Reconnect asks the server', asked, ['/api/connect/spotify']);
R.connectPrompt(el, { status: 'no_credentials' }, 'Spotify', 'spotify');
equal(
  'Connect opens the setup of that service',
  el.querySelector<HTMLElement>('[data-setup]')?.dataset.setup,
  'spotify',
);
el.innerHTML = R.retryButton();
truthy('Try again', el.querySelector('[data-retry]'));
el.remove();
(window as any).fetch = f;
