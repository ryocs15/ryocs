// lang: tr
// Clipboard card: only the version is polled, pin and delete from the menu, the time of each copy
const { equal, q, wait } = RT;
const requests: any = [];
let list: any = [],
  surum = 5;
const f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (p !== '/api/clipboard') return f0(p, a);
  const b = JSON.parse(a.body);
  requests.push(b);
  if (b.delete) {
    list = list.filter((x: any) => x.m !== b.delete);
    surum++;
  }
  if (b.pin) {
    const o = list.find((x: any) => x.m === b.pin.m);
    o.s = b.pin.on;
    list = [...list.filter((x: any) => x.s), ...list.filter((x: any) => !x.s)];
    surum++;
  }
  return {
    json: async () => ({
      status: 'ok',
      data:
        b.version === surum
          ? { on: true, version: surum }
          : { on: true, version: surum, list: list.map((x: any) => ({ ...x })) },
    }),
  };
};
R.setCardOpen('pano', true);
await wait(100);
list = [
  { m: 'birinci', t: Date.now() - 120000, s: false },
  { m: 'ikinci', t: Date.now() - 3000, s: false },
];
surum = 6;
R.set({ clipVersion: 0 });
await R.pollClipboard();
equal(
  'rows with times',
  [...q('#clips').querySelectorAll('.clipRow')].map((b) => b.textContent),
  ['birinci2 dk önce', 'ikinciaz önce'],
);
// nothing changed: the request carries the version, the answer has no list, the card is not redrawn
requests.length = 0;
const once = q('#clips').innerHTML;
await R.pollClipboard();
equal('same version: no list', [requests[0], q('#clips').innerHTML === once], [{ version: 6 }, true]);
// pin from the menu: moves to the top with a pin
const openMenu = (i: any) =>
  q(`#clips [data-p="${i}"]`).dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 10, clientY: 10 }));
const pick = (t: any) => [...q('#menu').querySelectorAll('button')].find((b) => b.textContent === t);
openMenu(1);
await wait(30);
pick('Sabitle').click();
await wait(50);
equal(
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
openMenu(0);
await wait(30);
equal('pinned: unpin offered', !!pick('Sabitlemeyi kaldır'), true);
q('#menu').hidePopover();
// delete
openMenu(1);
await wait(30);
pick('Sil').click();
await wait(50);
equal(
  'deleted',
  [...q('#clips').querySelectorAll('.clipRow span')].map((s) => s.textContent),
  ['📌 ikinci'],
);
// "Clear" and closing the card keep the pinned ones (an undone close must not lose them)
requests.length = 0;
await R.applyClipboard(true);
equal('clear: unpinned only', requests[0].clear, true);
requests.length = 0;
R.setCardOpen('pano', false);
await wait(100);
equal('card closed: unpinned only', [requests.at(-1)?.clear, requests.at(-1)?.on], [true, false]);
R.setCardOpen('pano', true);
await wait(100);
