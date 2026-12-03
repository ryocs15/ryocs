// dil: tr
// Currency card settings: chosen codes, buying/selling, change arrow, gold unit, silver, missing codes
const { esit, dogru, q } = RT;
const xml = (g: any) =>
  `<Tarih_Date Tarih="${g}"><Currency CurrencyCode="USD"><Unit>1</Unit><ForexBuying>40.00</ForexBuying><ForexSelling>40.10</ForexSelling><BanknoteSelling>40.20</BanknoteSelling></Currency>` +
  `<Currency CurrencyCode="EUR"><Unit>1</Unit><ForexBuying>46</ForexBuying><ForexSelling>${g === '18.11.2026' ? '45.00' : '46.00'}</ForexSelling><BanknoteSelling></BanknoteSelling></Currency>` +
  `<Currency CurrencyCode="JPY"><Unit>100</Unit><ForexBuying>25</ForexBuying><ForexSelling>26</ForexSelling><BanknoteSelling>27</BanknoteSelling></Currency></Tarih_Date>`;
const dun = R.parseTcmb(xml('18.11.2026'), 3000, null);
R.set({ rates: R.parseTcmb(xml('19.11.2026'), 3110.35, 40) });
R.rates.dun = dun.k;
R.set({ ratesError: false });
const satir = () =>
  [...document.querySelectorAll('#rates .rateRow')].map((s) => s.textContent.replace(/\s+/g, ' ').trim());
esit('JPY per unit', R.rates.k.JPY.s, 0.26);
R.drawRates();
esit('default: dollar, euro, gold', satir().length, 3);
dogru('euro rose 2.22 %', satir()[1].includes('▲ 2,22%'));
dogru('gram gold = ounce × dollar ÷ 31.1035', satir()[2].includes('₺4.010,00'));
R.S.settings.currencies = 'jpy, eur xyz,JPY';
R.S.settings.rateType = 'buying';
R.drawRates();
esit(
  'typed codes in order, duplicates removed',
  satir().map((s) => s.match(/JPY|EUR|Altın/)?.[0]),
  ['JPY', 'EUR', 'Altın'],
);
dogru('buying JPY', satir()[0].includes('₺0,2500'));
dogru(
  'missing code named, buying in source line',
  q('#ratesFoot').textContent.includes('bulunamadı: XYZ') && q('#ratesFoot').textContent.includes('alış kuru'),
);
R.S.settings.currencies = 'EUR';
R.S.settings.rateType = 'banknote';
R.drawRates();
dogru('empty banknote rate shows a dash', satir()[0].includes('—'));
R.S.settings.rateChange = false;
R.S.settings.goldUnit = 'ounce';
R.S.settings.silverRow = true;
R.S.settings.rateType = '';
R.drawRates();
dogru('no change arrow', !q('#rates .rateDiff'));
dogru(
  'ounce gold and silver',
  satir()[1].includes('₺124.725,04') && satir()[2].startsWith('Gümüş') && satir()[2].includes('₺1.604,00'),
);
// the card settings window lists the new settings
R.cardSettings('kur');
dogru(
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
esit('cross codes', R.rates.w, ['PLN']);
dogru('PLN = 40.10 ÷ 4, marked cross', satir()[0].includes('₺10,03') && satir()[0].includes('çapraz'));
dogru(
  'EUR from TCMB, attribution shown',
  satir()[1].includes('₺46,00') &&
    q('#ratesFoot').textContent.includes('ExchangeRate-API') &&
    q('#ratesFoot').textContent.includes('bulunamadı: XYZ'),
);
