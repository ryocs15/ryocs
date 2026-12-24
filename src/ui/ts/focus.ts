import { $, ICONS, SVG, api, heldNotices, heldText, esc, dayStr, pad2, toast } from './core';
import { showMenu } from './menu';
import { askForm } from './dialog';
import { countdownWindow } from './clock';
import { weekBars, setHtml, durationText } from './extras';
import { setting, S, save } from './state';
import { popNumber } from './tasks';
import { drawPlan } from './plan';
import { PLAYER_ICONS } from './spotify';
import { setters } from './test';

// Focus timer; the end time is stored, so timers slowed down in the background do not drift
export const FOCUS_DEFAULTS = { calisma: 25, mola: 5 },
  focusMinutes = (m: 'calisma' | 'mola') =>
    setting(m === 'calisma' ? 'workMinutes' : 'breakMinutes') || FOCUS_DEFAULTS[m],
  focusSeconds = (m: 'calisma' | 'mola') => focusMinutes(m) * 60;
export interface FocusRound {
  mod: 'calisma' | 'mola';
  kalan: number;
  bitis: number;
  uzun?: boolean | number;
  min?: number; // its length, set when it starts: a later change of the settings is for the next round
}
export let focusRound: FocusRound,
  focusRestored = false;
export const setFocusRound = (v: FocusRound) => {
  focusRound = v;
}; // other modules assign through these (an imported binding is read-only)
// Long break: after every N-th work round of the day (card settings; 0 minutes turns it off)
export const longBreakMinutes = () => {
    const v = setting('longBreak');
    return typeof v === 'number' ? v : 15;
  },
  longBreakEvery = () => setting('longBreakEvery') || 4;
export const roundSeconds = () =>
  focusRound.min
    ? focusRound.min * 60
    : focusRound.uzun
      ? longBreakMinutes() * 60
      : focusSeconds(focusRound.mod as 'calisma' | 'mola'); // length of the current round
// a length was changed: only a round of that kind that has not started takes it
export function lengthChanged(m: 'calisma' | 'mola') {
  if (!focusRound.min && !focusRound.uzun && focusRound.mod === m) focusRound.kalan = focusSeconds(m);
  drawFocus();
}
// the next round after the current one ends or is skipped; a finished work round counts toward the long break
export function nextRound(counted: boolean): FocusRound {
  if (focusRound.mod === 'mola') return { mod: 'calisma', kalan: focusSeconds('calisma'), bitis: 0 };
  const n = S?.focusDays[dayStr(new Date())] || 0,
    isLong = counted && longBreakMinutes() > 0 && n > 0 && n % longBreakEvery() === 0;
  return isLong
    ? { mod: 'mola', uzun: 1, kalan: longBreakMinutes() * 60, bitis: 0 }
    : { mod: 'mola', kalan: focusSeconds('mola'), bitis: 0 };
}
export function focusSilent() {
  return setting('doNotDisturb') !== false && focusRound.mod === 'calisma' && focusRound.bitis > Date.now();
}
// mode names: the user's own (card settings) or Work / Break
export const modeName = (m: string, isLong?: boolean | number) =>
  isLong
    ? L('Long break')
    : String(setting(m === 'calisma' ? 'workLabel' : 'breakLabel') || '')
        .trim()
        .slice(0, 20) || (m === 'calisma' ? L('Work') : L('Break'));
// notification when a round ends, with the "what I'm working on" text
export const focusText = (nextMode: string, isLong?: boolean | number) => {
  const what = setting('focusTask') ? ` (${setting('focusTask')})` : '';
  return nextMode === 'mola'
    ? `${modeName('calisma')}${L(' done')}${what}. ${modeName('mola', isLong)}: ${isLong ? longBreakMinutes() : focusMinutes('mola')}${L(' min.')}`
    : `${modeName('mola')}${L(' over. Next: ')}${modeName('calisma')}${what}.`;
};
// ===== Focus on a task. Tasks and rounds are matched by name: two tasks with the same name share their minutes.
// The note holds 60 characters; the host refuses to save half an emoji
export const focusName = (text: string) => text.slice(0, 60).replace(/[\ud800-\udbff]$/, '');
export const focusingOn = (text: string) =>
  focusRound.mod === 'calisma' && focusRound.bitis > Date.now() && setting('focusTask') === focusName(text);
export const minutesOn = (text: string, day: string) =>
  (S.focusLog || []).reduce((n, x) => n + (x.day === day && x.task === focusName(text) ? x.minutes : 0), 0);
