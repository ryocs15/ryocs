import { $, ICONS, PRIORITIES, SVG, dayStr, esc, formatTime, is12h } from './core';
import { eventName, eventOnDay, eventStart, openEvent } from './calendar';
import { cardOpen } from './cards';
import { eventColor } from './eventstyles';
import { durationText, setHtml } from './extras';
import { upcomingVisible } from './reminders';
import { setting, S } from './state';
import { toggleTask } from './tasks';
import { setters } from './test';
import type { CalEvent, Todo } from './types';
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
// what takes time on that day: timed events and planned tasks (except skip), cut at midnight and merged
export function busySlots(day: string, skip: Todo[] = []): Slot[] {
  const start = +new Date(day + 'T00:00'),
    end = new Date(start).setHours(24),
    merged: Slot[] = [];
  const l = [
    ...upcomingVisible()
      .filter((e) => e.start.dateTime)
      .map((e) => ({ from: +eventStart(e), to: +new Date(e.end?.dateTime || e.start.dateTime!) })),
    ...S.todos.filter((t) => t.plan && !skip.includes(t)).map(planSlot),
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
export const leftOver = () => S.todos.filter((t) => t.plan && !t.done && !t.plan.done && planSlot(t).to <= +planNow());
// ===== The card
export let planTab: 'today' | 'tomorrow' = 'today';
export const planDay = () => {
  const d = planNow();
  if (planTab === 'tomorrow') d.setDate(d.getDate() + 1);
  return dayStr(d);
};
const isDone = (t: Todo) => t.done || !!t.plan!.done,
  range = (s: Slot) => formatTime(new Date(s.from)) + '–' + formatTime(new Date(s.to)),
  timeCell = (ms: number) => `<span class="planTime">${formatTime(new Date(ms))}</span> `;
let shownEvents: CalEvent[] = [];
function taskRow(t: Todo, overlaps: boolean) {
  const i = S.todos.indexOf(t),
    s = planSlot(t),
    p = PRIORITIES[t.priority!] || PRIORITIES[0],
    done = isDone(t),
    // a finished repeating task has moved on to its next time: only the message's Undo brings it back
    fixed = !t.done && done;
  return `<div class="planRow planTask${done ? ' done' : ''}" data-plan="${i}">${timeCell(s.from)}<button class="dot" style="--c:${p.c}"${fixed ? ' disabled' : ''} aria-label="${t.done ? L('Undo') : L('Complete')}: ${esc(t.text)} (${p.name})"></button><span class="planWhat"><b title="${esc(t.text)}">${esc(t.text)}</b><small>${[range(s), overlaps && L('overlaps')].filter(Boolean).join(' · ')}</small></span></div>`;
}
export function drawPlan() {
  if (!S || !cardOpen('plan') || isHidden()) return;
  for (const b of $('#planDay').children as HTMLCollectionOf<HTMLElement>)
    b.setAttribute('aria-pressed', b.dataset.v === planTab);
  const day = planDay(),
    now = +planNow(),
    dayStart = +new Date(day + 'T00:00'),
    onDay = upcomingVisible().filter((e) => eventOnDay(e, day)),
    timed = onDay.filter((e) => e.start.dateTime),
    slotOf = (e: CalEvent) => ({ from: +eventStart(e), to: +new Date(e.end?.dateTime || e.start.dateTime!) }),
    planned = S.todos.filter((t) => t.plan?.start.slice(0, 10) === day),
    crosses = (a: Slot, b: Slot) => a.from < b.to && b.from < a.to;
  shownEvents = onDay;
  const items: [number, string][] = [
    ...timed.map((e): [number, string] => {
      const s = slotOf(e),
        from = Math.max(s.from, dayStart); // started the day before
      return [
        from,
        `<button class="planRow planEvent" data-planev="${onDay.indexOf(e)}" style="--c:${esc(eventColor(e))}">${timeCell(from)}<span class="planWhat"><b title="${esc(eventName(e))}">${esc(eventName(e))}</b><small>${range(s)}</small></span></button>`,
      ];
    }),
    ...planned.map((t): [number, string] => {
      const s = planSlot(t);
      return [
        s.from,
        taskRow(t, timed.some((e) => crosses(slotOf(e), s)) || planned.some((x) => x !== t && crosses(planSlot(x), s))),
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
  const allDay = onDay.filter((e) => !e.start.dateTime),
    buttons = () => [...$('#plan').querySelectorAll('button')],
    focused = buttons().indexOf(document.activeElement as HTMLButtonElement);
  $('#plan').classList.toggle('h12', is12h());
  setHtml(
    '#plan',
    (planned.length
      ? `<div class="planSum">${planned.filter(isDone).length}/${planned.length}${L(' done@plan')}</div>`
      : '') +
      (allDay.length
        ? `<div class="planAllDay">${allDay.map((e) => `<button data-planev="${onDay.indexOf(e)}" style="--c:${esc(eventColor(e))}">${esc(eventName(e))}</button>`).join('')}</div>`
        : '') +
      items.map((x) => x[1]).join('') +
      (planned.length || onDay.length ? '' : ` <p class="m">${L('Drag a task here, or click a free time.')}</p>`),
  );
  if (focused >= 0 && !$('#plan').contains(document.activeElement)) buttons()[focused]?.focus(); // redrawn under the keyboard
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
    if (b.dataset.planev) return openEvent(shownEvents[+b.dataset.planev]);
    const i = b.closest<HTMLElement>('[data-plan]')?.dataset.plan;
    if (i && b.classList.contains('dot')) toggleTask(+i);
  };
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  planNow: (v: typeof planNow) => (planNow = v),
  planTab: (v: typeof planTab) => (planTab = v),
});
