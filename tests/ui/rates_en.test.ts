// dil: en
// English currency card (ECB, per euro): values in dollars, USD in the list skipped, gold in ounces by default
const { esit, dogru } = RT;
R.set({
  rates: R.parseEcb(
    '<e><Cube><Cube time="2026-11-19"><Cube currency="USD" rate="1.10"/><Cube currency="GBP" rate="0.88"/><Cube currency="JPY" rate="165"/></Cube></Cube></e>',
    4000,
    null,
  ),
});
R.set({ ratesError: false });
const satir = () =>
  [...document.querySelectorAll('#rates .rateRow')].map((s) => s.textContent.replace(/\s+/g, ' ').trim());
R.S.settings.currencies = 'USD, EUR, GBP, JPY';
R.drawRates();
esit('rows', satir().length, 4);
dogru('EUR and GBP in dollars', satir()[0].includes('$1.1000') && satir()[1].includes('$1.2500'));
dogru(
  'JPY and gold',
  satir()[2].includes('$0.006667') && satir()[3].includes('$4,000.00') && satir()[3].includes('ounce'),
);
R.set({
  rates: R.parseEcb(
    '<e><Cube><Cube time="2026-11-19"><Cube currency="USD" rate="1.10"/></Cube></Cube></e>',
    4000,
    null,
    {
      USD: 1,
      PLN: 4,
    },
  ),
});
R.S.settings.currencies = 'PLN';
R.drawRates();
dogru('PLN cross: 1 ÷ 4 dollars', satir()[0].includes('$0.2500') && satir()[0].includes('cross'));
// any home currency: values are converted into it, gold too; TRY home switches to the TCMB source
R.set({
  rates: R.parseEcb(
    '<e><Cube><Cube time="2026-11-19"><Cube currency="USD" rate="1.10"/><Cube currency="GBP" rate="0.88"/></Cube></Cube></e>',
    4000,
    null,
    { USD: 1, PLN: 4 },
  ),
});
R.S.settings.homeCurrency = 'pln';
R.S.settings.currencies = 'EUR, USD, PLN';
R.drawRates();
dogru(
  'EUR in PLN = 4.4, USD in PLN = 4, PLN itself skipped',
  satir().length === 3 &&
    satir()[0].includes('EUR → PLN') &&
    satir()[0].includes('4.4000') &&
    satir()[1].includes('4.0000'),
);
dogru('gold in PLN (ounce)', satir()[2].includes('16,000.00'));
R.S.settings.homeCurrency = 'XXX';
R.drawRates();
dogru('unknown home currency', RT.q('#rates').textContent.includes('Home currency not found: XXX'));
R.S.settings.homeCurrency = 'TRY';
R.drawRates();
dogru('TRY home waits for TCMB rates', RT.q('#rates').textContent.includes('Loading'));
esit(
  'defaults from the country (US)',
  [R.DEFAULT_HOME, R.DEFAULT_GOLD_UNIT, R.defaultCodes('USD'), R.defaultCodes('EUR')],
  ['USD', 'ounce', ['EUR', 'GBP'], ['USD', 'GBP']],
);
