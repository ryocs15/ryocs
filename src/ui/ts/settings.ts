import type { Reply, Theme } from './types';
import { $, ICONS, K, SVG, api, esc, placeToast, toast } from './core';
import { openDialog, askForm } from './dialog';
import { drawProfile } from './profile';
import { drawPictureRow } from './picture';
import { SECOND_CLOCKS } from './cardoptions';
import { setTopbarLast } from './topbar';
import {
  viewRange,
  hiddenCalendars,
  rangeKey,
  calendarCache,
  loadCalendar,
  drawCalendar,
  reloadCalendar,
  calendars,
} from './calendar';
import { pickPlace, saveCity } from './places';
import { setting, S, save, saveNow, isColor, isOwnId } from './state';
import { measureFrames, measureLayout } from './diagnostics';
import { fold } from './search';
import { applySettings, themeTransition, targetTheme } from './theme';
import { editTheme, endEditing } from './ownthemes';
import { drawStyles } from './styles';
import { drawCardList } from './cards';
import { SERVICES, connectService, setupService } from './setup';
import { FOCUS_DEFAULTS, focusMinutes, drawFocusStats, lengthChanged } from './focus';
import { PALETTE, drawStyleSettings } from './eventstyles';
import { spotify } from './spotify';
import { mailColor } from './mail';
import { drawPresets } from './presets';
import { drawCalendarLinks } from './linkdialog';
import { showSync } from './sync';
import { sizeCards, applyLayout } from './layout';
import { drawLooks } from './looks';
import { withSlide } from './drag';
import { saveName } from './load';
import { showUpdate } from './update';
export const ACCOUNT_STATUS: Record<string, string> = {
  ok: L('Connected'),
  not_connected: L('Not connected'),
  no_credentials: L('Not set up'),
};
export const backupName = (a: string) =>
  a === 'data-geri-alma.json'
    ? L('State before restore')
    : a === 'data-onedrive.json'
      ? L('OneDrive version at conflict')
      : new Date(a.slice(5, 15) + 'T00:00').toLocaleDateString(LOC, {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          weekday: 'short',
        });
