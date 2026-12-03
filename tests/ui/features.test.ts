// dil: en
// Second clock cities, focus labels and note, update check (v0.4 features)
const { esit, dogru, q, bek } = RT;
const f0 = window.fetch;
let acilan = null;
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/update')
    return { json: async () => ({ status: 'ok', data: { version: '0.4.2', latest: '0.5.0', newer: true } }) };
  if (p === '/api/open') {
    acilan = JSON.parse(a.body).url;
    return { json: async () => ({ status: 'ok' }) };
  }
  if (p === '/api/state' && a?.method === 'POST') return { json: async () => ({ status: 'ok' }) };
  return f0(p, a);
};

// second clock: every zone must be known to the browser (an unknown one would throw every second)
esit('second clock: number of choices', Object.keys(R.SECOND_CLOCKS).length, 37);
let bilinmeyen = [];
for (const z of Object.keys(R.SECOND_CLOCKS))
  if (z)
    try {
      R.timeInZone(z, new Date());
    } catch {
      bilinmeyen.push(z);
    }
esit('second clock: all zones known', bilinmeyen, []);
R.S.settings.secondClock = 'Asia/Tokyo';
R.set({ topbarLast: '' });
R.drawTopbar();
dogru('second clock shows Tokyo', q('#clockTime2').textContent.startsWith('Tokyo '));

// focus: own labels and the "working on" note
esit('focus: default label', q('#focusMode').textContent, 'Work');
R.S.settings.workLabel = 'Study';
R.S.settings.breakLabel = 'Tea';
R.drawFocus();
esit('focus: own label', q('#focusMode').textContent, 'Study');
esit(
  'focus: note placeholder',
  [q('#focusWhat').textContent, q('#focusWhat').classList.contains('empty')],
  ['+ What are you working on?', true],
);
R.S.settings.focusTask = 'Math homework';
R.drawFocus();
esit(
  'focus: note shown',
  [q('#focusWhat').textContent, q('#focusWhat').classList.contains('empty')],
  ['Math homework', false],
);
esit(
  'focus: round end texts',
  [R.focusText('mola'), R.focusText('calisma')],
  ['Study done (Math homework). Tea: 5 min.', 'Tea over. Next: Study (Math homework).'],
);
R.S.settings.workLabel = '   ';
R.drawFocus();
esit('focus: blank label falls back', q('#focusMode').textContent, 'Work');

// update check
await R.checkUpdate(true);
esit(
  'update: settings row',
  [q('#setUpdateStatus').textContent, q('#setUpdateBtn').textContent],
  ['new version available: 0.5.0', 'Update'],
);
dogru('update: toast', q('#toast').textContent.startsWith('A new version is available: RYOCS 0.5.0'));
q('#setUpdateBtn').click();
await bek(50);
esit('update: one click installs in the app, no web page', acilan, null);
