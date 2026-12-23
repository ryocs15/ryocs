import {
  $,
  ICONS,
  K,
  PRIORITIES,
  SVG,
  REPEATS,
  animMs,
  esc,
  dayStr,
  shortDate,
  repeatName,
  parseRepeatDays,
  repeatDays,
  toast,
  localIso,
} from './core';
import { showMenu } from './menu';
import { askForm } from './dialog';
import { menuGroup, cardSubmenu } from './clock';
import { weekBars, setHtml } from './extras';
import { setting, S, searchText, matchesSearch, save } from './state';
import { parseTask, nextTime } from './taskdates';
import { drawHabits } from './habits';
import { addSubtask, toggleSubtask } from './subtasks';
import { drawNoteCount } from './notes';
import { renameFocus } from './focus';
import { drawPlan, planMenuItems, planNow } from './plan';
import { setters } from './test';
import type { MenuItem, Todo } from './types';
export let newTask: Todo | null = null;

// Tasks and habits
export let taskTab = 'task',
  taskFilter = 'all',
  draggedTask: number | null = null;
export const endTaskDrag = () => {
  draggedTask = null;
}; // other modules assign through this (an imported binding is read-only)
const canReorder = () => !searchText() && taskFilter === 'all';
export function taskVisible(t: Todo) {
  if (!matchesSearch(t.text) && !(searchText() && t.subtasks?.some((a) => matchesSearch(a.text)))) return false; // search finds a task by its subtasks too
  if (t.done && setting('hideDone') && !searchText()) return false; // card setting: completed tasks hidden (still found by search)
  if (taskFilter === 'today') return !!t.due && t.due.slice(0, 10) === dayStr(new Date());
  if (taskFilter === 'late') return !t.done && !!t.due && new Date(t.due) < new Date();
  return true;
}
export function drawTasks() {
  for (const b of $('#taskTabs').children as HTMLCollectionOf<HTMLElement>)
    b.setAttribute('aria-pressed', b.dataset.v === taskTab);
  const g = taskTab === 'task';
  $('#taskFilter').hidden = !g || taskFilter === 'all';
  $('#taskFilter').innerHTML = FILTER_TEXT[taskFilter] + SVG(ICONS.close);
  $('#taskDueBtn').hidden = !g;
  if (!g) showDue(false);
  $('#newTask').placeholder = g ? L('New task (Ctrl+N)') : L('New habit (Ctrl+N)');
  $('#newTask').setAttribute('aria-label', g ? L('New task') : L('New habit'));
  if (g) drawTaskList();
  else drawHabits();
  drawNoteCount();
  drawTaskExtra();
}
// Tasks extra (when the card is large): today's progress ring, overdue tasks, completed in the last 7 days
export function drawTaskExtra() {
  drawPlan();
  let h = '';
  if (taskTab === 'task' && S.todos.length) {
    const todayStr = dayStr(new Date()),
      dueToday = S.todos.filter((t) => t.due?.slice(0, 10) === todayStr),
      l = dueToday.length ? dueToday : S.todos,
      done = l.filter((t) => t.done).length;
    const late = S.todos.filter((t) => !t.done && t.due && new Date(t.due) < new Date()).length;
    h =
      `<div class="taskSummary"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" fill="none" stroke="var(--ln)" stroke-width="4"/><circle cx="18" cy="18" r="15" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linecap="round" pathLength="100" stroke-dasharray="${(done / l.length) * 100} 100"/></svg>` +
      `<div><b>${done}/${l.length}</b><small>${dueToday.length ? L("of today's tasks done") : L('tasks done')}</small>${late && taskFilter !== 'late' ? `<button class="chip" data-late>${late}${Ln(' overdue tasks</button>', late, ' overdue task</button>')}` : ''}</div></div>` +
      `${L('<div><h3>Completed in the last 7 days</h3>')}${weekBars(S.doneDays, L('tasks'))}</div>`;
  }
  setHtml('#taskExtra', h);
}
export function drawTaskList() {
  const now = new Date(),
    movable = canReorder();
  const row = (t: Todo, i: number) => {
    const z = t.due && new Date(t.due),
      p = PRIORITIES[t.priority!] || PRIORITIES[0];
    const dueText = z
      ? `<small class="${!t.done && z < now ? 'late' : ''}">${t.repeat ? `<span title="${repeatName(t.repeat)}">${SVG(ICONS.repeat)}</span>` : ''}${shortDate(z)}</small>`
      : '';
    const subs = t.subtasks || [],
      subsDone = subs.filter((a) => a.done).length;
    return (
      `<div class="row${t.done ? ' done' : ''}${t === newTask ? ' isNew' : ''}" data-r="${i}" draggable="${movable || !t.done}"><button class="dot" style="--c:${p.c}" data-i="${i}" aria-label="${t.done ? L('Undo') : L('Complete')}: ${esc(t.text)} (${p.name})"></button><span title="${esc(t.text)}">${esc(t.text)}</span>${subs.length ? `<small class="subCount${subsDone === subs.length ? ' whole' : ''}">${subsDone}/${subs.length}</small>` : ''}${dueText}<button class="x" data-x="${i}${L('" aria-label="Delete: ')}${esc(t.text)}${L('" title="Delete">')}${SVG(ICONS.close)}</button></div>` +
      (subs.length
        ? `<div class="subtask${t.done ? ' done' : ''}" data-ar="${i}">${subs.map((a, j) => `<div class="subRow${a.done ? ' finished' : ''}" data-ao="${i}:${j}"><button class="subDot" data-ai="${i}:${j}" role="checkbox" aria-checked="${!!a.done}" aria-label="${esc(a.text)}"></button><span>${esc(a.text)}</span></div>`).join('')}</div>`
        : '')
    );
  };
  const html = S.todos.map((t, i) => (taskVisible(t) ? row(t, i) : '')).join('');
  $('#todos').innerHTML =
    html ||
    `<p class="m">${searchText() || taskFilter !== 'all' ? L('No matching tasks.') : L('The list is empty. Add one below.')}</p>`;
  if (newTask) {
    $('#todos .isNew')?.scrollIntoView({ block: 'nearest' });
    newTask = null;
  }
  drawTaskCount();
}
// Short bounce when a number changes (counter, rounds, temperature); not on first write
export function popNumber(el: HTMLElement | null | undefined) {
  if (!el || K.dataset.anim === 'off') return;
  el.classList.remove('pop');
  void el.offsetWidth;
  el.classList.add('pop');
}
// A tab the user switches to: its content fades in from slightly below (not on refreshes). sec: selector of one or more elements.
export function playTransition(selector: string) {
  if (K.dataset.anim === 'off') return;
  for (const el of document.querySelectorAll<HTMLElement>(selector)) {
    el.classList.remove('fading');
    void el.offsetWidth;
    el.classList.add('fading');
  }
}
// Rows that appear on a refresh slide in; rows already on screen stay still. k: list name, l: [[row element, id]].
// The first drawing of a list animates nothing (startup, switching tabs).
export const lastRows = new Map();
export function markNewRows(k: string, l: [HTMLElement, unknown][]) {
  const o = lastRows.get(k);
  lastRows.set(k, new Set(l.map((x) => x[1])));
  if (!o || K.dataset.anim === 'off') return;
  for (const [el, id] of l) if (!o.has(id)) el.classList.add('rowIn');
}
// a row leaving (deleted, hidden) shrinks away, then fn redraws
export function rowsOut(els: (Element | null)[], fn: () => void) {
  els = els.filter(Boolean);
  if (!els.length || K.dataset.anim === 'off') return fn();
  for (const e of els as Element[]) e.classList.add('leaving');
  setTimeout(fn, animMs(220));
}
export function drawTaskCount() {
  const e = $('#taskCount'),
    y =
      taskTab === 'task'
        ? S.todos.length
          ? S.todos.filter((t) => t.done).length + '/' + S.todos.length
          : ''
        : S.habits.length
          ? L('today ') + S.habits.filter((h) => h.days?.[dayStr(new Date())]).length + '/' + S.habits.length
          : '';
  if (e.textContent === y) return;
  const before = e.textContent;
  e.textContent = y;
  if (before && y && before.split('/')[1] === y.split('/')[1]) popNumber(e); // on number change, not on tab change
}
// Complete/undo: updates the row without redrawing so the transition is visible. A repeating task moves to its next time.
export const countDone = (d: number) => {
  const g = dayStr(new Date());
  S.doneDays[g] = Math.max(0, (S.doneDays[g] || 0) + d);
}; // number completed per day (tasks extra chart)
export function toggleTask(i: number) {
  const t = S.todos[i],
    r = $(`#todos [data-r="${i}"]`);
  if (t.repeat && !t.done) {
    const old = {
      due: t.due,
      from: t.snoozedFrom,
      n: t.reminded,
      alt: t.subtasks && t.subtasks.map((a) => ({ ...a })),
    };
    const plan = t.plan && !t.plan.done && t.plan.start.slice(0, 10) <= dayStr(planNow()) ? t.plan : null; // not tomorrow's
    if (plan) plan.done = true;
    const regular = t.snoozedFrom || t.due;
    if (t.repeat === 'month') t.monthDay ??= new Date(regular!).getDate();
    t.due = nextTime(regular, t.repeat, new Date(), t.monthDay);
    delete t.snoozedFrom;
    delete t.reminded;
    countDone(1);
    if (t.subtasks) for (const a of t.subtasks) a.done = false; // the next time starts with its subtasks open
    drawTasks();
    save();
    return toast(L('Next: ') + shortDate(new Date(t.due)), L('Undo'), () => {
      t.due = old.due;
      if (old.from) t.snoozedFrom = old.from;
      if (old.n) t.reminded = old.n;
      if (old.alt) t.subtasks = old.alt;
      if (plan) delete plan.done;
      countDone(-1);
      drawTasks();
      save();
    });
  }
  t.done = !t.done;
  countDone(t.done ? 1 : -1);
  drawTaskExtra();
  if (r) {
    r.classList.toggle('done', t.done);
    r.classList.remove('finished');
    if (t.done) {
      void r.offsetWidth;
      r.classList.add('finished');
    } // ✓ and dot bounce
    (r.firstChild as HTMLElement).setAttribute('aria-label', (t.done ? L('Undo') : L('Complete')) + ': ' + t.text);
    r.querySelector('small')?.classList.toggle('late', !t.done && new Date(t.due!) < new Date());
  }
  if (taskFilter !== 'all') setTimeout(drawTasks, animMs(400));
  drawTaskCount();
  save();
}
export function deleteTask(i: number) {
  const t = S.todos[i];
  $(`#todos [data-r="${i}"]`)?.classList.add('leaving');
  setTimeout(() => {
    const k = S.todos.indexOf(t);
    if (k < 0) return;
    S.todos.splice(k, 1);
    drawTasks();
    save();
    toast(L('Task deleted'), L('Undo'), () => {
      S.todos.splice(Math.min(k, S.todos.length), 0, t);
      newTask = t;
      drawTasks();
      save();
    });
  }, animMs(210));
}
export function moveTask(a: number, b: number) {
  if (a === b || b < 0 || b >= S.todos.length) return false;
  const [t] = S.todos.splice(a, 1);
  S.todos.splice(b, 0, t);
  drawTasks();
  save();
  return true;
}
export async function editTask(i: number) {
  const t = S.todos[i],
    v = await askForm(L('Edit task'), [
      { label: L('Task'), v: t.text, required: 1 },
      { label: L('Reminder time (optional)'), type: 'datetime-local', v: t.due },
      { label: L('Priority'), options: Object.fromEntries(PRIORITIES.map((p, k) => [k, p.name])), v: t.priority || 0 },
      { label: L('Repeat'), options: REPEATS, v: repeatDays(t.repeat) ? '' : t.repeat || '' },
      {
        label: L('Or specific days'),
        v: repeatDays(t.repeat) ? repeatName(t.repeat).slice(4) : '',
        hint: L('e.g. Mon, Wed, Fri'),
      },
    ]);
  if (!v || !v[0]) return;
  let [name, due, p, repeat, dayNames] = v;
  if (parseRepeatDays(dayNames)) repeat = parseRepeatDays(dayNames); // typed days take precedence over the choice
  if (repeat && !due) {
    const b = new Date();
    b.setHours(9, 0, 0, 0);
    due = b > new Date() ? localIso(b) : nextTime(localIso(b), repeat);
  } // a repeat needs a time
  if (due !== (t.due || '') || repeat !== (t.repeat || '')) {
    delete t.monthDay;
  } // a new date or repeat: the monthly day comes from the new date
  if (due !== (t.due || '') || !repeat) delete t.snoozedFrom; // a new repeat alone keeps the regular time of a snoozed task
  if (due !== (t.due || '')) {
    delete t.reminded;
    if (due) t.due = due;
    else delete t.due;
  } // remind again if the time changed
  const oldName = t.text;
  t.text = name.slice(0, 200);
  if (t.text !== oldName) renameFocus(oldName, t.text);
  if (+p) t.priority = +p;
  else delete t.priority;
  if (repeat) t.repeat = repeat;
  else delete t.repeat;
  drawTasks();
  save();
}
export const taskMenu = (x: number, y: number, i: number) => {
  const t = S.todos[i],
    setPriority = (k: number) => () => {
      if (k) t.priority = k;
      else delete t.priority;
      drawTasks();
      save();
    };
  showMenu(x, y, [
    [t.done ? L('Undo') : t.repeat ? L('Complete (move to next)') : L('Complete'), () => toggleTask(i)],
    [L('Edit…'), () => editTask(i)],
    [L('Add subtask…'), () => addSubtask(i)],
    null,
    t.done ? 0 : [L('Plan'), planMenuItems(t)],
    [L('Priority'), PRIORITIES.map((p, k) => [p.name, setPriority(k), (t.priority || 0) === k ? 'sel' : ''])],
    ...menuGroup(
      L('Reminder'),
      t.due && !t.done && [L('Snooze 1 hour'), () => snooze(t, 'hour')],
      t.due && !t.done && [L('Snooze until tomorrow'), () => snooze(t, 'tomorrow')],
      t.due && [
        L('Remove reminder'),
        () => {
          delete t.due;
          delete t.reminded;
          delete t.repeat;
          delete t.snoozedFrom;
          drawTasks();
          save();
        },
      ],
    ),
    ...menuGroup(
      L('Order'),
      i > 0 && [L('Move up'), () => moveTask(i, i - 1)],
      i < S.todos.length - 1 && [L('Move down'), () => moveTask(i, i + 1)],
    ),
    null,
    [L('Delete'), () => deleteTask(i), 'danger'],
    null,
    cardSubmenu('gorevler'),
  ]);
};
// Snooze: an hour from now, or tomorrow at the same time of day (09:00 if it had none); the reminder comes again.
// A repeating task keeps its regular time, so snoozing today's 09:00 does not move every day after it.
export function snooze(t: Todo, what: string) {
  const d =
    what === 'hour'
      ? new Date(Date.now() + 36e5)
      : (() => {
          const z = t.due ? new Date(t.due) : new Date();
          const y = new Date();
          y.setDate(y.getDate() + 1);
          y.setHours(t.due ? z.getHours() : 9, t.due ? z.getMinutes() : 0, 0, 0);
          return y;
        })();
  if (t.repeat && t.due) t.snoozedFrom ??= t.due;
  t.due = localIso(d);
  delete t.reminded;
  drawTasks();
  save();
  toast(L('Snoozed: ') + shortDate(d));
}
// undo puts an earlier list back; tasks added since then stay
const withAdded = (before: Todo[]) => [...before, ...S.todos.filter((t) => !before.includes(t))];
// the row under the pointer; a task's subtask list counts as the task
export const dropRow = (e: Event) =>
  (e.target as Element).closest<HTMLElement>('[data-r]') ||
  $(`#todos [data-r="${(e.target as Element).closest<HTMLElement>('[data-ar]')?.dataset.ar}"]`);
