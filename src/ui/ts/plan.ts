import { eventStart } from './calendar';
import { upcomingVisible } from './reminders';
import { setting, S } from './state';
import { setters } from './test';
import type { Todo } from './types';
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
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  planNow: (v: typeof planNow) => (planNow = v),
});