// starts a work round for the task, or pauses the one that runs for it
export function focusOn(text: string) {
  const same = setting('focusTask') === focusName(text);
  if (focusingOn(text)) focusRound.bitis = 0;
  else if (focusRound.mod !== 'calisma' || !focusRound.bitis) {
    // a paused round goes on only for its own task
    if (!same || focusRound.mod !== 'calisma')
      focusRound = { mod: 'calisma', kalan: focusSeconds('calisma'), bitis: 0 };
    focusRound.bitis = Date.now() + focusRound.kalan * 1000;
  } // a round that runs for something else goes on and counts for this task, as when the note is changed by hand
  S.settings.focusTask = focusName(text);
  save();
  drawFocus();
  drawPlan();
}
export function renameFocus(from: string, to: string) {
  const a = focusName(from),
    b = focusName(to);
  for (const x of S.focusLog || []) if (x.task === a) x.task = b;
  if (setting('focusTask') === a) S.settings.focusTask = b;
  drawFocusNote();
  drawFocusStats();
}
type DrawFocusEx = typeof drawFocus & { last?: string; state?: string };
type FocusStatsEx = typeof drawFocusStats & { last?: number };
export function drawFocus() {
  if (focusRound.bitis) {
    focusRound.min ??= roundSeconds() / 60;
    focusRound.kalan = Math.max(0, Math.round((focusRound.bitis - Date.now()) / 1000));
    // the data must be loaded first: a round that ended while RYOCS was closed is counted, not lost at startup
    if (!focusRound.kalan && S) {
      if (focusRound.mod === 'calisma') {
        const g = dayStr(new Date(focusRound.bitis));
        S.focusDays[g] = (S.focusDays[g] || 0) + 1;
        (S.focusLog ??= []).push(
          setting('focusTask')
            ? { day: g, minutes: focusRound.min, task: setting('focusTask') }
            : { day: g, minutes: focusRound.min },
        );
        save();
        drawFocusStats();
      }
      const ring = $('.ring')!;
      ring.classList.add('finished');
      ring.onanimationend = () => ring.classList.remove('finished'); // round finished: the ring glows
      const n = heldNotices.length,
        y = nextRound(true),
        fresh = Date.now() - focusRound.bitis < 6e4; // not fresh: ended while RYOCS was closed
      if (fresh)
        api('/api/notify', {
          title: L('Focus'),
          text: focusText(y.mod, y.uzun),
          text2: n ? `${L('During focus ')}${n}${Ln(' notifications: ', n, ' notification: ')}` + heldText() : '',
        });
      focusRound = { ...y, bitis: setting('focusAuto') && fresh ? Date.now() + y.kalan * 1000 : 0 }; // card setting: the next round starts by itself (not after RYOCS was closed for a while)
    }
  }
  if (heldNotices.length && !focusSilent()) {
    const n = heldNotices.length;
    api('/api/notify', {
      title: `${L('During focus ')}${n}${Ln(' notifications', n, ' notification')}`,
      text: heldText(),
    });
  } // paused/reset/setting turned off
  const roundJson = JSON.stringify(focusRound);
  if (roundJson !== (drawFocus as DrawFocusEx).last) {
    (drawFocus as DrawFocusEx).last = roundJson;
    try {
      localStorage[STORAGE.focusRound] = roundJson;
    } catch {}
  } // written only when it changes (not every second while paused)
  $('#focusTime').textContent = pad2((focusRound.kalan / 60) | 0) + ':' + pad2(focusRound.kalan % 60);
  $('#ringProgress').style.strokeDashoffset = (289 *
    (1 - Math.min(1, focusRound.kalan / roundSeconds()))) as unknown as string;
  $('#ringProgress').style.stroke = focusRound.mod === 'calisma' ? 'var(--accent)' : '#e9a25b';
  $('#focusMode').textContent = modeName(focusRound.mod, focusRound.uzun);
  $('.ring')!.title =
    modeName(focusRound.mod, focusRound.uzun) + ' · ' + roundSeconds() / 60 + L(' min · right-click: skip, +5 min');
  drawFocusNote();
  const state = focusRound.mod + !!focusRound.bitis;
  if (state !== (drawFocus as DrawFocusEx).state) {
    (drawFocus as DrawFocusEx).state = state;
    drawPlan();
  }
  const label = focusRound.bitis ? L('Pause') : focusRound.kalan < roundSeconds() ? L('Resume') : L('Start'),
    mainButton = $('#focusStart');
  if (mainButton.title !== label) {
    mainButton.title = label;
    mainButton.setAttribute('aria-label', label);
    mainButton.innerHTML = SVG(focusRound.bitis ? PLAYER_ICONS.pause : PLAYER_ICONS.play);
  }
}
export function drawFocusStats() {
  if (!S) return;
  drawPlan();
  const g = [...Array(7)].map((_, k): [Date, number] => {
      const d = new Date();
      d.setDate(d.getDate() - 6 + k);
      return [d, +S.focusDays[dayStr(d)] || 0];
    }),
    max = Math.max(4, ...g.map((x) => x[1]));
  $('#focusStats').innerHTML =
    `${L('<span class="spark" role="img" aria-label="Last 7 days: ')}${g.map(([d, n]) => d.toLocaleDateString(LOC, { weekday: 'short' }) + ' ' + n).join(', ')}">${g.map(([d, n]) => `<i style="height:${Math.max(2, (n / max) * 14)}px" title="${d.toLocaleDateString(LOC, { weekday: 'long' })}: ${n}${Ln(' rounds', n, ' round')}"></i>`).join('')}</span>${g[6][1]}${Ln(' rounds', g[6][1], ' round')}`;
  $('#focusStats').title = `${L('Today ')}${g[6][1]}${Ln(' focus rounds', g[6][1], ' focus round')}`;
  if ((drawFocusStats as FocusStatsEx).last !== undefined && (drawFocusStats as FocusStatsEx).last! < g[6][1])
    popNumber($('#focusStats'));
  (drawFocusStats as FocusStatsEx).last = g[6][1];
  // extra (on a tall card): today, streak, daily goal, the large 7-day chart
  const todayRounds = g[6][1],
    todayMinutes = (S.focusLog || []).reduce((n, x) => n + (x.day === dayStr(new Date()) ? x.minutes : 0), 0),
    goal = +setting('dailyGoal')! || 4;
  let streak = 0;
  for (let d = new Date(), k = 0; k < 90; k++, d.setDate(d.getDate() - 1)) {
    if (S.focusDays[dayStr(d)]) streak++;
    else if (k) break;
  }
  setHtml(
    '#focusExtra',
    `${L('<div><div class="splitRow" style="margin:0 0 6px;font-size:calc(12px * var(--text))"><span>Today <b>')}${todayRounds}${Ln(' rounds · ', todayRounds, ' round · ')}${todayMinutes}${L(' min</b></span><span>')}${streak ? streak + Ln('-day streak', streak) : L('No streak')}</span></div>` +
      `<div class="meter"><i style="width:${Math.min(100, (todayRounds / goal) * 100)}${L('%"></i></div><div class="splitRow"><span>Daily goal</span><span>')}${todayRounds}/${goal}${todayRounds >= goal ? ' ✓' : ''}</span></div></div>` +
      `${L('<div><h3>Last 7 days</h3>')}${weekBars(S.focusDays, L('rounds'))}</div>` +
      drawFocusTopics(),
  );
}
// This week by "working on" text (when the card is large): minutes of finished work rounds in the last 7 days
export function drawFocusTopics() {
  const start = dayStr(new Date(Date.now() - 6 * 864e5)),
    t: Record<string, number> = {};
  for (const x of S.focusLog || [])
    if (x.day >= start) {
      const k = x.task || L('No note');
      t[k] = (t[k] || 0) + x.minutes;
    }
  const l = Object.entries(t)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4),
    max = l[0]?.[1] || 1;
  return l.length
    ? `<div class="focusByTask"><h3>${L('This week by task')}</h3>${l.map(([k, v]) => `<div><span title="${esc(k)}">${esc(k)}</span><small>${durationText(v * 6e4)}</small><i style="width:${(v / max) * 100}%"></i></div>`).join('')}</div>`
    : '';
}
// Free timer ("10 min tea"): a single timer independent of focus. The end time is in localStorage: it continues after a restart.
// Paused: dur = the milliseconds left (bitis is then not used). Shown on the focus card and on the clock card.
export let timer: { ad: string; bitis: number; dur?: number } | null = null;
try {
  timer = JSON.parse(localStorage[STORAGE.timer] || 'null');
} catch {}
export const setTimer = (v: typeof timer) => {
  timer = v;
}; // other modules assign through these (an imported binding is read-only)
if (!timer || typeof timer.ad !== 'string' || !(timer.bitis > 0 || timer.dur! > 0)) timer = null;
export const saveTimer = () => {
  try {
    timer ? (localStorage[STORAGE.timer] = JSON.stringify(timer)) : localStorage.removeItem(STORAGE.timer);
  } catch {}
};
export const setTimerLength = (k: number) =>
  (k >= 3600 ? ((k / 3600) | 0) + ':' + pad2(((k % 3600) / 60) | 0) : pad2((k / 60) | 0)) + ':' + pad2(k % 60);