export async function drawSettings() {
  drawThemes();
  $('#setAnim').setAttribute('aria-checked', K.dataset.anim !== 'off');
  for (const b of $('#setAppSize').children as HTMLCollectionOf<HTMLElement>)
    b.setAttribute('aria-pressed', (setting('appSize') || '') === b.dataset.v);
  drawPictureRow();
  drawAccents();
  drawFineTuning();
  drawCardHeight();
  drawCardList();
  drawPresets();
  $('#setLanguage').value = setting('language') || '';
  $('#setEventNotify').setAttribute('aria-checked', setting('eventNotices') !== false);
  $('#setDeveloper').setAttribute('aria-checked', !!setting('developer'));
  $('#setDeveloperArea').hidden = !setting('developer');
  $('#setSummary').setAttribute('aria-checked', setting('morningSummary') !== false);
  $('#setWeekSummary').setAttribute('aria-checked', setting('weekSummary') !== false);
  $('#setWeatherAlert').setAttribute('aria-checked', setting('weatherAlert') !== false);
  $('#setWeatherEvening').setAttribute('aria-checked', setting('eveningWeather') !== false);
  $('#setQuiet').setAttribute('aria-checked', setting('doNotDisturb') !== false);
  if (document.activeElement !== $('#setName')) $('#setName').value = setting('name') || '';
  drawProfile();
  drawStyleSettings();
  $('#setClock2').innerHTML = Object.entries(SECOND_CLOCKS)
    .map(([k, v]) => `<option value="${k}"${k === (setting('secondClock') ?? '') ? ' selected' : ''}>${v}</option>`)
    .join('');
  $('#setWork').value = focusMinutes('calisma') as unknown as string;
  $('#setBreak').value = focusMinutes('mola') as unknown as string;
  $('#setGoal').value = (setting('dailyGoal') || 4) as unknown as string;
  const [c, b, y] = await Promise.all([api('/api/config'), api('/api/autostart'), api('/api/backups/list')]);
  if (b.status === 'ok') $('#setAutostart').setAttribute('aria-checked', b.data);
  if (y.status === 'ok') {
    api('/api/sync', {}).then(showSync);
    $('#setBackupPick').innerHTML =
      y.data.map((a: string) => `<option value="${esc(a)}">${esc(backupName(a))}</option>`).join('') ||
      L('<option value="">No backups yet</option>');
    $('#setRestore').disabled = !y.data.length;
  }
  if (c.status !== 'ok') return;
  if (document.activeElement !== $('#setCity')) $('#setCity').value = c.data.city;
  const shortcuts = c.data.shortcuts || [];
  $('#setHotkey').innerHTML =
    shortcuts.map((k: string, i: number) => `<option value="${i}">${k}</option>`).join('') +
    `<option value="off">${L('Off')}</option>`;
  $('#setHotkey').value = c.data.shortcut ? String(shortcuts.indexOf(c.data.shortcut)) : 'off';
  $('#setHotkeyNote').textContent = c.data.shortcut
    ? L('anywhere')
    : setting('shortcut') === 'off'
      ? L('off')
      : L('unavailable: every shortcut tried is used by other apps');
  $('#version').textContent = 'RYOCS ' + c.data.version;
  showUpdate();
  drawCalendarLinks(c.data.calendar_links || [], c.data.google === 'ok');
  const accounts = Array.isArray(c.data.mail_accounts) ? c.data.mail_accounts : [];
  $('#setMail').innerHTML = accounts
    .map((h: { type?: string; email: string; status: string }) => {
      const kind = h.type === 'microsoft' ? 'microsoft' : 'gmail';
      return `<div class="setRow nested"><span><button class="colorDot" data-pr="${esc(h.email)}" style="--c:${mailColor(h.email)}" aria-label="${L('Colour: ')}${esc(h.email)}" title="${L('Change its colour')}"></button>${esc(h.email)}<small>${kind === 'microsoft' ? 'Outlook' : 'Gmail'} · ${h.status === 'ok' ? L('connected') : L('disconnected: connect again')}</small></span><div class="grp">${h.status === 'ok' ? '' : `<button class="btn" data-pb="${kind}">${L('Connect again')}</button>`}<button class="btn" data-ps="${esc(h.email)}">${L('Remove')}</button></div></div>`;
    })
    .join('');
  // Outlook is hidden until set up: Microsoft no longer lets a personal account register an app without an Azure directory
  $('#k_microsoft').hidden = $('#b_outlook').hidden = c.data.microsoft !== 'ok';
  for (const p of ['google', 'spotify'] as const) {
    const d = c.data[p]!,
      btn = $('#b_' + p)!;
    $('#h_' + p)!.textContent = ACCOUNT_STATUS[d];
    btn.textContent = d === 'ok' ? L('Disconnect') : d === 'no_credentials' ? L('Set up and connect') : L('Connect');
    btn.dataset.d = d;
    $('#k_' + p)!.hidden = d === 'no_credentials';
  }
}
export function drawCalendarSettings() {
  $('#setCalendarsTitle').hidden = !calendars.length;
  $('#setCalendars').innerHTML = calendars
    .map(
      (t) =>
        `<div class="setRow"><span><span class="dot" style="--c:${esc(t.color)}"></span>${esc(t.name)}</span><button class="sw" role="switch" data-tk="${esc(t.id)}" aria-checked="${!hiddenCalendars().includes(t.id)}" aria-label="${esc(t.name)}${L(' show"></button></div>')}`,
    )
    .join('');
}
// Settings categories: one category at a time; the last one opened is remembered. ↑/↓ moves between categories.
export function settingsTab(b: string) {
  if (!$(`.settingsNav [data-b="${b}"]`)) b = 'profil';
  if ($('.settingsNav [aria-selected="true"]')?.dataset.b !== b) endEditing();
  $('#settingsSearch').value = '';
  for (const x of document.querySelectorAll('#settings .searchHidden')) x.classList.remove('searchHidden');
  for (const x of document.querySelectorAll('.settingsPart.settingsFound')) x.classList.remove('settingsFound'); // a category click ends the search
  for (const t of document.querySelectorAll<HTMLElement>('.settingsNav [data-b]')) {
    const s = t.dataset.b === b;
    t.setAttribute('aria-selected', s);
    t.tabIndex = s ? 0 : -1;
  }
  for (const s of document.querySelectorAll<HTMLElement>('.settingsPart')) s.hidden = s.dataset.b !== b;
  $('#settingsHead').textContent = $(`.settingsNav [data-b="${b}"]`)!.textContent;
  $('.settingsBody')!.scrollTop = 0;
  try {
    localStorage[STORAGE.settingsTab] = b;
  } catch {}
}
export const openSettings = () => {
  if (!S) return toast(L('Could not load data'));
  let k;
  try {
    k = localStorage[STORAGE.settingsTab];
  } catch {}
  settingsTab(k || 'profil');
  drawSettings();
  drawCalendarSettings();
  openDialog($('#settings'));
  placeToast();
};
// Theme picker: base themes (Light, Dark) in large tiles; the others in small tiles in light/dark groups.
// A tile draws a small neumorphic card in the theme's own colours. The automatic switch is separate: picking a tile while it is on turns it off.
export const BASE_THEMES = ['', 'dark'],
  themeList = (f: (v: string, t: Theme) => unknown) => Object.entries(THEMES).filter(([v, t]) => f(v, t)),
  otherThemes = (dark: boolean) =>
    themeList((v, t) => !BASE_THEMES.includes(v) && !v.startsWith('own') && !!t.k === dark);
