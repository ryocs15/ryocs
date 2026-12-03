// lang: tr
// Next 7 days lists only days with events; an empty week shows no block
const { equal } = RT;
const today = R.dayStr(new Date());
R.set({
  upcoming: [{ start: { date: today }, end: { date: R.dayStr(new Date(Date.now() + 864e5)) }, summary: 'Toplantı' }],
});
R.drawCalendarExtra();
equal(
  'only the day with an event',
  [...document.querySelectorAll('#calendarExtra .next7>div')].map((d) => d.textContent),
  ['BugünToplantı'],
);
R.set({ upcoming: [{ start: { date: '2000-01-01' }, end: { date: '2000-01-02' }, summary: 'Eski' }] });
R.drawCalendarExtra();
equal('empty week: no block', document.querySelector('#calendarExtra')?.innerHTML, '');
// Quick links show the site icon when one is known, otherwise the letter
R.S.links = [
  { name: 'GitHub', url: 'https://github.com/x' },
  { name: 'Kitap', url: 'https://ornek.test' },
];
R.set({ FAVICONS: { 'github.com': { v: 'data:image/png;base64,iVBORw0KGgo=', t: Date.now() } } });
R.drawLinks();
equal(
  'icon and letter',
  [...document.querySelectorAll('#links [data-l]:not([data-l="+"])')].map((b) => [
    !!b.querySelector('img'),
    b.querySelector('span').textContent,
  ]),
  [
    [true, 'G'],
    [false, 'K'],
  ],
);
await RT.wait(100);
RT.truthy('unknown host was asked once and remembered as failed', R.FAVICONS['ornek.test']?.v === '');
// A timed event ending at 00:00 stays on its own day; an all-day event still ends the day before its end date
equal(
  'ends at midnight',
  [
    R.eventDays({ start: { dateTime: '2026-11-20T22:00:00' }, end: { dateTime: '2026-11-21T00:00:00' } }),
    R.eventDays({ start: { date: '2026-11-20' }, end: { date: '2026-11-22' } }),
  ],
  [['2026-11-20'], ['2026-11-20', '2026-11-21']],
);
// Currency: silver and world rates are asked for only when the card shows them; every request carries the window key
{
  const f = window.fetch,
    paths: any = [];
  (window as any).fetch = (p: any, o: any) => {
    paths.push([p, o?.headers?.['X-Ryocs']]);
    return f(p, o);
  };
  R.setCardOpen('kur', true);
  R.S.settings.homeCurrency = 'TRY';
  R.S.settings.silverRow = true;
  {
    const f1 = window.fetch;
    (window as any).fetch = async (p: any, o: any) =>
      p.startsWith('/api/rates')
        ? {
            json: async () => ({
              status: 'ok',
              data: {
                tcmb: '<T Tarih="18.11.2026"><Currency CurrencyCode="USD"><Unit>1</Unit><ForexSelling>40</ForexSelling></Currency></T>',
                gold: 3000,
                silver: 41,
                world: { PLN: 4 },
              },
            }),
          }
        : f1(p, o);
    R.set({ rates: null });
    await R.loadRates(true);
    equal(
      'rates, gold, silver and cross rates',
      [R.rates?.k.USD.s, R.rates?.ons, R.rates?.ag, R.rates?.w],
      [40, 3000, 41, ['PLN']],
    );
    (window as any).fetch = f1;
  }
  R.S.settings.silverRow = false;
  R.S.settings.homeCurrency = '';
  const xml =
    '<T Tarih="19.11.2026"><Currency CurrencyCode="USD"><Unit>1</Unit><ForexSelling>40</ForexSelling></Currency><Currency CurrencyCode="EUR"><Unit>1</Unit><ForexSelling>46</ForexSelling></Currency></T>';
  R.set({ rates: null });
  await R.loadRates(true); // nothing fetched yet: world rates too
  R.set({ rates: R.parseTcmb(xml, 3000, null, { PLN: 4 }) });
  R.S.settings.currencies = 'USD, EUR';
  R.S.settings.silverRow = false;
  await R.loadRates(true); // both in the TCMB feed
  R.S.settings.currencies = 'USD, BGN';
  R.S.settings.silverRow = true;
  await R.loadRates(true); // BGN is not in the feed (TCMB dropped it): world rates
  R.S.settings.currencies = 'PLN';
  R.S.settings.silverRow = false;
  await R.loadRates(true);
  (window as any).fetch = f; // PLN came as a cross rate last time: still needed
  equal(
    'only what is shown',
    paths
      .filter(([p]: any) => p.startsWith('/api/rates'))
      .map(([p]: any) => p)
      .slice(-4),
    [
      '/api/rates?silver=0&world=1',
      '/api/rates?silver=0&world=0',
      '/api/rates?silver=1&world=1',
      '/api/rates?silver=0&world=1',
    ],
  );
  equal(
    'key header sent',
    paths.every(([, h]: any) => h === ''),
    true,
  );
} // no key in the test page (no Rust window), but the header is always set
// The focus timer is kept in localStorage; a round that ended while RYOCS was closed counts on its own day, without starting the next one
{
  const g = R.dayStr(new Date(Date.now() - 864e5)),
    once = R.S.focusDays[g] || 0;
  R.set({ focusRound: { mod: 'calisma', kalan: 0, bitis: Date.now() - 864e5 } });
  R.S.settings.focusAuto = true;
  R.drawFocus();
  equal(
    'round counted on the day it ended, next one not started',
    [R.S.focusDays[g] - once, R.focusRound.mod, R.focusRound.bitis],
    [1, 'mola', 0],
  );
  equal('stored', JSON.parse(localStorage.odakO), { mod: 'mola', kalan: R.focusSeconds('mola'), bitis: 0 });
}
