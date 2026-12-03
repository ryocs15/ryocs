// lang: tr
// Currency card settings: chosen codes, buying/selling, change arrow, gold unit, silver, missing codes
const { equal, truthy, q } = RT;
const xml = (g: any) =>
  `<Tarih_Date Tarih="${g}"><Currency CurrencyCode="USD"><Unit>1</Unit><ForexBuying>40.00</ForexBuying><ForexSelling>40.10</ForexSelling><BanknoteSelling>40.20</BanknoteSelling></Currency>` +
  `<Currency CurrencyCode="EUR"><Unit>1</Unit><ForexBuying>46</ForexBuying><ForexSelling>${g === '18.11.2026' ? '45.00' : '46.00'}</ForexSelling><BanknoteSelling></BanknoteSelling></Currency>` +
  `<Currency CurrencyCode="JPY"><Unit>100</Unit><ForexBuying>25</ForexBuying><ForexSelling>26</ForexSelling><BanknoteSelling>27</BanknoteSelling></Currency></Tarih_Date>`;
const yesterday = R.parseTcmb(xml('18.11.2026'), 3000, null);
R.set({ rates: R.parseTcmb(xml('19.11.2026'), 3110.35, 40) });
R.rates.dun = yesterday.k;
R.set({ ratesError: false });
const rows = () =>
  [...document.querySelectorAll('#rates .rateRow')].map((s) => s.textContent.replace(/\s+/g, ' ').trim());
equal('JPY per unit', R.rates.k.JPY.s, 0.26);
R.drawRates();
equal('default: dollar, euro, gold', rows().length, 3);
truthy('euro rose 2.22 %', rows()[1].includes('▲ 2,22%'));
truthy('gram gold = ounce × dollar ÷ 31.1035', rows()[2].includes('₺4.010,00'));
R.S.settings.currencies = 'jpy, eur xyz,JPY';
R.S.settings.rateType = 'buying';
R.drawRates();
equal(
  'typed codes in order, duplicates removed',
  rows().map((s) => s.match(/JPY|EUR|Altın/)?.[0]),
  ['JPY', 'EUR', 'Altın'],
);
truthy('buying JPY', rows()[0].includes('₺0,2500'));
truthy(
  'missing code named, buying in source line',
  q('#ratesFoot').textContent.includes('bulunamadı: XYZ') && q('#ratesFoot').textContent.includes('alış kuru'),
);
R.S.settings.currencies = 'EUR';
R.S.settings.rateType = 'banknote';
R.drawRates();
truthy('empty banknote rate shows a dash', rows()[0].includes('—'));
R.S.settings.rateChange = false;
R.S.settings.goldUnit = 'ounce';
R.S.settings.silverRow = true;
R.S.settings.rateType = '';
R.drawRates();
truthy('no change arrow', !q('#rates .rateDiff'));
truthy(
  'ounce gold and silver',
  rows()[1].includes('₺124.725,04') && rows()[2].startsWith('Gümüş') && rows()[2].includes('₺1.604,00'),
);
// the card settings window lists the new settings
R.cardSettings('kur');
truthy(
  'settings window',
  ['currencies', 'rateType', 'goldUnit', 'silverRow', 'rateChange'].every((k) => q(`.inner [data-a="${k}"]`)) &&
    !!q('.inner [data-g="altin"]'),
);
// codes TCMB lacks come from world rates per dollar; the feed's own value wins; bad entries are ignored
R.set({
  rates: R.parseTcmb(xml('19.11.2026'), 3110.35, 40, { USD: 1, PLN: 4, EUR: 2, TRY: 50, pln: 9, XYZ: -1, '<b>': 3 }),
});
R.set({ ratesError: false });
R.S.settings.currencies = 'PLN, EUR, XYZ';
R.drawRates();
equal('cross codes', R.rates.w, ['PLN']);
truthy('PLN = 40.10 ÷ 4, marked cross', rows()[0].includes('₺10,03') && rows()[0].includes('çapraz'));
truthy(
  'EUR from TCMB, attribution shown',
  rows()[1].includes('₺46,00') &&
    q('#ratesFoot').textContent.includes('ExchangeRate-API') &&
    q('#ratesFoot').textContent.includes('bulunamadı: XYZ'),
);
