// lang: en
// Deleting a note keeps the open one open (B stays open when A on its left is deleted); the clock card's date line reads in order
const { equal, wait } = RT;
R.S.noteList = [
  { name: 'A', text: 'a' },
  { name: 'B', text: 'b' },
  { name: 'C', text: 'c' },
];
R.S.activeNote = 1;
R.drawNotes();
R.noteMenu(0, 0, 0);
await wait(30);
[...document.querySelectorAll('.menu button')].find((b) => b.textContent.trim() === 'Delete').click();
equal(
  'open note after deleting the one on its left',
  [R.S.noteList.map((n: any) => n.name).join(''), R.S.noteList[R.S.activeNote].name],
  ['BC', 'B'],
);
equal('date line', Lf('Week {0} · day {1} of the year · ', 47, 331), 'Week 47 · day 331 of the year · ');