export const timerLeft = () =>
  timer ? Math.max(0, Math.round((timer.dur! > 0 ? timer.dur! : timer.bitis - Date.now()) / 1000)) : 0;
export function pauseTimer() {
  if (!timer) return;
  if (timer.dur! > 0) {
    timer.bitis = Date.now() + timer.dur!;
    delete timer.dur;
  } else timer.dur = Math.max(1e3, timer.bitis - Date.now());
  saveTimer();
  drawFreeTimer();
}
export function drawFreeTimer() {
  if (timer && !(timer.dur! > 0) && timer.bitis <= Date.now()) {
    if (S) {
      api('/api/notify', { title: L('Timer'), text: timer.ad + L(' is up.') });
      /* a timer the user set: comes through during do-not-disturb too */ toast(timer.ad + L(' is up'));
    } else return;
    timer = null;
    saveTimer();
  } // do not notify before the data loads (lock/startup)
  const paused = timer?.dur! > 0,
    cancelText = L('Cancel timer'),
    pauseText = paused ? L('Resume@timer') : L('Pause');
  setHtml(
    '#freeTimer',
    timer
      ? `<span>${esc(timer.ad)} · <b class="${paused ? 'paused' : ''}" data-sy="d" role="button" tabindex="0" title="${pauseText}" aria-label="${pauseText}: ${setTimerLength(timerLeft())}">${setTimerLength(timerLeft())}</b></span><button class="mb" data-sy="x" aria-label="${cancelText}" title="${cancelText}">${SVG(ICONS.close)}</button>`
      : `<button class="btn k" data-sy="new" title="${L('Start a free timer (e.g. 10 min tea)')}">${SVG(ICONS.plus)}${L('Timer</button>')}`,
  );
  drawClockTimers();
}
export async function startTimer() {
  const v = await askForm(
    L('Start timer'),
    [
      { label: L('Name'), v: localStorage[STORAGE.timerName] || L('Tea'), required: 1 },
      { label: L('Duration (minutes)'), type: 'number', v: localStorage[STORAGE.timerMinutes] || 10, required: 1 },
    ],
    L('Start'),
  );
  if (!v) return;
  const min = Math.min(600, Math.max(1, Math.round(+v[1]) || 0));
  if (!v[0]) return;
  timer = { ad: v[0].slice(0, 40), bitis: Date.now() + min * 6e4 };
  saveTimer();
  try {
    localStorage[STORAGE.timerName] = timer.ad;
    localStorage[STORAGE.timerMinutes] = min;
  } catch {}
  drawFreeTimer();
}
// Stopwatch on the clock card: stopwatch = {bas: start ms while running (0: paused), top: ms counted before}; kept across restarts
export let stopwatch: { bas: number; top: number } | null = null;
try {
  stopwatch = JSON.parse(localStorage[STORAGE.stopwatch] || 'null');
} catch {}
if (!stopwatch || !(stopwatch.bas >= 0) || !(stopwatch.top >= 0)) stopwatch = null;
export const saveStopwatch = () => {
  try {
    stopwatch
      ? (localStorage[STORAGE.stopwatch] = JSON.stringify(stopwatch))
      : localStorage.removeItem(STORAGE.stopwatch);
  } catch {}
};
export const stopwatchMs = () => (stopwatch ? stopwatch.top + (stopwatch.bas ? Date.now() - stopwatch.bas : 0) : 0);
export function pauseStopwatch() {
  if (!stopwatch) return;
  if (stopwatch.bas) {
    stopwatch.top = stopwatchMs();
    stopwatch.bas = 0;
  } else stopwatch.bas = Date.now();
  saveStopwatch();
  drawClockTimers();
}
export function startStopwatch() {
  stopwatch = { bas: Date.now(), top: 0 };
  saveStopwatch();
  drawClockTimers();
}
export function stopStopwatch() {
  stopwatch = null;
  saveStopwatch();
  drawClockTimers();
}
// the clock card's line for the running timer and stopwatch: click pauses / resumes, × stops
export function drawClockTimers() {
  const seconds = stopwatch ? Math.floor(stopwatchMs() / 1000) : 0,
    stopText = L('Stop');
  const p = (name: string, cls: string, timeText: string, stopped: boolean, dataName: string) =>
    `<span class="runItem ${cls}"><b class="${stopped ? 'paused' : ''}" data-ss="${dataName}" role="button" tabindex="0" title="${stopped ? L('Resume@timer') : L('Pause')}">${name}${timeText}</b><button class="mb" data-ss="${dataName}x" aria-label="${stopText}" title="${stopText}">${SVG(ICONS.close)}</button></span>`;
  setHtml(
    '#clockTimers',
    (timer ? p('⏳ ' + esc(timer.ad) + ' · ', 'sy', setTimerLength(timerLeft()), timer.dur! > 0, 'sy') : '') +
      (stopwatch ? p('⏱ ', 'kr', setTimerLength(seconds), !stopwatch.bas, 'kr') : ''),
  );
}
// Right-click on the timer: skip the round (a skipped work round is not counted) or add 5 minutes
export function focusMenu(x: number, y: number) {
  const following = nextRound(false);
  showMenu(x, y, [
    [
      L('Skip round → ') + modeName(following.mod, following.uzun),
      () => {
        const running = !!focusRound.bitis;
        focusRound = { ...following, bitis: running ? Date.now() + following.kalan * 1000 : 0 };
        drawFocus();
      },
    ],
    [
      L('+5 minutes'),
      () => {
        if (focusRound.bitis) focusRound.bitis += 3e5;
        else focusRound.kalan += 300;
        drawFocus();
      },
    ],
    focusRound.bitis || focusRound.kalan !== roundSeconds() || focusRound.mod !== 'calisma'
      ? [L('Reset'), () => $('#focusReset').click()]
      : 0,
  ]);
}
// "What are you working on?": stays until changed (several rounds on the same thing are common)
export function drawFocusNote() {
  const b = $('#focusWhat'),
    t = setting('focusTask') || '',
    y = t || L('+ What are you working on?');
  if (b.textContent !== y) {
    b.textContent = y;
    drawPlan();
    b.classList.toggle('empty', !t);
    b.title = t ? L('Click to change') : '';
  }
}
// wiring, run once by main.ts at startup
export function initFocus() {
  focusRound = { mod: 'calisma', kalan: focusSeconds('calisma'), bitis: 0 }; // at startup: focusSeconds() reads the settings
  try {
    const o = JSON.parse(localStorage[STORAGE.focusRound] || 'null');
    if ((o?.mod === 'calisma' || o?.mod === 'mola') && o.kalan >= 0 && o.bitis >= 0) {
      focusRound = {
        mod: o.mod,
        kalan: +o.kalan,
        bitis: +o.bitis,
        ...(o.uzun && o.mod === 'mola' ? { uzun: 1 } : {}),
        ...(o.min > 0 ? { min: +o.min } : {}),
      };
      focusRestored = true;
    }
  } catch {}
  $('#focusStart').onclick = () => {
    focusRound.bitis = focusRound.bitis ? 0 : Date.now() + focusRound.kalan * 1000;
    drawFocus();
  };
  $('#clockTimers').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-ss]');
    if (!b) return;
    (
      ({
        sy: pauseTimer,
        syx: () => {
          timer = null;
          saveTimer();
          drawFreeTimer();
        },
        kr: pauseStopwatch,
        krx: stopStopwatch,
      }) as Record<string, () => void>
    )[b.dataset.ss as string]?.();
  };
  $('#clockTimers').onkeydown = (e) => {
    if (e.key === 'Enter' && (e.target as HTMLElement).dataset.ss) (e.target as HTMLElement).click();
  };
  $('#countdown').onclick = () => S && countdownWindow();
  $('#countdown').onkeydown = (e) => {
    if (e.key === 'Enter' && S) countdownWindow();
  };
  $('#freeTimer').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-sy]');
    if (!b) return;
    if (b.dataset.sy === 'x') {
      timer = null;
      saveTimer();
      return drawFreeTimer();
    }
    if (b.dataset.sy === 'd') return pauseTimer();
    startTimer();
  };
  $('#freeTimer').onkeydown = (e) => {
    if (e.key === 'Enter' && (e.target as HTMLElement).dataset.sy === 'd') pauseTimer();
  };
  $('#focusReset').onclick = () => {
    focusRound = { mod: 'calisma', kalan: focusSeconds('calisma'), bitis: 0 };
    drawFocus();
  };
  $('#focusWhat').onclick = async () => {
    if (!S) return;
    const v = await askForm(
      L('What you are working on@prompt'),
      [
        {
          label: L('What are you working on?'),
          v: setting('focusTask') || '',
          hint: L('e.g. Math homework'),
        },
      ],
      L('Save'),
      L('Shows on the card and in the notification when a round ends. Leave it empty to remove it.'),
    );
    if (!v) return;
    if (v[0]) S.settings.focusTask = focusName(v[0]);
    else delete S.settings.focusTask;
    save();
    drawFocusNote();
  };
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  stopwatch: (v: typeof stopwatch) => (stopwatch = v),
  focusRound: (v: FocusRound) => (focusRound = v),
  timer: (v: typeof timer) => (timer = v),
});
