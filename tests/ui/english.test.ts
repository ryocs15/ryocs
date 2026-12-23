// lang: en
// time: 30000
// No Turkish text in the English UI: opens every card, card settings, every settings category, search, menus and the countdown list.
// Turkish demo data (event names, the city) and the "Türkçe" language option are allowed.
const { equal, q, wait } = RT;
const ALLOWED = [
  'Danışman toplantısı',
  'NÖHÜ · Güz dönemi final sınavları',
  'Yılbaşı',
  'Ödev',
  'Rapor',
  'Köyceğiz',
  'Muğla',
  'Posta',
  'Türkçe',
  'uygulama yeniden yüklenir / the app reloads',
  'Merkez Bankası faiz kararını açıkladı',
  'Fenerbahçe deplasmanda kazandı',
  'Yapay zekâ düzenlemesi Avrupa Parlamentosundan geçti',
  'Borsa güne yükselişle başladı',
  'BBC Türkçe',
  'Ekonomist',
  'Gazete Oksijen',
  'beIN SPORTS',
];
const letters = (s: any) =>
  s
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const allowed = (t: any) => {
  const c = letters(t.replace(/^@[\w-]+: /, ''));
  return ALLOWED.some((d) => {
    const h = letters(d);
    return h.includes(c) || c.includes(h);
  });
};
const TURKISH =
  /[çğıöşüÇĞİÖŞÜ]|\b(ve|ile|için|yok|bir|gün|dk|sa|kez|tur|görev|etkinlik|hissedilen|Kaydet|Ekle|Sil|Kapat|Aç|Bugün|Yarın)\b/;
const found = new Map();
const scan = (label: any) => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const t = n.nodeValue!.trim(),
      e = n.parentElement!;
    if (!t || !TURKISH.test(t) || e.closest('script,style,pre')) continue;
    if (e.closest('[hidden]') && !e.closest('dialog[open]')) continue;
    if (!allowed(t)) found.set(t.slice(0, 90), label);
  }
  for (const e of document.querySelectorAll('[title],[aria-label],[placeholder]'))
    for (const k of ['title', 'aria-label', 'placeholder']) {
      const t = e.getAttribute(k);
      if (t && TURKISH.test(t) && !allowed(t)) found.set('@' + k + ': ' + t.slice(0, 90), label);
    }
};
R.S.todos.push(
  { text: 'Today', done: false, plan: { start: R.dayStr(new Date()) + 'T23:00', minutes: 30 } },
  { text: 'Old', done: false, plan: { start: '2026-01-02T10:00', minutes: 30 } },
);
for (const k of ['kur', 'sistem', 'pano', 'mail', 'plan']) R.setCardOpen(k, true);
await wait(300);
scan('main');
document.querySelectorAll('main [data-card]').forEach((k) => k.classList.add('wide'));
for (const k of Object.keys(R.CARD_NAMES)) {
  R.cardSettings(k);
  await wait(60);
  scan('card settings: ' + k);
  q('dialog[open] [data-close]')?.click();
  await wait(30);
}
R.openSettings();
await wait(400);
for (const b of document.querySelectorAll('.settingsNav button')) {
  b.click();
  await wait(80);
  scan('settings: ' + b.textContent);
}
document.querySelectorAll('dialog[open]').forEach((d) => d.close());
const search = q('#search');
search.focus();
for (const v of ['a', 'zzqx']) {
  search.value = v;
  search.dispatchEvent(new Event('input', { bubbles: true }));
  await wait(200);
  scan('search ' + v);
}
search.value = '';
search.dispatchEvent(new Event('input', { bubbles: true }));
for (const k of Object.keys(R.CARD_NAMES)) {
  const el = q(`[data-card="${k}"]`);
  if (!el) continue;
  const r = el.getBoundingClientRect();
  el.dispatchEvent(
    new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 5, clientY: r.top + 5 }),
  );
  await wait(40);
  scan('menu: ' + k);
  q('#menu').hidePopover?.();
}
R.countdownWindow();
await wait(80);
scan('countdowns');
document.querySelectorAll('dialog[open]').forEach((d) => d.close());
equal(
  'Turkish text in the English UI',
  [...found].map(([t, e]) => e + ' | ' + t),
  [],
);
