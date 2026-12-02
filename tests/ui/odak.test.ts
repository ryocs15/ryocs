// dil: tr
// Focus card: a round that ended while RYOCS was closed, long breaks, skip and +5 minutes from the menu
const { esit, dogru, q, bek } = RT;
const bild: any = [];
const f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/notify') {
    bild.push(JSON.parse(a.body));
    return { json: async () => ({ status: 'ok' }) };
  }
  return f0(p, a);
};
for (const x of document.querySelectorAll('dialog[open]')) x.close();
const bugun = R.gunStr(new Date());
R.S.ayar.rahatsiz = false;
R.S.ayar.odakOto = false;
// ended while closed: before the data loads nothing moves, then it is counted without a late notification
{
  const s0 = R.S;
  R.S.odak[bugun] = 0;
  R.set({ S: null });
  R.set({ O: { mod: 'calisma', kalan: 0, bitis: Date.now() - 36e5 } });
  R.odakCiz();
  esit('data not loaded: round waits', [R.O.mod, R.O.bitis > 0], ['calisma', true]);
  R.set({ S: s0 });
  bild.length = 0;
  R.odakCiz();
  esit('then counted, no late notification', [R.S.odak[bugun], R.O.mod, bild.length], [1, 'mola', 0]);
}
// a fresh end notifies; the 4th round of the day gets the long break
R.S.ayar.uzunMola = 15;
R.S.ayar.uzunAralik = 4;
R.S.odak[bugun] = 3;
bild.length = 0;
R.set({ O: { mod: 'calisma', kalan: 0, bitis: Date.now() - 1000 } });
R.odakCiz();
esit(
  '4th round: long break',
  [R.S.odak[bugun], R.O.mod, R.O.uzun, R.O.kalan, q('#mod').textContent],
  [4, 'mola', 1, 900, 'Uzun mola'],
);
dogru('notification names it', bild[0]?.metin.includes('Uzun mola: 15 dakika'));
esit('kept for a restart', JSON.parse(localStorage.odakO).uzun, 1);
R.set({ O: { mod: 'calisma', kalan: 0, bitis: Date.now() - 1000 } });
R.odakCiz();
esit('5th round: normal break', [R.O.mod, R.O.uzun, R.O.kalan], ['mola', undefined, R.sure('mola')]);
R.S.ayar.uzunMola = 0;
R.S.odak[bugun] = 7;
R.set({ O: { mod: 'calisma', kalan: 0, bitis: Date.now() - 1000 } });
R.odakCiz();
esit('long break off (0)', [R.O.uzun, R.O.kalan], [undefined, R.sure('mola')]);
// menu: skip keeps running, is not counted; +5 minutes
const sec = (t: any) => [...q('#menu').querySelectorAll('button')].find((b) => b.textContent.startsWith(t));
R.set({ O: { mod: 'calisma', kalan: R.sure('calisma'), bitis: Date.now() + R.sure('calisma') * 1000 } });
const n0 = R.S.odak[bugun];
q('.halka').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 30, clientY: 30 }));
await bek(50);
esit(
  'menu items',
  [...q('#menu').querySelectorAll('button')].map((b) => b.textContent),
  ['Turu atla → Mola', '+5 dakika', 'Sıfırla'],
);
sec('Turu atla').click();
esit('skipped: break running, not counted', [R.O.mod, R.O.bitis > Date.now(), R.S.odak[bugun]], ['mola', true, n0]);
R.odakMenu(10, 10);
sec('+5').click();
esit('+5 minutes', Math.round((R.O.bitis - Date.now()) / 6e4), R.sure('mola') / 60 + 5);
R.set({ O: { mod: 'calisma', kalan: R.sure('calisma'), bitis: 0 } });
R.odakCiz();
R.odakMenu(10, 10);
esit(
  'nothing to reset: no reset item',
  [...q('#menu').querySelectorAll('button')].map((b) => b.textContent),
  ['Turu atla → Mola', '+5 dakika'],
);
q('#menu').hidePopover();
// a 0 in a number setting stays 0 (long break off)
R.kartAyar('odak');
await bek(300);
const inp = q('#sor [data-a="uzunMola"]');
inp.value = '0';
inp.dispatchEvent(new Event('change', { bubbles: true }));
await bek(100);
esit('0 is saved', R.S.ayar.uzunMola, 0);
inp.value = '';
inp.dispatchEvent(new Event('change', { bubbles: true }));
await bek(100);
esit('empty: the value stays', R.S.ayar.uzunMola, 0);

// +5 on an idle timer: reset is offered
R.set({ O: { mod: 'calisma', kalan: R.sure('calisma'), bitis: 0 } });
R.odakCiz();
R.odakMenu(10, 10);
sec('+5').click();
R.odakMenu(10, 10);
dogru('idle +5: reset offered', !!sec('Sıfırla'));
q('#menu').hidePopover();
// a waiting long break takes a new length; 0 makes it a normal break
R.set({ O: { mod: 'mola', uzun: 1, kalan: 900, bitis: 0 } });
R.S.ayar.uzunMola = 20;
R.KART_SONRA.uzunMola();
esit('waiting long break: new length', [R.O.kalan, q('#sure').textContent], [1200, '20:00']);
R.S.ayar.uzunMola = 0;
R.KART_SONRA.uzunMola();
esit('0: normal break', [R.O.uzun, R.O.kalan], [undefined, R.sure('mola')]);
