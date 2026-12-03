// lang: tr
// A monthly task on the 31st keeps its day: completing it goes 31 Jan → 28 Feb → 31 Mar (not 28 Mar), via t.ayGun
const { equal } = RT;
R.S.todos = [{ text: 'Kira', due: '2099-01-31T10:00', repeat: 'month' }];
R.drawTasks();
const paths = [];
for (let k = 0; k < 3; k++) {
  R.toggleTask(0);
  paths.push(R.S.todos[0].due.slice(0, 10));
}
equal('dates', paths, ['2099-02-28', '2099-03-31', '2099-04-30']);
equal('own day kept', R.S.todos[0].monthDay, 31);
