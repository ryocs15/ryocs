import { $, OFFLINE, ICONS, SVG, offlineHtml, api, esc, retryButton, toast } from './core';
import { showMenu } from './menu';
import { openWindow } from './dialog';
import { menuGroup, cardSubmenu } from './clock';
import { isHidden } from './visibility';
import { NEWS_CATEGORIES } from './cardoptions';
import { setHtml } from './extras';
import { setting, S, save } from './state';
import { playTransition, rowsOut, markNewRows } from './tasks';
import { timeAgo } from './apps';
import { markOverflow } from './links';
import { cardOpen } from './cards';
import { setters } from './test';
import type { MenuEntry, MenuItem } from './types';
export const categoryHidden = (v: string) => (setting('hiddenParts')?.haber || []).includes('k' + v);
export const newsCategory = () => {
  const v0 = LANG === 'tr' ? 'gundem' : LANG + '_top',
    k = setting('newsCategory') ?? v0;
  return NEWS_CATEGORIES[k] && !categoryHidden(k)
    ? k
    : Object.keys(NEWS_CATEGORIES).find((v) => !categoryHidden(v)) || v0;
};
export const isRss = (k: string) => k === 'sondakika' || /^(en|es|pl)_/.test(k),
  newsSource = (k: string) =>
    k === 'sondakika'
      ? sourceCount
        ? sourceCount + Ln(' sources', sourceCount, ' source')
        : L('Breaking news sources')
      : k.startsWith('en_')
        ? 'BBC News'
        : k.startsWith('es_')
          ? 'El País'
          : k.startsWith('pl_')
            ? 'Polsat News'
            : 'Bundle'; // if the selected tab was hidden, the first visible one
export interface News {
  o?: string;
  b: string;
  l: string;
  k: string;
  lg: string;
  g: string;
  t: string;
  d?: { k: string; l: string; t: string }[];
}
export let newsByCategory: Record<string, News[]> = {},
  newsTime: Record<string, number> = {},
  newsError: Record<string, boolean> = {},
  readNews: string[] = [],
  sourceCount = 0;
try {
  newsTime = JSON.parse(localStorage[STORAGE.newsTimes] || '{}');
  readNews = JSON.parse(localStorage[STORAGE.readNews] || '[]');
} catch {}
// publication time in ms; a feed that writes Turkish time but labels it GMT (CNN Türk) lands in the future: taken back 3 hours
export function newsTimeText(t: unknown) {
  let v = Date.parse(t as string);
  if (isNaN(v))
    v = Date.parse(
      String(t)
        .replace(/\s+Z$/, ' GMT')
        .replace(/\s{2,}/g, ' '),
    );
  if (isNaN(v)) return 0;
  return v > Date.now() + 3e5 ? v - 108e5 : v;
}
export const parseRss = (s: string, source = 'TRT Haber'): News[] =>
  [...new DOMParser().parseFromString(s, 'text/xml').querySelectorAll('item')].map((i) => {
    const g = (n: string) => i.querySelector(n)?.textContent!.trim() || '';
    const z = newsTimeText(g('pubDate'));
    return {
      b: g('title'),
      l: g('link'),
      k: source,
      lg: '',
      g: g('imageUrl') || i.getElementsByTagName('media:thumbnail')[0]?.getAttribute('url') || '',
      t: z ? new Date(z).toISOString() : '',
      o: g('description').slice(0, 300),
    };
  });
// Same story from several outlets: the words of 4+ letters of the two headlines, at least half of the shorter one's (and at least 2)
// in common, published within 3 hours. The first outlet stays as the row, the others go to d: [{k, l, t}].
export const STOP_WORDS = new Set([
  'için',
  'olarak',
  'sonra',
  'kadar',
  'daha',
  'gibi',
  'değil',
  'oldu',
  'yeni',
  'büyük',
  'önce',
  'ilgili',
  'yaptı',
  'dedi',
  'geldi',
]); // in almost every headline
export const newsWords = (b: string) =>
  new Set(
    trLower(b)
      .replace(/son dakika|flaş|haberi|açıklama/g, ' ')
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !STOP_WORDS.has(w)),
  );
