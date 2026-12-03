// lang: tr
// Breaking news from several outlets: one list newest first, the same story merged with "+n kaynak", a feed's wrong time zone fixed,
// hidden outlets, and the calm "new" dot only on stories that came since you last looked
const { equal, truthy, q, wait } = RT;
const f0 = window.fetch,
  minutesAgo = (m: any) => new Date(Date.now() - m * 6e4);
const rss = (l: any) =>
  `<?xml version="1.0"?><rss><channel>${l.map(([b, u, t]: any) => `<item><title>${b}</title><link>${u}</link><pubDate>${t}</pubDate></item>`).join('')}</channel></rss>`;
// CNN Türk writes Turkish time and labels it GMT: 20 minutes ago in Turkey reads as 3 h ahead
const cnnTime = new Date(Date.now() - 20 * 6e4 + 108e5).toUTCString();
let feed = [
  {
    k: 'TRT Haber',
    x: rss([["Ankara'da 4.5 büyüklüğünde deprem meydana geldi", 'https://trt/1', minutesAgo(10).toUTCString()]]),
  },
  {
    k: 'Sabah',
    x: rss([["Son dakika: Ankara'da 4.5 büyüklüğünde deprem", 'https://sabah/1', minutesAgo(5).toUTCString()]]),
  },
  { k: 'CNN Türk', x: rss([['Merkez Bankası faiz kararını açıkladı', 'https://cnn/1', cnnTime]]) },
  {
    k: 'Sözcü',
    x: rss([
      [
        'Galatasaray yeni transferini duyurdu',
        'https://sozcu/1',
        minutesAgo(2).toUTCString().replace('GMT', '&#x2B;0000'),
      ],
    ]),
  },
];
let reply = () => ({ status: 'ok', data: feed });
(window as any).fetch = async (p: any, a: any) =>
  p === '/api/news' && JSON.parse(a.body).category === 'sondakika' ? { json: async () => reply() } : f0(p, a);
for (const x of document.querySelectorAll('dialog[open]')) x.close();
R.set({ seenNews: {} });
try {
  localStorage.removeItem('hbGorulen');
} catch {}
R.S.settings.newsCategory = 'sondakika';
R.S.settings.hiddenSources = [];
R.S.settings.hiddenWords = '';
R.setCardOpen('haber', true);
await wait(50);
await R.loadNews(true);
await wait(30);
const rows = () =>
  [...q('#newsList').querySelectorAll('.feedItem')].map(
    (b) => b.querySelector('b').textContent + ' | ' + b.querySelector('small').textContent.split(' · ')[0],
  );
const dotted = () =>
  [...q('#newsList').querySelectorAll('.feedItem')]
    .filter((b) => b.querySelector('.feedDot'))
    .map((b) => b.querySelector('b').textContent);
equal('merged, newest first', rows(), [
  'Galatasaray yeni transferini duyurdu | Sözcü',
  "Ankara'da 4.5 büyüklüğünde deprem meydana geldi | TRT Haber +1 kaynak",
  'Merkez Bankası faiz kararını açıkladı | CNN Türk',
]);
truthy(
  'wrong time zone fixed: 20 min ago, not in the future',
  Math.abs(Date.parse(R.newsByCategory.sondakika[2].t) - (Date.now() - 20 * 6e4)) < 6e4,
);
truthy('source count under the card', q('#newsFoot').textContent.startsWith('4 kaynak'));
equal('first load: no dots', dotted(), []);

// a new story arrives: only it gets the dot; the next refresh takes it away
feed = [
  ...feed,
  {
    k: 'Milliyet',
    x: rss([['İstanbul Boğazı gemi trafiğine kapatıldı', 'https://milliyet/1', minutesAgo(1).toUTCString()]]),
  },
];
await R.loadNews(true);
await wait(30);
equal('only the new story has a dot', dotted(), ['İstanbul Boğazı gemi trafiğine kapatıldı']);
await R.loadNews(true);
await wait(30);
equal('seen: dot gone on the next refresh', dotted(), []);

// while the window is hidden new stories keep their dot until you have looked
R.set({ windowHidden: true });
feed = [
  ...feed,
  {
    k: 'Habertürk',
    x: rss([['Meteoroloji fırtına uyarısı yaptı', 'https://haberturk/1', minutesAgo(0.5).toUTCString()]]),
  },
];
await R.loadNews(true);
await wait(30);
R.set({ windowHidden: false });
R.trackSeen(R.newsCategory());
R.drawNews();
equal('came while hidden: still new', dotted(), ['Meteoroloji fırtına uyarısı yaptı']);

// a hidden outlet: the merged story shows the next outlet; the menu offers the other outlets
const quake = () => [...q('#newsList').querySelectorAll('.feedItem')].find((b) => b.textContent.includes('deprem'));
quake().dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 10, clientY: 10 }));
await wait(30);
truthy(
  'open at the other outlet',
  [...q('#menu').querySelectorAll('button')].some((b) => b.textContent === 'Kaynakta aç: Sabah'),
);
q('#menu').hidePopover();
R.S.settings.hiddenSources = ['TRT Haber'];
R.drawNews();
equal('hidden outlet: next one shows', quake().querySelector('small').textContent.split(' · ')[0], 'Sabah');
R.S.settings.hiddenSources = [];

// different stories are not merged; all feeds failing shows the error, the last list stays
equal(
  'common words do not merge stories',
  R.mergeNews([
    { b: 'Bakan için yeni karar sonra açıklandı', l: 'a', k: 'A', t: minutesAgo(1).toISOString() },
    { b: 'Takım için yeni teknik direktör sonra geliyor', l: 'b', k: 'B', t: minutesAgo(2).toISOString() },
  ]).length,
  2,
);
equal(
  'different stories stay apart',
  R.mergeNews([
    { b: 'Ankara deprem sarsıldı', l: 'a', k: 'A', t: minutesAgo(1).toISOString() },
    { b: 'Ankara trafik kazası oldu', l: 'b', k: 'B', t: minutesAgo(2).toISOString() },
  ]).length,
  2,
);
reply = (() => ({ status: 'No internet connection' })) as any;
await R.loadNews(true);
await wait(30);
truthy(
  'error: the last list stays',
  q('#newsList').querySelectorAll('.feedItem').length >= 4 && q('#newsFoot').textContent.includes('yenilenemedi'),
);
(window as any).fetch = f0;
R.S.settings.newsCategory = 'gundem';