export const FILTER_TEXT: Record<string, string> = {
  all: L('All'),
  today: L('Today'),
  late: L('Overdue'),
};
export function showDue(open: boolean) {
  $('#taskDue').hidden = !open;
  $('#taskDueBtn').setAttribute('aria-expanded', open);
  if (!open) $('#taskDue').value = '';
  $('#taskDueBtn').classList.toggle('full', open && !!$('#taskDue').value);
}
// Shows a task/habit in its list: switches tab, removes the filter, scrolls to the row and highlights it
export function revealTask(t: string, i: number) {
  if (taskTab !== t) $(`#taskTabs [data-v=${t}]`)!.click();
  if (taskFilter !== 'all') {
    taskFilter = 'all';
    drawTasks();
  }
  const r = $(`#todos [data-${t === 'task' ? 'r' : 'h'}="${i}"]`);
  if (!r) return;
  r.scrollIntoView({ block: 'center', behavior: 'smooth' });
  r.classList.remove('flash');
  void r.offsetWidth;
  r.classList.add('flash');
}
// wiring, run once by main.ts at startup
export function initTasks() {
  $('#taskExtra').onclick = (e) => {
    if ((e.target as Element).closest<HTMLElement>('[data-late]')) {
      taskFilter = 'late';
      drawTasks();
    }
  };
  $('#todos').onclick = (e) => {
    const ai = (e.target as Element).closest<HTMLElement>('[data-ai]')?.dataset.ai;
    if (ai) {
      const [i, j] = ai.split(':');
      return toggleSubtask(+i, +j);
    }
    const { i, x, h, day } = (e.target as HTMLElement).dataset;
    if (day !== undefined) {
      const a = S.habits[h as unknown as number];
      a.days = a.days || {};
      if (a.days[day]) delete a.days[day];
      else a.days[day] = 1;
      drawTasks();
      save();
      return;
    }
    if (i !== undefined) toggleTask(+i);
    else if (x !== undefined) deleteTask(+x);
  };
  $('#todos').ondblclick = (e) => {
    const r = (e.target as Element).closest<HTMLElement>('[data-r]');
    if (r && !(e.target as Element).closest<HTMLElement>('button')) editTask(+r.dataset.r!);
  };
  $('#todos').onkeydown = (e) => {
    const i = (e.target as HTMLElement).dataset.i;
    if (i === undefined || !e.altKey || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const j = +i + (e.key === 'ArrowUp' ? -1 : 1);
    if (moveTask(+i, j)) $(`#todos [data-i="${j}"]`)?.focus();
  };
  $('#todos').ondragstart = (e) => {
    const r = (e.target as Element).closest<HTMLElement>('[data-r]');
    if (!r) return;
    draggedTask = +r.dataset.r!;
    r.classList.add('rowDrag');
    e.dataTransfer!.effectAllowed = 'move';
  };
  $('#todos').ondragover = (e) => {
    if (draggedTask === null || !canReorder()) return; // filtered: a row can only go to the My day card
    e.preventDefault();
    const r = dropRow(e);
    for (const x of document.querySelectorAll('.rowOver')) if (x !== r) x.classList.remove('rowOver');
    r?.classList.add('rowOver');
  };
  $('#todos').ondrop = (e) => {
    e.preventDefault();
    const r = dropRow(e);
    if (r && draggedTask !== null && canReorder()) {
      const a = draggedTask;
      draggedTask = null;
      moveTask(a, +r.dataset.r!);
    }
  };
  $('#todos').ondragend = () => {
    draggedTask = null;
    drawTasks();
  };
  $('#taskTabs').onclick = (e) => {
    const v = (e.target as HTMLElement).dataset.v;
    if (v && S && v !== taskTab) {
      taskTab = v;
      drawTasks();
      playTransition('#todos');
    }
  };
  $('#taskFilter').onclick = () => {
    taskFilter = 'all';
    drawTasks();
  };
  $('#taskMenu').onclick = (e) => {
    if (!S) return;
    const b = (e.currentTarget as HTMLElement).getBoundingClientRect();
    if (taskTab !== 'task')
      return showMenu(b.right - 190, b.bottom + 6, [[L('New habit'), () => $('#newTask').focus()]]);
    const old = S.todos,
      doneCount = old.filter((t) => t.done).length;
    showMenu(b.right - 190, b.bottom + 6, [
      ...Object.keys(FILTER_TEXT).map((v): MenuItem => [
        L('Show: ') + FILTER_TEXT[v],
        () => {
          taskFilter = v;
          drawTasks();
        },
        taskFilter === v ? 'sel' : '',
      ]),
      null,
      [
        L('Complete all'),
        () => {
          let n = 0;
          for (const t of S.todos)
            if (!t.repeat && !t.done) {
              t.done = true;
              n++;
            }
          countDone(n);
          drawTasks();
          save();
        },
      ], // counted for the 7-day chart like single ones
      [
        L('Sort by priority'),
        () => {
          const o = S.todos.slice();
          S.todos.sort(
            (a, b) =>
              (b.priority || 0) - (a.priority || 0) || (a.done as unknown as number) - (b.done as unknown as number),
          );
          drawTasks();
          save();
          toast(L('Sorted'), L('Undo'), () => {
            S.todos = withAdded(o);
            drawTasks();
            save();
          });
        },
      ],
      null,
      [
        `${L('Clear completed (')}${doneCount})`,
        () => {
          if (!doneCount) return toast(L('No completed tasks'));
          S.todos = old.filter((t) => !t.done);
          drawTasks();
          save();
          toast(doneCount + Ln(' tasks deleted', doneCount, ' task deleted'), L('Undo'), () => {
            S.todos = withAdded(old);
            drawTasks();
            save();
          });
        },
        'danger',
      ],
    ]);
  };
  $('#taskDueBtn').onclick = () => {
    const open = $('#taskDue').hidden;
    showDue(open as boolean);
    if (open) $('#taskDue').focus();
  };
  $('#taskDue').oninput = () => $('#taskDueBtn').classList.toggle('full', !!$('#taskDue').value);
  $('#tform').onsubmit = (e) => {
    e.preventDefault();
    const t = $('#newTask').value.trim(),
      due = $('#taskDue').value;
    if (!t || !S) return;
    if (taskTab === 'habit') {
      S.habits.push({ name: t.slice(0, 100), days: {} });
      $('#newTask').value = '';
      drawTasks();
      save();
      return;
    }
    if (taskFilter !== 'all') taskFilter = 'all'; // a new task must not stay hidden by the filter
    const c = due ? { t } : parseTask(t); // a date typed in the text, unless one was picked
    S.todos.push(
      (newTask = due
        ? { text: t, done: false, due }
        : c.due
          ? { text: c.t, done: false, due: c.due }
          : { text: t, done: false }),
    );
    if (c.due) toast(L('Reminder: ') + shortDate(new Date(c.due)));
    $('#newTask').value = '';
    showDue(false);
    drawTasks();
    save();
  };
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  taskTab: (v: string) => (taskTab = v),
  taskFilter: (v: string) => (taskFilter = v),
});
