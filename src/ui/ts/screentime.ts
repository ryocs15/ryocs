import type { Replies, Reply } from './types';
import { $, api, notify, esc, dayStr } from './core';
import { showMenu } from './menu';
import { askForm } from './dialog';
import { menuGroup, cardSubmenu } from './clock';
import { isHidden } from './visibility';
import { setHtml, durationText } from './extras';
import { setting, S, save } from './state';
import { playTransition } from './tasks';
import { cardOpen } from './cards';
// Screen time: Rust counts seconds per program while this card is open (ekran.json, this PC only); the card asks once a minute,
// in the tray too while a daily limit is set. S.settings.hiddenPrograms: programs left out; S.settings.programLimits: {program: daily minutes}
export let screenData: { days: Record<string, Record<string, number>>; today: string } | null = null,
  screenWarned: { g: string; p: string[]; o: string[]; tp?: boolean; to?: boolean } | null = null,
  screenDay: string | null | undefined = null;
// program names come from Rust (the exe's own description); under a minute reads "<1 min", not "0 min"
export const screenDuration = (s: number) => (s > 0 && s < 60 ? '<' + durationText(6e4) : durationText(s * 1e3));
// S.settings.programNames: {measured name: name the user gave}; programs given the same name share one row. Hide and limit go by the shown name.
export const appDisplayName = (p: string) => setting('programNames')?.[p] || p;
export function sumDay(g: string) {
  const o: Record<string, number> = {};
  for (const [p, s] of Object.entries(screenData!.days[g] || {}))
    o[appDisplayName(p)] = (o[appDisplayName(p)] || 0) + s;
  return o;
}
// rename the row shown as p (every measured name behind it); an empty name, or the measured one, goes back to the measured names
export function renameApp(p: string, newName: string) {
  newName = String(newName || '')
    .trim()
    .slice(0, 60);
  const names = { ...setting('programNames') },
    measured = [
      ...new Set(
        Object.values(screenData?.days || {})
          .flatMap(Object.keys as (o: Record<string, number>) => string[])
          .concat(p),
      ),
    ].filter((k) => appDisplayName(k) === p);
  for (const k of measured)
    if (!newName || newName === k) delete names[k];
    else names[k] = newName;
  // the hide and the limit follow the row to its new name(s)
  const newNames = [...new Set(measured.map((k) => names[k] || k))].filter((n) => n !== p),
    limits = { ...setting('programLimits') },
    hidden = setting('hiddenPrograms') || [];
  if (newNames.length) {
    if (limits[p]) for (const n of newNames) limits[n] ??= limits[p];
    delete limits[p];
    S.settings.programLimits = limits;
    if (hidden.includes(p)) S.settings.hiddenPrograms = [...new Set(hidden.filter((x) => x !== p).concat(newNames))];
    // today's notifications follow too: a renamed program does not warn a second time
    if (screenWarned) {
      for (const k of ['p', 'o'] as const)
        if (screenWarned[k]?.includes(p))
          screenWarned[k] = [...new Set(screenWarned[k].filter((x) => x !== p).concat(newNames))];
      try {
        localStorage[STORAGE.screenWarned] = JSON.stringify(screenWarned);
      } catch {}
    }
  }
  S.settings.programNames = names;
  save();
  drawScreenTime();
}
export async function applyScreenTime(erase?: boolean) {
  drawScreenTime(await api('/api/screentime', { on: !!S && cardOpen('ekran'), ...(erase ? { delete: true } : {}) }));
}
export async function pollScreenTime() {
  if (
    S &&
    cardOpen('ekran') &&
    (!isHidden() || +setting('screenTimeLimit')! > 0 || Object.keys(setting('programLimits') || {}).length)
  )
    drawScreenTime(await api('/api/screentime', {}));
}
export function drawScreenTime(r?: Reply<Replies['/api/screentime']>) {
  if (r) {
    if (r.status !== 'ok' || !r.data?.days)
      return setHtml('#screenTime', L('<p class="m">Could not read screen time.</p>'));
    screenData = r.data;
  }
  if (!screenData) return;
  const hidden = Array.isArray(setting('hiddenPrograms')) ? setting('hiddenPrograms') : [],
    limits = setting('programLimits') || {},
    countOf = (g: string) => Object.entries(sumDay(g)).filter(([p, s]) => !hidden!.includes(p) && s > 0);
  const week = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - 6 + i);
      const g = i === 6 ? screenData!.today : dayStr(d);
      return {
        g,
        name: d.toLocaleDateString(LOC, { weekday: 'short' }),
        long: d.toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' }),
        t: countOf(g).reduce((t, x) => t + x[1], 0),
      };
    }),
    maxDay = Math.max(...week.map((g) => g.t), 1);
  // total daily limit (minutes): orange from 75%, red from 90%, a red card edge once passed; counts what the card counts, so hidden programs stay out of it
  const totalLimit = +setting('screenTimeLimit')! > 0 ? +setting('screenTimeLimit')! * 60 : 0,
    todayTotal = week[6].t,
    state = !totalLimit ? '' : todayTotal >= totalLimit * 0.9 ? 'over' : todayTotal >= totalLimit * 0.75 ? 'near' : '',
    reached = totalLimit && todayTotal >= totalLimit;
  warnScreenTime(sumDay(screenData!.today), limits, totalLimit && todayTotal);
  $('[data-card=ekran]')!.classList.toggle('scrOver', !!reached);
  // a clicked bar shows that day; today when nothing is picked or the picked day left the last 7
  const shown = week.find((x) => x.g === screenDay) || week[6];
  if (shown === week[6]) screenDay = null;
  const l = countOf(shown.g).sort((a, b) => b[1] - a[1]),
    total = shown.t,
    max = l[0]?.[1] || 1;
  // daily average of the 6 days before today that have any time
  const earlier = week.slice(0, 6).filter((g) => g.t > 0),
    average = earlier.length ? earlier.reduce((t, g) => t + g.t, 0) / earlier.length : 0,
    diff = total - average;
  setHtml(
    '#screenTime',
    `<div class="scrTotal${reached && !screenDay ? ' over' : ''}"><b>${screenDuration(total)}</b><small>${screenDay ? esc(shown.long) : L('today')}</small></div>` +
      (totalLimit && !screenDay
        ? `<div class="scrApp ${state}" title="${L('Daily total limit')}"><div class="meter"><i style="width:${Math.min(100, (100 * todayTotal) / totalLimit)}%"></i></div><small>${screenDuration(todayTotal)} / ${durationText(totalLimit * 1e3)}${reached ? L(' · limit reached') : ''}</small></div>`
        : '') +
      (l.length
        ? l
            .slice(0, 6)
            .map(([p, s]) => {
              const min = +limits[p] > 0 ? +limits[p] : 0;
              return `<div data-e="${esc(p)}" tabindex="0"><div class="sysRow"><span>${esc(p)}</span><small>${screenDuration(s)}${min ? ' / ' + durationText(min * 6e4) : ''}</small></div><div class="meter${min && s >= min * 60 ? ' full' : ''}"><i style="width:${(100 * s) / max}%"></i></div></div>`;
            })
            .join('')
        : screenDay
          ? L('<p class="m">Nothing measured that day.</p>')
          : L('<p class="m">Nothing measured yet. Time spent in programs adds up here while this card is open.</p>')) +
      `<div class="scrWeekBox"><div class="scrWeek" role="group" aria-label="${L('Last 7 days')}">${week.map((g) => `<button type="button" data-g="${g.g}" class="${g === shown ? 'current' : ''}" aria-pressed="${g === shown}" style="height:${Math.max(6, (100 * g.t) / maxDay)}%" title="${g.name}: ${durationText(g.t * 1e3)}" aria-label="${esc(g.long)}: ${durationText(g.t * 1e3)}"></button>`).join('')}</div>` +
      (average
        ? `<small class="scrAverage">${L('Daily avg. ') + screenDuration(average)}${total && Math.abs(diff) >= 60 ? ' · ' + (diff > 0 ? Lf('{0} above average', screenDuration(diff)) : Lf('{0} below average', screenDuration(-diff))) : ''}</small>`
        : '') +
      '</div>',
  );
  $('#screenTime .scrWeek')!.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-g]');
    if (b) {
      screenDay = b.dataset.g === screenDay || b.dataset.g === screenData!.today ? null : b.dataset.g;
      drawScreenTime();
      playTransition('#screenTime :is(.scrTotal,[data-e],p.m)');
    }
  };
}
// a daily limit: one notification 10 minutes before it (limits over 10 minutes) and one when it is passed, per program per day,
// remembered across restarts (in memory if storage fails). screenWarned: {g: day, p: passed, o: warned before}
export function warnScreenTime(today: Record<string, number>, limits: Record<string, number>, total: number) {
  if (!screenWarned)
    try {
      screenWarned = JSON.parse(localStorage[STORAGE.screenWarned] || 'null');
    } catch {}
  if (screenWarned?.g !== screenData!.today || !Array.isArray(screenWarned!.p))
    screenWarned = { g: screenData!.today, p: [] } as unknown as NonNullable<typeof screenWarned>;
  if (!Array.isArray(screenWarned!.o)) screenWarned!.o = [];
  let changed = false;
  for (const [p, min] of Object.entries(limits)) {
    const s = today[p] || 0;
    if (!(+min > 0)) continue;
    if (s >= min * 60 && !screenWarned!.p.includes(p)) {
      screenWarned!.p.push(p);
      changed = true;
      notify(L('Screen time limit'), p + L(": today's ") + durationText(min * 6e4) + L(' limit is reached.'));
    } else if (min > 10 && s < min * 60 && s >= (min - 10) * 60 && !screenWarned!.o.includes(p)) {
      screenWarned!.o.push(p);
      changed = true;
      notify(L('Screen time limit'), p + L(": 10 min left of today's limit."));
    }
  }
  const min = +setting('screenTimeLimit')!;
  if (total && min > 0) {
    if (total >= min * 60 && !screenWarned!.tp) {
      screenWarned!.tp = changed = true;
      notify(
        L('Screen time limit'),
        Lf("Today's total {0} limit is reached. Time for a break?", durationText(min * 6e4)),
      );
    } else if (min > 10 && total < min * 60 && total >= (min - 10) * 60 && !screenWarned!.to) {
      screenWarned!.to = changed = true;
      notify(L('Screen time limit'), L("10 min left of today's total limit."));
    }
  }
  if (changed)
    try {
      localStorage[STORAGE.screenWarned] = JSON.stringify(screenWarned);
    } catch {}
}
// total daily limit in minutes, 0 removes it; a changed limit may warn again today
export function saveTotalLimit(min: number) {
  if (min === (+setting('screenTimeLimit')! || 0)) return;
  if (min) S.settings.screenTimeLimit = min;
  else delete S.settings.screenTimeLimit;
  if (screenWarned) screenWarned.tp = screenWarned.to = false;
  save();
  drawScreenTime();
}
export async function askTotalLimit() {
  const min = +setting('screenTimeLimit')! || 360,
    v = await askForm(L('Daily total screen time limit'), [
      { label: L('Hours'), type: 'number', v: Math.floor(min / 60) },
      { label: L('Minutes'), type: 'number', v: min % 60 },
    ]);
  if (!v) return;
  const m = Math.round(Math.max(0, +v[0] || 0) * 60 + Math.max(0, +v[1] || 0));
  if (m > 0) saveTotalLimit(Math.min(1440, m));
}
export function saveAppLimit(p: string, min: number) {
  const o = { ...setting('programLimits') };
  if (min) o[p] = min;
  else delete o[p];
  S.settings.programLimits = o;
  if (screenWarned) {
    screenWarned.p = screenWarned.p.filter((x) => x !== p);
    screenWarned.o = (screenWarned.o || []).filter((x) => x !== p);
  }
  save();
  drawScreenTime();
}
// hidden programs: bring one back, or all
export function hiddenAppItems() {
  const hidden = setting('hiddenPrograms') || [],
    write = (l: string[]) => {
      if (l.length) S.settings.hiddenPrograms = l;
      else delete S.settings.hiddenPrograms;
      save();
      drawScreenTime();
    };
  return [
    ...hidden.map((p) => [L('Show: ') + p, () => write(hidden.filter((z) => z !== p))]),
    null,
    [L('Show all'), () => write([])],
  ];
}
export function screenTimeMenu(x: number, y: number, p: string) {
  const s = setting('programLimits') || {};
  showMenu(x, y, [
    ...menuGroup(
      L('Limit'),
      [
        s[p] ? L('Change daily limit…') : L('Set a daily limit…'),
        async () => {
          const v = await askForm(esc(p) + L(': daily limit'), [
              { label: L('Minutes'), type: 'number', v: s[p] || 60, required: true },
            ]),
            min = Math.round(+v?.[0]!);
          if (v && min > 0) saveAppLimit(p, Math.min(1440, min));
        },
      ],
      s[p] && [L('Remove limit'), () => saveAppLimit(p, 0)],
    ),
    ...menuGroup(
      L('List'),
      [
        L('Rename…'),
        async () => {
          const v = await askForm(L('Program name'), [{ label: L('Name'), v: p }]);
          if (v) renameApp(p, v[0]);
        },
      ],
      Object.values(setting('programNames') || {}).includes(p) && [L('Back to its own name'), () => renameApp(p, '')],
      [
        L('Hide from the list'),
        () => {
          S.settings.hiddenPrograms = [...(setting('hiddenPrograms') || []), p];
          save();
          drawScreenTime();
        },
      ],
    ),
    null,
    cardSubmenu('ekran'),
  ]);
}
