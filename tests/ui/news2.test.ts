// lang: tr
// News: save for later, copy link, mark all read, a clear message when filters hide everything, damaged saved entries
const { equal, truthy, q, wait } = RT;
const opened: any = [];
const f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/open') {
    opened.push(JSON.parse(a.body).url);
    return { json: async () => ({ status: 'ok' }) };
  }
  return f0(p, a);
};
for (const x of document.querySelectorAll('dialog[open]')) x.close();
const k = R.newsCategory();
R.newsByCategory[k] = [
  { b: 'Birinci haber', l: 'https://ornek.com/1', k: 'Kaynak A', t: '' },
  { b: 'İkinci haber', l: 'https://ornek.com/2', k: 'Kaynak B', t: '' },
];
R.S.savedNews = [];
R.S.settings.hiddenSources = [];
R.S.settings.hiddenWords = '';
R.drawNews();
const pick = (t: any) => [...q('#menu').querySelectorAll('button')].find((b) => b.textContent === t);
q('#newsList [data-h="0"]').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 10, clientY: 10 }));
await wait(30);
equal(
  'story menu',
  [...q('#menu').querySelectorAll('button')].map((b) => b.textContent),
  ['Sonra oku', 'Bağlantıyı kopyala', 'Kaynak A haberlerini gizle', 'Kart'],
);
pick('Sonra oku').click();
equal(
  'saved',
  R.S.savedNews.map((x: any) => [x.title, x.link]),
  [['Birinci haber', 'https://ornek.com/1']],
);
R.newsMenu(10, 10, R.newsByCategory[k][0]);
await wait(20);
truthy('saved: remove offered', !!pick('Kaydedilenlerden çıkar'));
truthy('saved list reachable from a story', !!pick('Sonra okunacaklar (1)…'));
q('#menu').hidePopover();
{
  const s0 = R.S.savedNews;
  R.S.savedNews = [];
  let h = '';
  try {
    R.newsMenu(10, 10, { b: 'x', l: '', k: '' });
  } catch (e) {
    h = String(e);
  }
  equal('nothing to offer: no menu, no error', h, '');
  R.S.savedNews = s0;
}
R.savedNewsWindow();
await wait(30);
q('#ask [data-ka="0"]').click();
equal('opened from the saved list', opened, ['https://ornek.com/1']);
q('#ask [data-ks="0"]').click();
await wait(30);
equal('removed from the saved list', R.S.savedNews, []);
for (const x of document.querySelectorAll('dialog[open]')) x.close();
// mark all read
R.set({ readNews: [] });
R.markAllRead();
equal(
  'all read',
  [...q('#newsList').querySelectorAll('.feedItem')].map((b) => b.classList.contains('read')),
  [true, true],
);
// filters hide everything: the message says so
R.S.settings.hiddenWords = 'haber';
R.drawNews();
equal(
  'all filtered: explained',
  q('#newsList').textContent,
  '2 haberin hepsi gizlenen kaynaklara ya da kelimelere takıldı.',
);
R.S.settings.hiddenWords = '';
// damaged saved entries are dropped when the data is loaded
equal(
  'damaged entries dropped',
  R.normal(R.fromStored({ haberKayit: [null, { l: 1 }, { b: 'x', l: 'https://a' }, 'x'] })).savedNews,
  [{ title: 'x', link: 'https://a' }],
);
