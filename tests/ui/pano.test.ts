// dil: tr
// Clipboard card: only the version is polled, pin and delete from the menu, the time of each copy
const { esit, dogru, q, bek } = RT;
const istek: any = [];
let liste: any = [],
  surum = 5;
const f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (p !== '/api/pano') return f0(p, a);
  const b = JSON.parse(a.body);
  istek.push(b);
  if (b.sil) {
    liste = liste.filter((x: any) => x.m !== b.sil);
    surum++;
  }
  if (b.sabitle) {
    const o = liste.find((x: any) => x.m === b.sabitle.m);
    o.s = b.sabitle.on;
    liste = [...liste.filter((x: any) => x.s), ...liste.filter((x: any) => !x.s)];
    surum++;
  }
  return {
    json: async () => ({
      durum: 'ok',
      veri: b.surum === surum ? { acik: true, surum } : { acik: true, surum, liste: liste.map((x: any) => ({ ...x })) },
    }),
  };
};
R.kartAc('pano', true);
await bek(100);
liste = [
  { m: 'birinci', t: Date.now() - 120000, s: false },
  { m: 'ikinci', t: Date.now() - 3000, s: false },
];
surum = 6;
R.set({ panoSurum: 0 });
await R.pano();
esit(
  'rows with times',
  [...q('#pano').querySelectorAll('.pn')].map((b) => b.textContent),
  ['birinci2 dk önce', 'ikinciaz önce'],
);
// nothing changed: the request carries the version, the answer has no list, the card is not redrawn
istek.length = 0;
const once = q('#pano').innerHTML;
await R.pano();
esit('same version: no list', [istek[0], q('#pano').innerHTML === once], [{ surum: 6 }, true]);
// pin from the menu: moves to the top with a pin
const ac = (i: any) =>
  q(`#pano [data-p="${i}"]`).dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 10, clientY: 10 }));
const sec = (t: any) => [...q('#menu').querySelectorAll('button')].find((b) => b.textContent === t);
ac(1);
await bek(30);
sec('Sabitle').click();
await bek(50);
esit(
  'pinned on top',
  [...q('#pano').querySelectorAll('.pn')].map((b) => [
    b.textContent.startsWith('📌 ikinci'),
    b.classList.contains('sabit'),
  ]),
  [
    [true, true],
    [false, false],
  ],
);
ac(0);
await bek(30);
esit('pinned: unpin offered', !!sec('Sabitlemeyi kaldır'), true);
q('#menu').hidePopover();
// delete
ac(1);
await bek(30);
sec('Sil').click();
await bek(50);
esit(
  'deleted',
  [...q('#pano').querySelectorAll('.pn span')].map((s) => s.textContent),
  ['📌 ikinci'],
);
// "Clear" and closing the card keep the pinned ones (an undone close must not lose them)
istek.length = 0;
await R.panoAyar(true);
esit('clear: unpinned only', istek[0].temizle, true);
istek.length = 0;
R.kartAc('pano', false);
await bek(100);
esit('card closed: unpinned only', [istek.at(-1)?.temizle, istek.at(-1)?.acik], [true, false]);
R.kartAc('pano', true);
await bek(100);