let themeOptions = '';
export function drawThemes() {
  drawLooks();
  drawStyles();
  const auto = ['auto', 'sun'].includes(S.theme!),
    now = targetTheme();
  const k = ([v, t]: [string, Theme]) =>
    `<button class="themeCard" data-t="${v}" aria-pressed="${!auto && (S.theme || '') === v}" style="--tb:${t.r[0]};--th:${t.r[1]};--tl:${t.r[2]};--ty:${t.r[6]}"><i></i><span>${t.name}${auto && now === v ? L('<small> · now</small>') : ''}</span></button>`;
  $('#setThemeBase').innerHTML = themeList((v) => BASE_THEMES.includes(v))
    .map(k)
    .join('');
  $('#setThemeOthers').innerHTML =
    L('<small>Light</small>') +
    otherThemes(false).map(k).join('') +
    L('<small>Dark</small>') +
    otherThemes(true).map(k).join('');
  const own = themeList(isOwnId); // the preview is not one: its key has another form
  $('#setThemeOwn').innerHTML =
    own
      .map(([v, t]) => {
        const edit = Lf('Edit {0}', t.name);
        return `<div class="ownTile" title="${t.name}">${k([v, t])}<button class="rb" data-edit="${v}" aria-label="${edit}" title="${edit}">✎</button></div>`;
      })
      .join('') +
    `<button class="themeCard newTheme" data-edit=""><i>${SVG(ICONS.plus)}</i><span>${L('New theme')}</span></button>`;
  const group = (name: string, l: [string, Theme][]) =>
    `<optgroup label="${name}">${l.map(([v, t]) => `<option value="${v}">${t.name}</option>`).join('')}</optgroup>`;
  const options =
    group(
      L('Basic'),
      themeList((v) => BASE_THEMES.includes(v)),
    ) +
    group(L('Light@theme'), otherThemes(false)) +
    group(L('Dark'), otherThemes(true)) +
    (own.length ? group(L('My themes'), own) : '');
  // only when changed: the user may have one of these lists open
  if (options !== themeOptions) $('#setDay').innerHTML = $('#setNight').innerHTML = themeOptions = options;
  for (const b of $('#setAuto').children as HTMLCollectionOf<HTMLElement>)
    b.setAttribute('aria-pressed', (auto ? S.theme : '') === b.dataset.v);
  $('#setThemePair').hidden = !auto;
  $('#setDay').value = setting('dayTheme') ?? '';
  $('#setNight').value = setting('nightTheme') ?? 'dark';
}
export const themeFrom = (el: HTMLElement) => {
  const k = el.getBoundingClientRect();
  return [k.left + k.width / 2, k.top + k.height / 2] as const;
}; // the reveal starts from the chosen tile
export const drawCardHeight = () => {
  for (const b of $('#setCardHeight').children as HTMLCollectionOf<HTMLElement>)
    b.setAttribute('aria-pressed', (setting('cardHeight') === 'content' ? 'content' : '') === b.dataset.v);
};
export const wireSwitch = (id: string, fn: (on: boolean) => unknown) =>
  ($(id)!.onclick = (e) => {
    const on = (e.currentTarget as HTMLElement).getAttribute('aria-checked') !== 'true';
    (e.currentTarget as HTMLElement).setAttribute('aria-checked', on);
    fn(on);
  });
