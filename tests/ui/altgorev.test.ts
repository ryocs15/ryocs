// dil: tr
// Subtasks: added from the task menu (comma separated), ticked, counter, search finds the task by them, a repeating task opens them
// again at the next date (undo brings them back), deleted from their own menu, damaged ones dropped on load
const { esit, dogru, q, bek } = RT;
for (const x of document.querySelectorAll('dialog[open]')) x.close();
R.set({ taskTab: 'gorev' });
R.set({ taskFilter: 'all' });
R.$('#search').value = '';
R.S.todos = [
  { text: 'Taşınma' },
  { text: 'Haftalık rapor', due: R.localIso(new Date(Date.now() + 36e5)), repeat: 'week' },
];
R.drawTasks();
const menuBas = (t: any) => [...q('#menu').querySelectorAll('button')].find((b) => b.textContent === t).click();
R.taskMenu(10, 10, 0);
menuBas('Alt görev ekle…');
await bek(60);
q('#ask input[name=a0]').value = 'Kutular, Nakliye ,  , Adres değişikliği';
q('#ask form').requestSubmit();
await bek(60);
esit('three subtasks, blanks dropped', R.S.todos[0].subtasks, [
  { text: 'Kutular', done: false },
  { text: 'Nakliye', done: false },
  { text: 'Adres değişikliği', done: false },
]);
esit(
  'shown under the task',
  [...q('#todos').querySelectorAll('[data-ar="0"] .subRow span')].map((s) => s.textContent),
  ['Kutular', 'Nakliye', 'Adres değişikliği'],
);
esit('counter', q('#todos [data-r="0"] .subCount').textContent, '0/3');
q('#todos [data-ai="0:1"]').click();
esit(
  'ticked',
  [
    R.S.todos[0].subtasks[1].done,
    q('#todos [data-r="0"] .subCount').textContent,
    q('#todos [data-ai="0:1"]').getAttribute('aria-checked'),
  ],
  [true, '1/3', 'true'],
);
dogru('task not completed by its subtasks', !R.S.todos[0].done);
// search by a subtask's text
R.$('#search').value = 'nakliye';
R.drawTasks();
esit(
  'found by subtask',
  [...q('#todos').querySelectorAll('.row>span')].map((s) => s.textContent),
  ['Taşınma'],
);
R.$('#search').value = '';
R.drawTasks();
const g = R.findAll('nakliye').find((x: any) => x[0] === 'Görevler')?.[1]?.[0];
esit('Ctrl+F: task found by its subtask', [g?.title, g?.sub.replace(/<[^>]+>/g, '')], ['Taşınma', 'Nakliye']);
// repeating task: next date opens the subtasks again; undo brings the ticks back
R.S.todos[1].subtasks = [{ text: 'Veri', done: true }];
R.drawTasks();
R.toggleTask(1);
esit('repeat: subtasks open again', R.S.todos[1].subtasks[0].done, false);
q('#toast button')?.click();
await bek(20);
esit('undo: tick back', R.S.todos[1].subtasks[0].done, true);
// delete from the subtask's menu (last one removes the list)
q('#todos [data-ao="1:0"]').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 10, clientY: 10 }));
await bek(20);
menuBas('Sil');
await bek(400);
esit('last subtask deleted: no list left', [R.S.todos[1].subtasks, !!q('#todos [data-ar="1"]')], [undefined, false]);
// damaged data on load
esit(
  'damaged subtasks dropped',
  R.normal(
    R.fromStored({
      todos: [{ t: 'a', alt: [{ t: 'x', d: 1 }, null, { d: true }, 'y'] }, { t: 'b', alt: 'bozuk' }, { t: 'c' }],
    }),
  ).todos,
  [{ text: 'a', subtasks: [{ text: 'x', done: true }] }, { text: 'b' }, { text: 'c' }],
);
