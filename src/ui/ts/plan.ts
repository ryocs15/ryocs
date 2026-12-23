import { $, ICONS, PRIORITIES, SVG, dayStr, esc, formatTime, is12h, localIso, shortDate, time24, toast } from './core';
import { eventName, eventOnDay, eventStart, openEvent } from './calendar';
import { cardOpen, setCardOpen } from './cards';
import { cardSubmenu } from './clock';
import { askForm } from './dialog';
import { eventColor } from './eventstyles';
import { durationText, setHtml } from './extras';
import { focusingOn, focusOn, focusRound, minutesOn } from './focus';
import { showMenu } from './menu';
import { upcomingVisible } from './reminders';
import { save, setting, S } from './state';
import { draggedTask, drawTasks, editTask, endTaskDrag, toggleTask } from './tasks';
import { locked } from './profile';
import { PLAYER_ICONS } from './spotify';
import { setters } from './test';
import type { CalEvent, MenuItem, Todo } from './types';
import { isHidden } from './visibility';
// My day: today's (or tomorrow's) events with planned tasks between them. A plan is Todo.plan; the reminder (Todo.due) is never touched.

// ===== Free time. All times in ms; day: 'YYYY-MM-DD'
export interface Slot {
  from: number;
  to: number;
}
const MIN = 6e4,
  SHORTEST = 15 * MIN; // a shorter gap is not offered
export let planNow = () => new Date();
export const planSlot = (t: Todo): Slot => {
  const from = +new Date(t.plan!.start);
  return { from, to: from + t.plan!.minutes * MIN };
};
export function dayWindow(day: string): Slot {
  const a = setting('planStart') ?? 8,
    b = setting('planEnd') ?? 22,
    ok = Number.isInteger(a) && Number.isInteger(b) && a >= 0 && b <= 24 && a < b,
    at = (h: number) => new Date(day + 'T00:00').setHours(h);
  return { from: at(ok ? a : 8), to: at(ok ? b : 22) };
}
// what takes time on that day: timed events and open planned tasks (except skip), cut at midnight and merged
export function busySlots(day: string, skip: Todo[] = []): Slot[] {
  const start = +new Date(day + 'T00:00'),
    end = new Date(start).setHours(24),
    merged: Slot[] = [];
  const l = [
    ...upcomingVisible()
      .filter((e) => e.start.dateTime)
      .map((e) => ({ from: +eventStart(e), to: +new Date(e.end?.dateTime || e.start.dateTime!) })),
    ...S.todos.filter((t) => t.plan && !isDone(t) && !skip.includes(t)).map(planSlot),
  ]
    .filter((s) => s.to >= start && s.from < end)
    .map((s) => ({ from: Math.max(s.from, start), to: Math.min(s.to, end) }))
    .sort((a, b) => a.from - b.from);
  for (const s of l) {
    const last = merged.at(-1);
    if (last && s.from < last.to) last.to = Math.max(last.to, s.to);
    else merged.push(s);
  }
  return merged;
}
export function freeSlots(day: string, skip?: Todo[]): Slot[] {
  const { from, to } = dayWindow(day),
    free: Slot[] = [];
  let at = Math.max(from, Math.ceil(+planNow() / (5 * MIN)) * 5 * MIN); // the past is not free
  for (const s of [...busySlots(day, skip), { from: to, to }]) {
    if (Math.min(s.from, to) - at >= SHORTEST) free.push({ from: at, to: Math.min(s.from, to) });
    at = Math.max(at, s.to);
  }
  return free;
}
// start of the first gap that holds so many minutes
export const firstFit = (day: string, minutes: number, skip?: Todo[]): number | null =>
  freeSlots(day, skip).find((s) => s.to - s.from >= minutes * MIN)?.from ?? null;
// open tasks whose planned time has passed, today or on an earlier day
export const leftOver = () =>
  S.todos.filter((t) => t.plan && !t.done && !t.plan.done && planSlot(t).to <= +planNow() && !focusingOn(t.text));
// ===== The card
export let planTab: 'today' | 'tomorrow' = 'today';
export const planDay = (tab: string = planTab) => {
  const d = planNow();
  if (tab === 'tomorrow') d.setDate(d.getDate() + 1);
  return dayStr(d);
};
const isDone = (t: Todo) => t.done || !!t.plan!.done,
  range = (s: Slot) => formatTime(new Date(s.from)) + '–' + formatTime(new Date(s.to)),
  timeCell = (ms: number) => `<span class="planTime">${formatTime(new Date(ms))}</span> `;
