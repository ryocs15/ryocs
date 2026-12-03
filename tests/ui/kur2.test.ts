// dil: tr
// Currency card 1.1.7: no alert from old cached rates, gold/silver alerts with their unit, gold daily change, converter
const { esit, dogru, q, bek } = RT;
const bild: any = [];
const f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/notify') {
    bild.push(JSON.parse(a.body));
    return { json: async () => ({ status: 'ok' }) };
  }
  return f0(p, a);
};
for (const x of document.querySelectorAll('dialog[open]')) x.close();
R.S.settings.doNotDisturb = false;
R.S.settings.homeCurrency = 'TRY';
R.S.settings.currencies = 'USD, EUR';
R.S.settings.goldUnit = 'gram';
R.S.settings.rateChange = true;
const xml =
  `<Tarih_Date Tarih="20.11.2026"><Currency CurrencyCode="USD"><Unit>1</Unit><ForexBuying>40</ForexBuying><ForexSelling>40</ForexSelling><BanknoteSelling>40</BanknoteSelling></Currency>` +
  `<Currency CurrencyCode="EUR"><Unit>1</Unit><ForexBuying>46</ForexBuying><ForexSelling>46</ForexSelling><BanknoteSelling>46</BanknoteSelling></Currency></Tarih_Date>`;
const taze = () => {
  const v = R.parseTcmb(xml, 3110.35, 40);
  v.mDun = { ons: 3000, ag: 40, usd: 40, b: 'TRY' };
  return v;
};
// an alert is not fired (nor removed) by rates cached long ago
R.S.settings.rateAlarms = { USD: { when: '>', v: 39, base: 'TRY' } };
R.set({ rates: taze() });
R.rates.t = Date.now() - 3 * 864e5;
R.set({ ratesError: false });
bild.length = 0;
R.drawRates();
esit('old cache: no alert, kept', [bild.length, !!R.S.settings.rateAlarms.USD], [0, true]);
R.rates.t = Date.now();
R.drawRates();
esit(
  'fresh rates: alert fires and is removed',
  [bild[0]?.text, !!R.S.settings.rateAlarms.USD],
  ['USD → TRY: ₺40,00 (> ₺39,00)', false],
);
// gold: daily change in TRY, clickable for an alert; the alert keeps its unit
R.set({ rates: taze() });
R.drawRates();
const altin = [...document.querySelectorAll('#rates .rateRow')].find((s) => s.textContent.startsWith('Altın'));
dogru('gold change: ▲ 3,68%', altin.textContent.includes('▲ 3,68%'));
esit('gold row opens the alert menu', altin.dataset.c, 'XAU');
R.set({ askForm: async () => ['4100'] });
await R.editRateAlarm('XAU');
esit('gold alert with unit', R.S.settings.rateAlarms.XAU, { when: '>', v: 4100, base: 'TRY', unit: 'gram' });
R.S.settings.goldUnit = 'ounce';
esit('per ounce: the gram alert does not count', Object.keys(R.rateAlarms()), []);
R.S.settings.goldUnit = 'gram';
R.rates.ons = 3200;
bild.length = 0;
R.drawRates();
esit('gold alert fires', [bild[0]?.title, !!R.S.settings.rateAlarms.XAU], ['Fiyat alarmı', false]);
// converter: 100 USD = 4.000 TL; reversed: 1.000 TL = 25 USD; typing keeps the input
R.S.settings.converterOpen = false;
R.set({ rates: taze() });
R.drawRates();
await bek(20);
dogru('closed by default', q('#rateConvert').hidden);
q('#rateConvertBtn').click();
esit(
  'title button opens it, remembered',
  [q('#rateConvert').hidden, R.S.settings.converterOpen, q('#rateConvertBtn').getAttribute('aria-pressed')],
  [false, true, 'true'],
);
const c = q('#rateConvert');
esit('converter built', c.querySelector('b')?.textContent, '= 4.000');
c.querySelector('select').value = 'EUR';
c.querySelector('select').dispatchEvent(new Event('change', { bubbles: true }));
esit('EUR', c.querySelector('b').textContent, '= 4.600');
const inp = c.querySelector('input');
inp.value = '1000';
inp.dispatchEvent(new Event('input', { bubbles: true }));
c.querySelector('select').value = 'USD';
c.querySelector('select').dispatchEvent(new Event('change', { bubbles: true }));
c.querySelector('[data-swap]').click();
esit(
  'reversed',
  [c.querySelector('b').textContent, c.querySelector('input').value, c.querySelector('select').value],
  ['= 25', '1000', 'USD'],
);
R.drawRates();
esit('redraw keeps the same input', c.querySelector('input') === q('#rateConvert input'), true);
// another home currency since yesterday: no gold change; a missing rate with an alert stays clickable
R.set({ rates: taze() });
R.rates.mDun.b = 'EUR';
R.drawRates();
dogru(
  'gold change hidden after a currency switch',
  ![...document.querySelectorAll('#rates .rateRow')]
    .find((s) => s.textContent.startsWith('Altın'))
    .textContent.includes('%'),
);
R.S.settings.currencies = 'USD, EUR, PLN';
R.S.settings.rateAlarms = { PLN: { when: '>', v: 12, base: 'TRY' } };
R.set({ rates: taze() });
R.rates.k.PLN = { s: 0, a: 0, e: 0 };
R.drawRates();
esit('missing rate with an alert: still clickable', q('#rates [data-c="PLN"]')?.textContent.includes('—'), true);
R.S.settings.rateAlarms = {};
R.drawRates();
esit('missing rate without an alert: not clickable', q('#rates [data-c="PLN"]'), null);