const FINE_TUNING = [
  ['#setTextSize', 'textSize'],
  ['#setCorners', 'corners'],
  ['#setSpacing', 'spacing'],
] as const;
export function drawFineTuning() {
  for (const [id, key] of FINE_TUNING)
    for (const b of $(id).children as HTMLCollectionOf<HTMLElement>)
      b.setAttribute('aria-pressed', b.dataset.v === (setting(key) ?? ''));
}
// A row of colours: the first tile, the suggested ones and any colour of the user's own
export function colorRow(v: string, first: string, name: string, ownName: string) {
  const own = !!v && !PALETTE.includes(v);
  return (
    first +
    PALETTE.map(
      (c) =>
        `<button class="swatch" data-c="${c}" style="--c:${c}" aria-pressed="${c === v}" aria-label="${name} ${c}" title="${c}"></button>`,
    ).join('') +
    `<label class="swatch custom" style="--c:${own ? v : 'conic-gradient(#e58f9a,#e6c35c,#8fb996,#8db5dd,#a99bd6,#e58f9a)'}" title="${L('Custom color')}" aria-pressed="${own}"><input type="color" value="${own ? v : PALETTE[0]}" aria-label="${ownName}"></label>`
  );
}
// Accent colour: the first option is the theme's own colour (changes with the theme), then preset colours and any custom colour
export function drawAccents() {
  const v = isColor(setting('accent')) ? setting('accent')! : '';
  $('#setAccent').innerHTML = colorRow(
    v,
    `<button class="swatch themeTile" data-c="" style="--c:var(--accentTheme)" aria-pressed="${!v}${L('" aria-label="Theme color" title="Theme color (follows the theme)"></button>')}`,
    L('Accent color'),
    L('Custom accent color'),
  );
}
export const pickAccent = (c: string) => {
  S.settings.accent = c;
  applySettings();
  save();
  drawAccents();
};
// wiring, run once by main.ts at startup
export function initSettings() {
  $('#setCalendars').onclick = (e) => {
    const id = (e.target as HTMLElement).dataset.tk;
    if (!id) return;
    const g = hiddenCalendars().filter((x) => x !== id);
    if ((e.target as HTMLElement).getAttribute('aria-checked') === 'true') g.push(id);
    S.settings.hiddenCalendars = g;
    (e.target as HTMLElement).setAttribute('aria-checked', !g.includes(id));
    save();
    const a = viewRange(),
      c = calendarCache.get(rangeKey(a.start, a.end));
    if (c) drawCalendar(c.r, a.start, a.end);
    else loadCalendar();
  };
  $('.settingsNav')!.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-b]');
    if (b) settingsTab(b.dataset.b!);
  };
  $('.settingsNav')!.onkeydown = (e) => {
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const l = [...document.querySelectorAll<HTMLElement>('.settingsNav [data-b]')],
      i = l.indexOf(document.activeElement as HTMLElement),
      n = l[(i + (e.key === 'ArrowDown' ? 1 : l.length - 1)) % l.length];
    settingsTab(n.dataset.b!);
    n.focus();
  };
  // Search across all categories: rows (.setRow) whose text matches stay, sections without a match are hidden
  $('#settingsSearch').oninput = (e) => {
    endEditing(); // it would hide the editor's rows one by one
    const q = fold((e.target as HTMLInputElement).value.trim());
    if (!q) {
      let k;
      try {
        k = localStorage[STORAGE.settingsTab];
      } catch {}
      return settingsTab(k || 'profil');
    }
    let n = 0;
    for (const s of document.querySelectorAll<HTMLElement>('.settingsPart')) {
      let v = 0;
      for (const r of s.querySelectorAll('.setRow:not(#themeEditor *), .themeBase, .themeOthers')) {
        // tiles are found by their names and by the heading above them
        const head = r.matches('.setRow') ? '' : ($('#' + r.getAttribute('aria-labelledby'))?.textContent ?? ''),
          ok = !(r as HTMLElement).hidden && fold(head + ' ' + r.textContent).includes(q);
        r.classList.toggle('searchHidden', !ok);
        v += ok as unknown as number;
      }
      s.hidden = !v;
      n += v;
      s.classList.add('settingsFound');
      s.dataset.name = $(`.settingsNav [data-b="${s.dataset.b}"]`)?.textContent.trim() || '';
    } // headings and help texts give way to the category name
    for (const t of document.querySelectorAll('.settingsNav [data-b]')) t.setAttribute('aria-selected', 'false');
    $('#settingsHead').textContent = n ? L('Search results') : L('No results');
    $('.settingsBody')!.scrollTop = 0;
  };
  $('#settingsBtn').onclick = openSettings;
  $('#setThemeArea').onclick = (e) => {
    const edit = (e.target as Element).closest<HTMLElement>('[data-edit]');
    if (edit) return editTheme(edit.dataset.edit);
    const b = (e.target as Element).closest<HTMLElement>('[data-t]');
    if (!b) return;
    const from = themeFrom(b); // read first: endEditing() draws the tiles anew
    endEditing();
    S.theme = b.dataset.t;
    themeTransition(...from);
    save();
    drawThemes();
  };
  $('#setCardHeight').onclick = (e) => {
    const v = (e.target as HTMLElement).dataset.v;
    if (v === undefined) return;
    if (v) S.settings.cardHeight = v;
    else delete S.settings.cardHeight;
    withSlide(sizeCards);
    drawCardHeight();
    save();
  };
  $('#setAuto').onclick = (e) => {
    const v = (e.target as HTMLElement).dataset.v;
    if (v === undefined) return;
    endEditing(); // before targetTheme(): it would give the preview
    S.theme = v || targetTheme();
    themeTransition(...themeFrom(e.target as HTMLElement));
    save();
    drawThemes();
  };
  $('#setDay').onchange = (e) => {
    const v = (e.target as HTMLInputElement).value;
    endEditing(); // sets the list back to the saved choice
    S.settings.dayTheme = v;
    themeTransition(...themeFrom(e.target as HTMLElement));
    save();
    drawThemes();
  };
  $('#setNight').onchange = (e) => {
    const v = (e.target as HTMLInputElement).value;
    endEditing();
    S.settings.nightTheme = v;
    themeTransition(...themeFrom(e.target as HTMLElement));
    save();
    drawThemes();
  };
  $('#setAppSize').onclick = (e) => {
    const v = (e.target as HTMLElement).dataset.v;
    if (v === undefined) return;
    S.settings.appSize = v;
    applySettings();
    save();
    for (const b of $('#setAppSize').children as HTMLCollectionOf<HTMLElement>)
      b.setAttribute('aria-pressed', v === b.dataset.v);
  };
  for (const [id, key] of FINE_TUNING)
    $(id).onclick = (e) => {
      const v = (e.target as HTMLElement).dataset.v;
      if (v === undefined) return;
      if (v) (S.settings as Record<string, unknown>)[key] = v;
      else delete S.settings[key];
      applySettings();
      withSlide(sizeCards);
      save();
      drawFineTuning();
    };
  $('#setAccent').onclick = (e) => {
    const c = (e.target as HTMLElement).dataset.c;
    if (c !== undefined) pickAccent(c);
  };
  $('#setAccent').onchange = (e) => {
    if ((e.target as HTMLInputElement).type === 'color') pickAccent((e.target as HTMLInputElement).value);
  };
  $('#setLayoutReset').onclick = () => {
    delete S.settings.layout;
    delete S.settings.cardWeights;
    delete S.settings.columnWidths;
    delete S.settings.sideRatios;
    delete S.settings.cardMinHeights;
    withSlide(applyLayout);
    save();
    toast(L('Cards are back in their default places and sizes'));
  };
  wireSwitch('#setAnim', (on) => {
    S.settings.animations = on;
    applySettings();
    save();
  });
  wireSwitch('#setEventNotify', (on) => {
    S.settings.eventNotices = on;
    save();
  });
  wireSwitch('#setDeveloper', (on) => {
    S.settings.developer = on;
    $('#setDeveloperArea').hidden = !on;
    save();
  });
  $('#setFrames').onclick = () => {
    $('#settings').close();
    measureFrames();
  };
  $('#setLayoutMeasure').onclick = () => {
    $('#settings').close();
    measureLayout();
  };
  wireSwitch('#setSummary', (on) => {
    S.settings.morningSummary = on;
    save();
  });
  wireSwitch('#setWeekSummary', (on) => {
    S.settings.weekSummary = on;
    save();
  });
  wireSwitch('#setWeatherAlert', (on) => {
    S.settings.weatherAlert = on;
    save();
  });
  wireSwitch('#setWeatherEvening', (on) => {
    S.settings.eveningWeather = on;
    save();
  });
  wireSwitch('#setQuiet', (on) => {
    S.settings.doNotDisturb = on;
    save();
  });
  $('#setClock2').onchange = (e) => {
    S.settings.secondClock = (e.target as HTMLInputElement).value;
    save();
    setTopbarLast('');
  };
  wireSwitch('#setAutostart', async (on) => {
    const r = await api('/api/autostart', { on });
    $('#setAutostart').setAttribute('aria-checked', r.status === 'ok' && r.data === true);
    if (r.status !== 'ok' || r.data !== on) toast(L('Could not change the setting'));
  });
  $('#setName').onchange = (e) => saveName((e.target as HTMLInputElement).value);
  $('#setCityList').onclick = () => pickPlace(false).then(drawSettings);
  $('#setCity').onchange = (e) => {
    const city = (e.target as HTMLInputElement).value.trim();
    if (!city) return drawSettings();
    saveCity(city);
  };
  $('#setGoal').onchange = (e) => {
    const n = Math.min(20, Math.max(1, Math.round(+(e.target as HTMLInputElement).value) || 4));
    (e.target as HTMLInputElement).value = (S.settings.dailyGoal = n) as unknown as string;
    save();
    drawFocusStats();
  };
  for (const k of ['calisma', 'mola'] as const)
    $(k === 'mola' ? '#setBreak' : '#setWork').onchange = (e) => {
      const n = Math.min(180, Math.max(1, Math.round(+(e.target as HTMLInputElement).value) || FOCUS_DEFAULTS[k]));
      (e.target as HTMLInputElement).value = (S.settings[k === 'mola' ? 'breakMinutes' : 'workMinutes'] =
        n) as unknown as string;
      lengthChanged(k);
      save();
    };
  for (const p of ['google', 'spotify'] as const) {
    $('#k_' + p)!.onclick = () => setupService(p);
    $('#b_' + p)!.onclick = async (e) => {
      const d = (e.currentTarget as HTMLElement).dataset.d;
      if (d === 'no_credentials') return setupService(p);
      if (d !== 'ok') return connectService(p);
      if (
        !(await askForm(
          SERVICES[p].name + L(' – disconnect?'),
          [],
          L('Disconnect'),
          L('To reconnect you will need to grant permission again in the browser.'),
          true,
        ))
      )
        return;
      const r = await api('/api/disconnect/' + p, {});
      toast(r.status === 'ok' ? L('Disconnected') : String(r.status).slice(0, 120));
      drawSettings();
      reloadCalendar();
      spotify();
    };
  }
  $('#setLanguage').onchange = async (e) => {
    const v = (e.target as HTMLInputElement).value;
    try {
      v ? (localStorage[STORAGE.language] = v) : localStorage.removeItem(STORAGE.language);
    } catch {}
    v ? (S.settings.language = v) : delete S.settings.language;
    if (((await saveNow()) as Reply).status !== 'ok') return; // a reload would lose the changes
    location.reload();
  }; // Rust tray and notifications read the saved language too
}