export function mergeNews(l: News[]) {
  const groups: { x: News & { d: { k: string; l: string; t: string }[] }; w: Set<string>; z: number }[] = [];
  for (const x of [...l].sort((a, b) => (newsTimeText(a.t) || 0) - (newsTimeText(b.t) || 0))) {
    const w = newsWords(x.b),
      t = newsTimeText(x.t);
    const g =
      w.size >= 2 &&
      groups.find((g) => {
        if (Math.abs((g.z || t) - t) > 108e5) return false;
        let o = 0;
        for (const k of w) if (g.w.has(k)) o++;
        return o >= 2 && o >= Math.min(w.size, g.w.size) / 2;
      });
    if (!g) {
      groups.push({ x: { ...x, d: [] }, w, z: t });
      continue;
    }
    if (g.x.k !== x.k && !g.x.d.some((y) => y.k === x.k)) g.x.d.push({ k: x.k, l: x.l, t: x.t });
  }
  return groups.map((g) => g.x);
}
// what a row shows once hidden sources are left out: the first outlet that is not hidden; null if all are
export function showNewsItem(x: News, hidden: string[]) {
  const l = [x, ...(x.d || [])].filter((y) => !hidden.includes(y.k));
  return l.length ? { ...x, k: l[0].k, l: l[0].l, d: l.slice(1) } : null;
}
// "New" dot: a story counts as seen once it was on screen while the window was visible; that is taken into account on the next
// refresh (or when the window comes back), so the dot stays for that look. seenNews: {category: seen links (500)}, pendingSeen: shown, not yet counted.
export let seenNews: Record<string, string[]> = {};
export const pendingSeen: Record<string, Set<string>> = {};
try {
  seenNews = JSON.parse(localStorage[STORAGE.seenNews] || '{}') || {};
} catch {}
export const saveSeenNews = () => {
  try {
    localStorage[STORAGE.seenNews] = JSON.stringify(seenNews);
  } catch {}
};
export function trackSeen(k: string) {
  const b = pendingSeen[k];
  if (!b?.size) return;
  seenNews[k] = [...b, ...(seenNews[k] || []).filter((u) => !b.has(u))].slice(0, 500);
  pendingSeen[k] = new Set();
  saveSeenNews();
}
export async function loadNews(force?: boolean) {
  if (!S || !cardOpen('haber')) return;
  const k = newsCategory(); // no request for a closed card
  for (const b of $('#newsTabs').children as HTMLCollectionOf<HTMLElement>)
    b.setAttribute('aria-pressed', b.dataset.v === k);
  if (!newsByCategory[k])
    try {
      const o = JSON.parse(localStorage[STORAGE.news + k] || 'null');
      if (o) newsByCategory[k] = o;
    } catch {}
  if (newsByCategory[k]) drawNews();
  else setHtml('#newsList', L('<p class="m loading">Loading news…</p>'));
  if (!force && Date.now() - (newsTime[k] || 0) < (k === 'sondakika' ? 18e4 : 9e5)) return; // breaking news 3 min, the others 15 min
  $('#newsRefresh').classList.add('spin');
  const r = await api('/api/news', { category: k });
  $('#newsRefresh').classList.remove('spin');
  if (k !== newsCategory()) return; // the category changed in the meantime
  const l = (
    r.status !== 'ok'
      ? null
      : k === 'sondakika'
        ? Array.isArray(r.data) &&
          ((sourceCount = r.data.length),
          mergeNews(r.data.flatMap((f) => (typeof f?.x === 'string' ? parseRss(f.x, String(f.k || '')) : []))))
        : isRss(k)
          ? typeof r.data === 'string' && parseRss(r.data, newsSource(k))
          : // why any: raw feed entries from the server (title, link, channelName, ... vary by source)
            Array.isArray(r.data) &&
            r.data.map((x: any) => ({
              b: String(x.title || ''),
              l: String(x.link || ''),
              k: String(x.channelName || x.channel_name || ''),
              lg: x.channel_logo_src || '',
              g: x.imageLink || '',
              t: /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?$/.test(x.pubDate) ? x.pubDate + 'Z' : x.pubDate || '',
            }))
  ) as News[] | null;
  newsError[k] = !l?.length;
  if (l?.length) {
    const timeOf = (x: News) => Date.parse(x.t) || 0;
    l.sort((a, b) => timeOf(b) - timeOf(a));
    trackSeen(k); // what was on screen until now counts as seen: only what arrived since gets the dot
    newsTime[k] = Date.now();
    newsByCategory[k] = l.slice(0, 30);
    try {
      localStorage[STORAGE.news + k] = JSON.stringify(newsByCategory[k]);
      localStorage[STORAGE.newsTimes] = JSON.stringify(newsTime);
    } catch {}
  } else if (!newsByCategory[k])
    return setHtml(
      '#newsList',
      r.status === OFFLINE
        ? offlineHtml()
        : `${L('<p class="m">Could not load the news. ')}${newsSource(k)}${L(' feed may have changed.</p>')}${retryButton()}`,
    );
  drawNews();
}
// tr-TR lowercasing: İ→i, I→ı; "MAGAZİN" matches "magazin"
export const trLower = (s: unknown) => String(s).toLocaleLowerCase(LOC);
export const mutedWords = () =>
  trLower(setting('hiddenWords') || '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
export function drawNews() {
  const k = newsCategory(),
    l = newsByCategory[k],
    hidden = setting('hiddenSources') || [],
    words = mutedWords();
  $('#newsFoot').textContent =
    newsSource(k) +
    (newsTime[k] ? ' · ' + Lf('updated {0}', timeAgo(newsTime[k])) : '') +
    (newsError[k] && newsByCategory[k] ? L(' · could not refresh') : '');
  if (!l) return;
  if (!seenNews[k]) {
    seenNews[k] = l.map((x) => x.l).slice(0, 500);
    saveSeenNews();
  } // first time in this category: nothing is "new"
  const seen = new Set(seenNews[k]);
  if (!isHidden()) pendingSeen[k] = new Set(l.map((x) => x.l));
  setHtml(
    '#newsList',
    l
      .map((y, i) => {
        const x = showNewsItem(y, hidden);
        if (!x) return '';
        if (words.length) {
          const m = trLower(x.b + ' ' + (x.o || ''));
          if (words.some((w) => m.includes(w))) return '';
        }
        const t = x.t ? new Date(x.t).getTime() : 0;
        return (
          `<button class="feedItem${readNews.includes(x.l) ? ' read' : ''}" data-h="${i}" title="${esc(x.b)} — ${esc([x.k, ...x.d.map((d) => d.k)].join(', '))}">` +
          (x.lg ? `<img class="feedLogo" src="${esc(x.lg)}" alt="" loading="lazy">` : '') +
          `<span><b>${seen.has(y.l) ? '' : `<i class="feedDot" role="img" aria-label="${L('new')}"></i>`}${esc(x.b)}</b><small>${esc(x.k)}${x.d.length ? ' +' + x.d.length + (x.d.length > 1 ? Ln(' sources', x.d.length, ' source') : L(' source')) : ''}${t ? ' · ' + timeAgo(t) : ''}</small></span>` +
          (x.g ? `<img class="feedImage" src="${esc(x.g)}" alt="" loading="lazy">` : '') +
          '</button>'
        );
      })
      .join('') ||
      (l.length
        ? `<p class="m">${l.length}${L(' stories are all hidden by your sources or words.')}</p>`
        : L('<p class="m">No news in this category.</p>')),
  );
  markNewRows(
    'haber:' + k,
    [...$('#newsList').querySelectorAll<HTMLElement>('[data-h]')].map((b): [HTMLElement, string] => [
      b,
      l[+b.dataset.h!].l,
    ]),
  );
}
// Saved for later: S.savedNews = [{title,link,source,t}] (newest first, at most 50); read from the card's menu
export const isSaved = (x: { l: string }) => (S.savedNews || []).some((y) => y.link === x.l);
export function newsMenu(x: number, y: number, h: News) {
  const ok = /^https?:\/\//i.test(h.l);
  if (!ok && !h.k && !S.savedNews?.length) return; // nothing to offer: no empty menu
  showMenu(
    x,
    y,
    (
      [
        ok
          ? [
              isSaved(h) ? L('Remove from saved') : L('Save for later'),
              () => {
                S.savedNews = isSaved(h)
                  ? S.savedNews.filter((y) => y.link !== h.l)
                  : [{ title: h.b.slice(0, 300), link: h.l, source: h.k, t: Date.now() }, ...(S.savedNews || [])].slice(
                      0,
                      50,
                    );
                save();
                toast(isSaved(h) ? L('Saved for later@done') : L('Removed from saved'));
              },
            ]
          : 0,
        ok
          ? [
              L('Copy link'),
              () =>
                navigator.clipboard.writeText(h.l).then(
                  () => toast(L('Link copied')),
                  () => toast(L('Could not copy')),
                ),
            ]
          : 0,
        ...sourceItems(h),
        h.k ? null : 0,
        h.k ? [h.k + L(' – hide its news'), () => hideSource(h.k)] : 0,
        S.savedNews?.length ? null : 0,
        S.savedNews?.length ? [L('Saved for later') + ` (${S.savedNews.length})…`, savedNewsWindow] : 0,
        null,
        cardSubmenu('haber'),
      ] as MenuEntry[]
    ).filter((o) => o !== 0),
  );
}
// "Open at <source>": up to 2 flat, 3+ in a submenu so the menu stays short
export function sourceItems(h: News): MenuEntry[] {
  const k = (h.d || []).filter((d) => /^https?:\/\//i.test(d.l)),
    ack = (d: { l: string }) => () => api('/api/open', { url: d.l });
  return k.length > 2
    ? [null, [L('Open at source'), k.map((d): MenuItem => [d.k, ack(d)])]]
    : menuGroup(L('Open at source'), ...k.map((d): MenuItem => [L('Open at ') + d.k, ack(d)]));
}
export function savedNewsWindow() {
  const l = S.savedNews || [];
  const d = openWindow(
    `<div class="inner"><div class="dh"><h1>${L('Saved for later')}</h1><button class="rb" data-kapat aria-label="${L('Close')}" title="${L('Close (Esc)')}">${SVG(ICONS.close)}</button></div>` +
      (l
        .map(
          (x, i) =>
            `<div class="setRow"><span>${esc(x.title)}<small>${esc(x.source)}${x.source ? ' · ' : ''}${L('saved ')}${timeAgo(x.t!)}</small></span><div class="grp"><button class="btn k" data-ka="${i}">${L('Open')}</button><button class="btn k dangerBtn" data-ks="${i}">${L('Remove')}</button></div></div>`,
        )
        .join('') || `<p class="m">${L('Nothing saved. Right-click a story → Save for later.')}</p>`) +
      '</div>',
  );
  d.onclick = (e) => {
    const a = (e.target as HTMLElement).dataset.ka,
      s = (e.target as HTMLElement).dataset.ks;
    if (a !== undefined) {
      const x = l[+a];
      if (/^https?:\/\//i.test(x?.link)) api('/api/open', { url: x.link });
      return;
    }
    if (s !== undefined) {
      S.savedNews = l.filter((_, i) => i !== +s);
      save();
      savedNewsWindow();
    }
  };
}
// every story of the open category counts as read (the dimmed look); kept to the same 300 as clicks
export function markAllRead() {
  const l = (newsByCategory[newsCategory()] || []).map((x) => x.l).filter((u) => u && !readNews.includes(u));
  readNews = [...l, ...readNews].slice(0, 300);
  try {
    localStorage[STORAGE.readNews] = JSON.stringify(readNews);
  } catch {}
  drawNews();
}
export function hideSource(k: string) {
  const hidden = setting('hiddenSources') || [],
    l = newsByCategory[newsCategory()] || [];
  rowsOut(
    [...$('#newsList').querySelectorAll<HTMLElement>('[data-h]')].filter((b) => {
      const y = l[+b.dataset.h!];
      return y && showNewsItem(y, hidden)?.k === k;
    }),
    () => confirmHideSource(k),
  );
}
export function confirmHideSource(k: string) {
  S.settings.hiddenSources = [...new Set([...(setting('hiddenSources') || []), k])];
  save();
  drawNews();
  toast(k + L(' news hidden'), L('Undo'), () => {
    S.settings.hiddenSources = (setting('hiddenSources') || []).filter((x) => x !== k);
    save();
    drawNews();
  });
}
export const newsOfRow = (b: HTMLElement | null) => {
  const y = b && newsByCategory[newsCategory()]?.[+b.dataset.h!];
  return y && showNewsItem(y, setting('hiddenSources') || []);
};
// wiring, run once by main.ts at startup
export function initNews() {
  // News (Bundle feed through Rust /api/news): per category in memory and the last fetched in localStorage; refreshed every 15 min.
  // Clicking a row opens the story at its original source in the browser.
  $('#newsTabs').innerHTML = Object.entries(NEWS_CATEGORIES)
    .map(([v, name]) => `<button data-v="${v}">${name}</button>`)
    .join('');
  markOverflow($('#newsTabs'));
  $('#newsRefresh').onclick = () => {
    $('#newsList').scrollTop = 0;
    loadNews(true);
  };
  $('#newsTabs').onclick = (e) => {
    const v = (e.target as HTMLElement).dataset.v;
    if (!v || !S || v === newsCategory()) return;
    S.settings.newsCategory = v;
    save();
    $('#newsList').scrollTop = 0;
    loadNews();
    playTransition('#newsList');
  };
  $('#newsList').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-h]'),
      x = newsOfRow(b);
    if (!x || !/^https?:\/\//i.test(x.l)) return;
    api('/api/open', { url: x.l });
    if (!readNews.includes(x.l)) {
      readNews = [x.l, ...readNews].slice(0, 300);
      try {
        localStorage[STORAGE.readNews] = JSON.stringify(readNews);
      } catch {}
      b!.classList.add('read');
    }
  };
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  seenNews: (v: typeof seenNews) => (seenNews = v),
  readNews: (v: string[]) => (readNews = v),
});