let shownEvents: CalEvent[] = [],
  shownTodos: Todo[] = [], // S.todos as the rows were drawn (data-plan is an index into it)
  scrolledTo = '', // the day whose list was scrolled to the current time
  dragged: Todo | null = null; // a planned row on its way to another free time
function taskRow(t: Todo, overlaps: boolean, late = false) {
  const i = S.todos.indexOf(t),
    s = planSlot(t),
    p = PRIORITIES[t.priority!] || PRIORITIES[0],
    done = isDone(t),
    // a finished repeating task has moved on to its next time: only the message's Undo brings it back
    fixed = !t.done && done,
    running = !done && focusingOn(t.text),
    minutes = minutesOn(t.text, dayStr(planNow())),
    play = running ? L('Pause') : L('Start focus');
  return `<div class="planRow planTask${done ? ' done' : ''}" data-plan="${i}" draggable="${!done}">${late ? '' : timeCell(s.from)}<button class="dot" style="--c:${p.c}"${fixed ? ' disabled' : ''} aria-label="${t.done ? L('Undo') : L('Complete')}: ${esc(t.text)} (${p.name})"></button><span class="planWhat"><b title="${esc(t.text)}">${esc(t.text)}</b><small>${[late ? shortDate(new Date(s.from)) : !running && durationText(s.to - s.from), overlaps && L('overlaps'), minutes && durationText(minutes * MIN) + L(' focus'), running && Lf('{0} min left', Math.ceil((focusRound.bitis - Date.now()) / MIN))].filter(Boolean).join(' · ')}</small></span>${done ? '' : `<button class="rb planPlay" aria-label="${play}: ${esc(t.text)}" title="${play}">${SVG(running ? PLAYER_ICONS.pause : PLAYER_ICONS.play)}</button>`}</div>`;
}
// The focused button of the card, found again after a redraw by what it belongs to: a row's number may mean another task then
function focusedButton(): (() => HTMLElement | null) | null {
  const b = document.activeElement?.closest<HTMLElement>('#plan button');
  if (!b) return null;
  const { gap, planev, left } = b.dataset,
    row = b.closest<HTMLElement>('[data-plan]');
  if (row) {
    const t = shownTodos[+row.dataset.plan!],
      part = b.classList.contains('dot') ? '.dot' : '.planPlay';
    return () => $(`#plan [data-plan="${S.todos.indexOf(t)}"] ${part}`);
  }
  if (planev) {
    const id = shownEvents[+planev]?.id;
    return () => $(`#plan [data-planev="${shownEvents.findIndex((e) => e.id === id)}"]`);
  }
  if (left) return () => $(`#plan [data-left="${left}"]`);
  // the current free time starts later every 5 minutes
  return () =>
    [...$('#plan').querySelectorAll<HTMLElement>('[data-gap]')].find((x) => +x.dataset.gap! >= +gap!) || null;
}
export function drawPlan() {
  if (!cardOpen('plan') || isHidden()) scrolledTo = ''; // opened again: from the current time
  if (!S || !cardOpen('plan') || isHidden() || dragged || draggedTask !== null) return; // a drag must keep its row; its end draws
  for (const b of $('#planDay').children as HTMLCollectionOf<HTMLElement>)
    b.setAttribute('aria-pressed', b.dataset.v === planTab);
  const day = planDay(),
    now = +planNow(),
    dayStart = +new Date(day + 'T00:00'),
    onDay = upcomingVisible().filter((e) => eventOnDay(e, day)),
    timed = onDay.filter((e) => e.start.dateTime),
    slotOf = (e: CalEvent) => ({ from: +eventStart(e), to: +new Date(e.end?.dateTime || e.start.dateTime!) }),
    dayEnd = new Date(dayStart).setHours(24),
    // that day's tasks, one that goes on over midnight, and an older one whose focus round runs (it must keep its pause button)
    planned = S.todos.filter((t) => {
      if (!t.plan) return false;
      const s = planSlot(t);
      return (
        (s.from < dayEnd && s.to > dayStart) ||
        (planTab === 'today' && s.from < dayStart && !isDone(t) && focusingOn(t.text))
      );
    }),
    crosses = (a: Slot, b: Slot) => a.from < b.to && b.from < a.to;
  const late = planTab === 'today' ? leftOver() : [];
  const focusKey = focusedButton();
  shownEvents = onDay;
  shownTodos = S.todos.slice();
  const items: [number, string][] = [
    ...timed.map((e): [number, string] => {
      const s = slotOf(e),
        from = Math.max(s.from, dayStart); // started the day before
      return [
        from,
        `<button class="planRow planEvent" data-planev="${onDay.indexOf(e)}" style="--c:${esc(eventColor(e))}">${timeCell(from)}<span class="planWhat"><b title="${esc(eventName(e))}">${esc(eventName(e))}</b><small>${durationText(s.to - s.from)}</small></span></button>`,
      ];
    }),
    ...planned
      .filter((t) => !late.includes(t))
      .map((t): [number, string] => {
        const s = planSlot(t);
        return [
          Math.max(s.from, dayStart),
          taskRow(
            t,
            timed.some((e) => crosses(slotOf(e), s)) ||
              planned.some((x) => x !== t && !isDone(x) && crosses(planSlot(x), s)),
            s.from < dayStart,
          ),
        ];
      }),
    ...freeSlots(day).map((s): [number, string] => [
      s.from,
      `<button class="planRow planGap" data-gap="${s.from}">${timeCell(s.from)}<span class="planWhat">${SVG(ICONS.plus)}${L('Free')} · ${durationText(s.to - s.from)}</span></button>`,
    ]),
  ].sort((a, b) => a[0] - b[0]);
  const next = items.findIndex((x) => x[0] >= now),
    at = next < 0 ? items.length : next;
  if (day === dayStr(new Date(now)) && at > 0)
    items.splice(at, 0, [now, `<div class="planNow"><span>${formatTime(new Date(now))}</span></div>`]);
  // each name once: tasks with the same name share their minutes
  const focused = [...new Set(planned.map((t) => t.text))].reduce((n, x) => n + minutesOn(x, day), 0);
  $('#planSum').textContent = [
    planned.length && `${planned.filter(isDone).length}/${planned.length}${L(' done@plan')}`,
    focused && durationText(focused * MIN) + L(' focus'),
    late.length && `${late.length}${Ln(' left over', late.length)}`,
  ]
    .filter(Boolean)
    .join(' · ');
  const allDay = onDay.filter((e) => !e.start.dateTime);
  $('#plan').classList.toggle('h12', is12h());
  setHtml(
    '#plan',
    (allDay.length
      ? `<div class="planAllDay">${allDay.map((e) => `<button data-planev="${onDay.indexOf(e)}" style="--c:${esc(eventColor(e))}">${esc(eventName(e))}</button>`).join('')}</div>`
      : '') +
      items.map((x) => x[1]).join('') +
      (late.length
        ? `<div class="planLeft"><h3>${L('Left over')} (${late.length})</h3>${late.map((t) => taskRow(t, false, true)).join('')}<div class="planMove"><button class="btn k" data-left="today"${freeSlots(day).length ? '' : ' disabled'}>${L('Later today')}</button><button class="btn k" data-left="tomorrow">${L('Tomorrow')}</button></div></div>`
        : '') +
      (planned.length || onDay.length || late.length
        ? ''
        : ` <p class="m">${L('Drag a task here, or click a free time.')}</p>`),
  );
  if (scrolledTo !== day) {
    scrolledTo = day;
    const now = $('#plan .planNow'),
      before = now?.previousElementSibling as HTMLElement | null; // the row that is going on stays in view
    $('#plan').scrollTop = before ? before.offsetTop - $('#plan').offsetTop - 4 : 0;
  }
  if (focusKey && !$('#plan').contains(document.activeElement)) focusKey()?.focus(); // redrawn under the keyboard
}
// ===== Planning a task
const LENGTH = 30; // minutes, for a task that had no plan before
export function planAt(t: Todo, start: number, minutes = t.plan?.minutes ?? LENGTH) {
  t.plan = { start: localIso(new Date(start)), minutes };
  drawPlan();
  save();
}
const noRoom = () => {
  toast(L('No free time left'));
  return false;
};
// in the gap at that time: as long as last time, but never longer than the gap (the gap may have begun since it was drawn)
export function planInGap(t: Todo, start: number) {
  const gap = freeSlots(dayStr(new Date(start)), [t]).find((s) => s.to > start);
  if (!gap) return noRoom();
  const from = Math.max(start, gap.from);
  planAt(t, from, Math.min(t.plan?.minutes ?? LENGTH, Math.max(5, Math.floor((gap.to - from) / MIN))));
  return true;
}
export function planFirst(t: Todo, day: string) {
  const start = firstFit(day, t.plan?.minutes ?? LENGTH, [t]) ?? freeSlots(day, [t])[0]?.from;
  if (start === undefined) return noRoom();
  planInGap(t, start);
  const s = planSlot(t);
  toast(`${L('Planned: ')}${day === planDay('tomorrow') ? L('tomorrow ') : ''}${range(s)}`);
  return true;
}
export function unplan(t: Todo) {
  const old = t.plan;
  delete t.plan;
  drawPlan();
  save();
  toast(L('Taken off the plan'), L('Undo'), () => {
    if (!t.plan) t.plan = old; // planned again in the meantime: that one stays
    drawPlan();
    save();
  });
}
// all left over tasks, in order, into the first gaps that hold them; what does not fit stays
export function moveLeftOver(day: string) {
  const l = leftOver(),
    old = l.map((t) => t.plan);
  l.forEach((t, k) => {
    const start = firstFit(day, t.plan!.minutes, l.slice(k));
    if (start !== null) t.plan = { ...t.plan!, start: localIso(new Date(start)) };
  });
  const stay = l.filter((t, k) => t.plan === old[k]).length,
    n = l.length - stay,
    moved = l.map((t) => t.plan);
  drawPlan();
  save();
  toast(
    `${n}${Ln(' tasks moved', n, ' task moved')}${stay ? `, ${stay}${Ln(' did not fit', stay)}` : ''}`,
    L('Undo'),
    () => {
      l.forEach((t, k) => t.plan === moved[k] && (t.plan = old[k])); // not one planned again in the meantime
      drawPlan();
      save();
    },
  );
}
export async function askPlan(t: Todo) {
  const today = planDay('today'),
    tomorrow = planDay('tomorrow'), // the days shown in the form, also when it is saved after midnight
    first = firstFit(today, LENGTH, [t]),
    current = t.plan && planSlot(t).to > +planNow() ? t.plan.start.slice(11) : '', // a passed time is no suggestion
    v = await askForm(L('Plan'), [
      {
        label: L('Day'),
        options: { today: L('Today'), tomorrow: L('Tomorrow') },
        v: t.plan?.start.startsWith(tomorrow) ? 'tomorrow' : 'today',
      },
      {
        label: L('Start time'),
        type: 'time',
        v: current || (first ? time24(new Date(first)) : ''),
        required: 1,
      },
      { label: L('Duration (minutes)'), type: 'number', v: t.plan?.minutes ?? LENGTH, required: 1 },
    ]);
  if (!v || !/^\d\d:\d\d$/.test(v[1])) return;
  planAt(
    t,
    +new Date((v[0] === 'tomorrow' ? tomorrow : today) + 'T' + v[1]),
    Math.min(720, Math.max(5, Math.round(+v[2]) || LENGTH)),
  );
}
export const planMenuItems = (t: Todo): MenuItem[] => [
  [L('Today'), () => planFirst(t, planDay('today'))],
  [L('Tomorrow'), () => planFirst(t, planDay('tomorrow'))],
  [L('Choose a time…'), () => askPlan(t)],
  ...(t.plan ? [[L('Take off the plan'), () => unplan(t)] as MenuItem] : []),
];
export function planMenu(x: number, y: number, i: number) {
  const t = S.todos[i];
  showMenu(x, y, [
    ...(isDone(t)
      ? []
      : ([
          [focusingOn(t.text) ? L('Pause') : L('Start focus'), () => focusOn(t.text)],
          [L('Choose a time…'), () => askPlan(t)],
          [
            L('Length'),
            [15, 30, 45, 60, 90, 120].map((m): MenuItem => [
              durationText(m * MIN),
              () => planAt(t, planSlot(t).from, m),
              t.plan!.minutes === m ? 'sel' : '',
            ]),
          ],
        ] as MenuItem[])),
    [L('Take off the plan'), () => unplan(t)],
    [L('Edit task…'), () => editTask(i)],
    null,
    cardSubmenu('plan'),
  ]);
}
// tasks for a free time: overdue and due that day first, then by priority
export function gapMenu(x: number, y: number, start: number) {
  const day = dayStr(new Date(start)),
    due = (t: Todo) => (t.due && t.due.slice(0, 10) <= day ? t.due : '~'),
    l = S.todos
      .filter((t) => !t.done && t.plan?.start.slice(0, 10) !== day)
      .sort((a, b) => (due(a) < due(b) ? -1 : due(a) > due(b) ? 1 : (b.priority || 0) - (a.priority || 0)))
      .slice(0, 12);
  showMenu(x, y, [
    ...l.map((t): MenuItem => [
      t.text.length > 50 ? [...t.text].slice(0, 49).join('') + '…' : t.text,
      () => planInGap(t, start),
    ]),
    null,
    [
      L('New task…'),
      async () => {
        const v = await askForm(L('New task'), [{ label: L('Task'), required: 1 }]);
        if (!v?.[0]) return;
        const t: Todo = { text: v[0].slice(0, 200), done: false };
        S.todos.push(t);
        planInGap(t, start);
        drawTasks();
        save();
      },
    ],
  ]);
}
const clearDrop = () => {
  for (const x of document.querySelectorAll('#plan .rowOver')) x.classList.remove('rowOver');
};
const endDrag = () => {
  clearDrop();
  dragged = null;
  endTaskDrag();
  drawPlan();
};
// Tells people once that the card exists (it starts closed): at the start after the first-run tips, when the window is opened, after the PIN
export function showPlanTip() {
  if (!S || locked || isHidden() || setting('planTip') || !setting('tipsShown')) return;
  if (document.querySelector('dialog[open]') || $('#toast').matches(':popover-open')) return; // next time
  S.settings.planTip = true;
  save();
  if (!cardOpen('plan'))
    toast(L('New: plan your day with your tasks and calendar'), L('Show card'), () => {
      setCardOpen('plan', true);
      $('main [data-card=plan]')!.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
}
// wiring, run once by main.ts at startup
export function initPlan() {
  $('#planDay').onclick = (e) => {
    const v = (e.target as HTMLElement).dataset.v;
    if (!v || !S) return;
    planTab = v as typeof planTab;
    drawPlan();
  };
  $('#plan').onclick = (e) => {
    const b = (e.target as Element).closest('button');
    if (!b) return;
    if (b.dataset.left) return moveLeftOver(planDay(b.dataset.left));
    if (b.dataset.gap) {
      const r = b.getBoundingClientRect();
      return gapMenu(e.clientX || r.left + 12, e.clientY || r.bottom, +b.dataset.gap);
    }
    if (b.dataset.planev) return openEvent(shownEvents[+b.dataset.planev]);
    const i = b.closest<HTMLElement>('[data-plan]')?.dataset.plan;
    if (i && b.classList.contains('dot')) toggleTask(+i);
    else if (i) focusOn(S.todos[+i].text);
  };
  $('#plan').ondragstart = (e) => {
    const r = (e.target as Element).closest<HTMLElement>('[data-plan]');
    if (!r) return;
    dragged = S.todos[+r.dataset.plan!];
    e.dataTransfer!.effectAllowed = 'move';
  };
  $('#plan').ondragover = (e) => {
    const gap = (e.target as Element).closest('[data-gap]');
    for (const x of document.querySelectorAll('#plan .rowOver')) if (x !== gap) x.classList.remove('rowOver');
    if (!gap || (!dragged && draggedTask === null)) return;
    e.preventDefault();
    gap.classList.add('rowOver');
  };
  $('#plan').ondrop = (e) => {
    const gap = (e.target as Element).closest<HTMLElement>('[data-gap]'),
      t = dragged ?? (draggedTask === null ? null : S.todos[draggedTask]);
    if (!gap || !t || t.done) return;
    e.preventDefault();
    planInGap(t, +gap.dataset.gap!); // drawn by the end of the drag
  };
  $('#plan').ondragend = endDrag;
  addEventListener('dragend', clearDrop); // a drag from the Tasks card that was cancelled
  // the list was redrawn under a drag, so its end never came: no pointer moves while something is dragged
  addEventListener('pointermove', () => (dragged || draggedTask !== null) && endDrag());
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  planNow: (v: typeof planNow) => (planNow = v),
  planTab: (v: typeof planTab) => (planTab = v),
});
