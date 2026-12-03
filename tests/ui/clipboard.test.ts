// dil: tr
// Clipboard card: only the version is polled, pin and delete from the menu, the time of each copy
const { esit, q, bek } = RT;
const istek: any = [];
let liste: any = [],
  surum = 5;
const f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (p !== '/api/clipboard') return f0(p, a);
  const b = JSON.parse(a.body);
  istek.push(b);
  if (b.delete) {
    liste = liste.filter((x: any) => x.m !== b.delete);
    surum++;
  }
  if (b.pin) {
    const o = liste.find((x: any) => x.m === b.pin.m);
    o.s = b.pin.on;
    liste = [...liste.filter((x: any) => x.s), ...liste.filter((x: any) => !x.s)];
    surum++;
  }
  return {
    json: async () => ({
      status: 'ok',
      data:
        b.version === surum
          ? { on: true, version: surum }
          : { on: true, version: surum, list: liste.map((x: any) => ({ ...x })) },
    }),
  };
};
R.setCardOpen('pano', true);
await bek(100);
liste = [
  { m: 'birinci', t: Date.now() - 120000, s: false },
  { m: 'ikinci', t: Date.now() - 3000, s: false },
];
surum = 6;
R.set({ clipVersion: 0 });
await R.pollClipboard();
esit(
  'rows with times',
  [...q('#clips').querySelectorAll('.clipRow')].map((b) => b.textContent),
  ['birinci2 dk önce', 'ikinciaz önce'],
);
// nothing changed: the request carries the version, the answer has no list, the card is not redrawn
istek.length = 0;
const once = q('#clips').innerHTML;
await R.pollClipboard();
esit('same version: no list', [istek[0], q('#clips').innerHTML === once], [{ version: 6 }, true]);
// pin from the menu: moves to the top with a pin
const ac = (i: any) =>
  q(`#clips [data-p="${i}"]`).dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 10, clientY: 10 }));
const sec = (t: any) => [...q('#menu').querySelectorAll('button')].find((b) => b.textContent === t);
ac(1);
await bek(30);
sec('Sabitle').click();
await bek(50);
esit(
  'pinned on top',
  [...q('#clips').querySelectorAll('.clipRow')].map((b) => [
    b.textContent.startsWith('📌 ikinci'),
    b.classList.contains('pinned'),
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
  [...q('#clips').querySelectorAll('.clipRow span')].map((s) => s.textContent),
  ['📌 ikinci'],
);
// "Clear" and closing the card keep the pinned ones (an undone close must not lose them)
istek.length = 0;
await R.applyClipboard(true);
esit('clear: unpinned only', istek[0].clear, true);
istek.length = 0;
R.setCardOpen('pano', false);
await bek(100);
esit('card closed: unpinned only', [istek.at(-1)?.clear, istek.at(-1)?.on], [true, false]);
R.setCardOpen('pano', true);
await bek(100);
