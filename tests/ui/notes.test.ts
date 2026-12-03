// lang: tr
// Notes: clear checked items (with what is nested under them), copy, move tabs, the list redrawn only when the first line changes
const { equal, truthy, q, wait } = RT;
for (const x of document.querySelectorAll('dialog[open]')) x.close();
equal(
  'checked items and their sub-lines go',
  R.removeChecked('Alışveriş\n- [x] süt\n  - yarım litre\n- [ ] ekmek\n  - [x] tam buğday\n- [X] yumurta\nson'),
  'Alışveriş\n- [ ] ekmek\nson',
);
R.S.noteList = [
  { name: 'A', text: '- [x] bitti\n- [ ] kaldı' },
  { name: 'B', text: 'b' },
  { name: 'C', text: 'c' },
];
R.S.activeNote = 0;
R.drawNotes();
const pick = (t: any) => [...q('#menu').querySelectorAll('button')].find((b) => b.textContent === t);
R.noteMenu(10, 10, 0);
await wait(20);
pick('İşaretlenenleri temizle').click();
equal('cleared, shown in the editor', [R.S.noteList[0].text, q('#note').value], ['- [ ] kaldı', '- [ ] kaldı']);
q('#toast button').click();
equal('undo', R.S.noteList[0].text, '- [x] bitti\n- [ ] kaldı');
R.noteMenu(10, 10, 1);
await wait(20);
truthy('no checked items: not offered', !pick('İşaretlenenleri temizle'));
pick('Sağa taşı').click();
equal(
  'moved right, active note kept',
  [R.S.noteList.map((n: any) => n.name), R.S.noteList[R.S.activeNote].name],
  [['A', 'C', 'B'], 'A'],
);
// typing: the list is redrawn only when the first line changes
let n = 0;
const observer = new MutationObserver(() => n++);
observer.observe(q('#noteList'), { childList: true, subtree: true });
const ta = q('#note');
ta.value = R.S.noteList[0].text + '\nyeni satır';
ta.dispatchEvent(new Event('input'));
await wait(20);
equal('later line typed: list not redrawn', n, 0);
ta.value = 'Yeni başlık\n' + ta.value;
ta.dispatchEvent(new Event('input'));
await wait(20);
truthy('first line typed: list updated', n > 0 && q('#noteList').textContent.includes('Yeni başlık'));
