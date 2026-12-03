// lang: tr
// Focus card: a round that ended while RYOCS was closed, long breaks, skip and +5 minutes from the menu
const { equal, truthy, q, wait } = RT;
const notices: any = [];
const f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/notify') {
    notices.push(JSON.parse(a.body));
    return { json: async () => ({ status: 'ok' }) };
  }
  return f0(p, a);
};
for (const x of document.querySelectorAll('dialog[open]')) x.close();
const today = R.dayStr(new Date());
R.S.settings.doNotDisturb = false;
R.S.settings.focusAuto = false;
// ended while closed: before the data loads nothing moves, then it is counted without a late notification
{
  const s0 = R.S;
  R.S.focusDays[today] = 0;
  R.set({ S: null });
  R.set({ focusRound: { mod: 'calisma', kalan: 0, bitis: Date.now() - 36e5 } });
  R.drawFocus();
  equal('data not loaded: round waits', [R.focusRound.mod, R.focusRound.bitis > 0], ['calisma', true]);
  R.set({ S: s0 });
  notices.length = 0;
  R.drawFocus();
  equal('then counted, no late notification', [R.S.focusDays[today], R.focusRound.mod, notices.length], [1, 'mola', 0]);
}
// a fresh end notifies; the 4th round of the day gets the long break
R.S.settings.longBreak = 15;
R.S.settings.longBreakEvery = 4;
R.S.focusDays[today] = 3;
notices.length = 0;
R.set({ focusRound: { mod: 'calisma', kalan: 0, bitis: Date.now() - 1000 } });
R.drawFocus();
equal(
  '4th round: long break',
  [R.S.focusDays[today], R.focusRound.mod, R.focusRound.uzun, R.focusRound.kalan, q('#focusMode').textContent],
  [4, 'mola', 1, 900, 'Uzun mola'],
);
truthy('notification names it', notices[0]?.text.includes('Uzun mola: 15 dakika'));
equal('kept for a restart', JSON.parse(localStorage.odakO).uzun, 1);
R.set({ focusRound: { mod: 'calisma', kalan: 0, bitis: Date.now() - 1000 } });
R.drawFocus();
equal(
  '5th round: normal break',
  [R.focusRound.mod, R.focusRound.uzun, R.focusRound.kalan],
  ['mola', undefined, R.focusSeconds('mola')],
);
R.S.settings.longBreak = 0;
R.S.focusDays[today] = 7;
R.set({ focusRound: { mod: 'calisma', kalan: 0, bitis: Date.now() - 1000 } });
R.drawFocus();
equal('long break off (0)', [R.focusRound.uzun, R.focusRound.kalan], [undefined, R.focusSeconds('mola')]);
// menu: skip keeps running, is not counted; +5 minutes
const pick = (t: any) => [...q('#menu').querySelectorAll('button')].find((b) => b.textContent.startsWith(t));
R.set({
  focusRound: {
    mod: 'calisma',
    kalan: R.focusSeconds('calisma'),
    bitis: Date.now() + R.focusSeconds('calisma') * 1000,
  },
});
const n0 = R.S.focusDays[today];
q('.ring').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 30, clientY: 30 }));
await wait(50);
equal(
  'menu items',
  [...q('#menu').querySelectorAll('button')].map((b) => b.textContent),
  ['Turu atla → Mola', '+5 dakika', 'Sıfırla'],
);
pick('Turu atla').click();
equal(
  'skipped: break running, not counted',
  [R.focusRound.mod, R.focusRound.bitis > Date.now(), R.S.focusDays[today]],
  ['mola', true, n0],
);
R.focusMenu(10, 10);
pick('+5').click();
equal('+5 minutes', Math.round((R.focusRound.bitis - Date.now()) / 6e4), R.focusSeconds('mola') / 60 + 5);
R.set({ focusRound: { mod: 'calisma', kalan: R.focusSeconds('calisma'), bitis: 0 } });
R.drawFocus();
R.focusMenu(10, 10);
equal(
  'nothing to reset: no reset item',
  [...q('#menu').querySelectorAll('button')].map((b) => b.textContent),
  ['Turu atla → Mola', '+5 dakika'],
);
q('#menu').hidePopover();
// a 0 in a number setting stays 0 (long break off)
R.cardSettings('odak');
await wait(300);
const inp = q('#ask [data-a="longBreak"]');
inp.value = '0';
inp.dispatchEvent(new Event('change', { bubbles: true }));
await wait(100);
equal('0 is saved', R.S.settings.longBreak, 0);
inp.value = '';
inp.dispatchEvent(new Event('change', { bubbles: true }));
await wait(100);
equal('empty: the value stays', R.S.settings.longBreak, 0);

// +5 on an idle timer: reset is offered
R.set({ focusRound: { mod: 'calisma', kalan: R.focusSeconds('calisma'), bitis: 0 } });
R.drawFocus();
R.focusMenu(10, 10);
pick('+5').click();
R.focusMenu(10, 10);
truthy('idle +5: reset offered', !!pick('Sıfırla'));
q('#menu').hidePopover();
// a waiting long break takes a new length; 0 makes it a normal break
R.set({ focusRound: { mod: 'mola', uzun: 1, kalan: 900, bitis: 0 } });
R.S.settings.longBreak = 20;
R.AFTER_CHANGE.longBreak();
equal('waiting long break: new length', [R.focusRound.kalan, q('#focusTime').textContent], [1200, '20:00']);
R.S.settings.longBreak = 0;
R.AFTER_CHANGE.longBreak();
equal('0: normal break', [R.focusRound.uzun, R.focusRound.kalan], [undefined, R.focusSeconds('mola')]);
