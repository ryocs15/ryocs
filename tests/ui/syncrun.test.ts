// OneDrive sync while RYOCS runs: newer data on OneDrive is loaded, a conflict is asked only when the window is shown
const { equal, truthy } = RT;
const f = window.fetch;
let answers: string[] = [];
const bodies: any[] = [];
(window as any).fetch = (p: any, o: any) => {
  if (p !== '/api/sync') return f(p, o);
  bodies.push(JSON.parse(o.body));
  const status = answers.shift();
  return Promise.resolve({
    json: async () =>
      status === 'fail' ? { status: 'fail' } : { status: 'ok', data: { status, on: true, folder: 'D:\\OD' } },
  });
};
const asking = () => !!R.$('#ask').open && !!R.$('#ask [data-es="local"]');

answers = ['conflict'];
await R.checkSync(false);
equal('in the tray: a conflict waits for the window', asking(), false);

answers = ['conflict'];
await R.checkSync(true);
truthy('window shown: the conflict is asked', asking());
R.$('#ask [data-close]').click();
await RT.wait(400);

// newer data on OneDrive: it is pulled (the page would reload); here the pull fails, so the data stays as it was
bodies.length = 0;
const before = R.S;
answers = ['remote_newer', 'fail'];
await R.checkSync(false);
equal('newer on OneDrive: asks for it', bodies, [{}, { startup: true }]);
truthy('a failed pull keeps the data', R.S === before);

answers = ['ok'];
bodies.length = 0;
await R.checkSync(true);
equal('in step: one question, nothing else', bodies, [{}]);
(window as any).fetch = f;
