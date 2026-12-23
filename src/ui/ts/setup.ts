import { $, ICONS, SVG, animMs, api, esc, toast } from './core';
import { closeDialog, openWindow, askForm } from './dialog';
import { reloadCalendar } from './calendar';
import { setting, S, save, saveNow, saveTimeout, setS } from './state';
import { looksLikeSave } from './stored';
import { drawSettings, backupName } from './settings';
import { spotify } from './spotify';
import { loadMail, pickMailColor } from './mail';
import { applySettings } from './theme';
import { drawPictureRow } from './picture';
import type { Reply } from './types';

// Account setup: a step-by-step dialog; credentials are written to config.json through the server, no need to open the file by hand
export const SERVICES: Record<
  string,
  { name: string; secret: boolean; hint: string; steps: [string, (string | null)?, string?][]; note: string }
> = {
  google: {
    name: L('Google Calendar'),
    secret: true,
    hint: '1234…apps.googleusercontent.com',
    steps: [
      [
        L('Create a new project in Google Cloud (any name, e.g. RYOCS).'),
        'https://console.cloud.google.com/projectcreate',
      ],
      [
        L('Enable the Google Calendar API (and the Gmail API for the mail card) in the project.'),
        'https://console.cloud.google.com/apis/library/calendar-json.googleapis.com',
      ],
      [
        L('Start Google Auth Platform: app name RYOCS, audience “External”.'),
        'https://console.cloud.google.com/auth/overview',
      ],
      [
        L('On the Audience page add your own Gmail address as a test user.'),
        'https://console.cloud.google.com/auth/audience',
      ],
      [
        L(
          'Clients → Create client → application type “Desktop app”. Download the JSON file or paste the two values below.',
        ),
        'https://console.cloud.google.com/auth/clients',
      ],
    ],
    note: L(
      'While the app is in “Testing”, Google asks you to sign in again every 7 days. To avoid this press “Publish app” on the Audience page; on the “Google hasn’t verified this app” warning choose Advanced → Go to RYOCS.',
    ),
  },
  spotify: {
    name: 'Spotify',
    secret: false,
    hint: L('32 characters, e.g. 3f9a0c…'),
    steps: [
      [L('In the Spotify for Developers dashboard click “Create app”.'), 'https://developer.spotify.com/dashboard'],
      [
        L('Add this to the Redirect URI field, tick “Web API” and save:'),
        null,
        'http://127.0.0.1:8765/callback/spotify',
      ],
      [L('Paste the Client ID from the app’s Settings page below. No secret is needed.')],
    ],
    note: L('Spotify asks for Premium: for a new key since 2026, and for play, pause and volume.'),
  },
  // Outlook / Hotmail: a free app registration in Azure (Microsoft Entra); a public client, so no secret
  microsoft: {
    name: 'Outlook',
    secret: false,
    hint: '0a1b2c3d-4e5f-6789-abcd-ef0123456789',
    steps: [
      [
        L('Sign in to Azure with your Microsoft account and click “App registrations → New registration”.'),
        'https://portal.azure.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade',
      ],
      [
        L(
          'Name: RYOCS. Supported account types: “Accounts in any organizational directory and personal Microsoft accounts”.',
        ),
      ],
      [
        L('Redirect URI: platform “Public client/native (mobile & desktop)”, this address. Then “Register”:'),
        null,
        'http://localhost:8765/callback/microsoft',
      ],
      [L('Authentication → Advanced settings → “Allow public client flows”: Yes → Save.')],
      [
        L(
          'API permissions → Add a permission → Microsoft Graph → Delegated permissions: Mail.ReadWrite (User.Read is already there).',
        ),
      ],
      [L('Paste the “Application (client) ID” from the Overview page below. No secret is needed.')],
    ],
    note: L(
      'RYOCS reads your mail and can mark it read or unread and move it to the Archive folder; it cannot delete or send.',
    ),
  },
};
export const validId = (p: string, v: string) =>
  p === 'google'
    ? /^[\x21-\x7e]{1,200}\.apps\.googleusercontent\.com$/.test(v)
    : p === 'microsoft'
      ? /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)
      : /^[0-9a-f]{32}$/i.test(v);
export const idError = (p: string) =>
  p === 'google'
    ? L('A Google client ID ends with “.apps.googleusercontent.com”.')
    : p === 'microsoft'
      ? L('An Application (client) ID looks like 8-4-4-4-12, e.g. 0a1b2c3d-4e5f-….')
      : L('A Spotify Client ID is a 32-character code (0-9, a-f).');
export async function setupService(p: string) {
  const k = SERVICES[p],
    c = await api('/api/config'),
    id = c.data?.[(p + '_id') as 'google_id'] || '',
    installed = !!id;
  const d = openWindow(
    `<form class="inner"><div class="dh"><h1>${k.name}${L(' connection</h1><button class="rb" type="button" data-close aria-label="Close" title="Close (Esc)">')}${SVG(ICONS.close)}${L('</button></div>\n    <p class="m">A one-time setup that takes a few minutes. The credentials are stored only on this computer.</p>\n    <ol class="steps">')}${k.steps.map(([m, url, copyText]) => `<li><span>${m}${copyText ? `<code>${copyText}</code>` : ''}</span>${url ? `<button type="button" class="btn k" data-ac="${url}${L('" title="Open in browser">Open ↗</button>')}` : copyText ? `<button type="button" class="btn k" data-copy="${copyText}${L('">Copy</button>')}` : ''}</li>`).join('')}</ol>
    ${k.secret ? L('<button type="button" class="btn k" id="credJson">Choose the downloaded JSON file…</button><input type="file" id="credFile" accept=".json,application/json" hidden>') : ''}${L('\n    <label>Client ID<input class="in" name="id" value="')}${esc(id)}" placeholder="${k.hint}" required autocomplete="off" spellcheck="false"></label>
    ${k.secret ? `${L('<label>Client secret<input class="in" name="sec" type="password" autocomplete="off" spellcheck="false" placeholder="')}${installed ? L('leave empty to keep the current one') : 'GOCSPX-…'}"${installed ? '' : ' required'}></label>` : ''}
    <p class="m small">${k.note}${L('</p><p class="errorText" role="alert"></p>\n    <div class="db"><button class="btn" type="button" data-close>Cancel</button><button class="btn primary">Save and connect</button></div></form>')}`,
    true,
  );
  const f = d.firstChild as HTMLFormElement,
    showError = (m?: string) => (f.querySelector('.errorText')!.textContent = m || ''),
    field = (n: string) => f.querySelector<HTMLInputElement>(`[name=${n}]`)!;
  field('id').focus();
  f.onclick = (e) => {
    const b = e.target as HTMLElement;
    if (b.dataset.ac) api('/api/open', { url: b.dataset.ac });
    if (b.dataset.copy) {
      const checkForm = () => {
        b.textContent = L('Copied ✓');
        setTimeout(() => (b.textContent = L('Copy')), 1500);
      };
      // if the clipboard API is not allowed, the old way: select the text and copy
      navigator.clipboard.writeText(b.dataset.copy).then(checkForm, () => {
        const s = getSelection()!;
        s.selectAllChildren(b.previousElementSibling!.querySelector('code')!);
        if (document.execCommand('copy')) checkForm();
        else showError(L('Could not copy; select the address and press Ctrl+C.'));
        s.removeAllRanges();
      });
    }
    if (b.id === 'credJson') f.querySelector<HTMLElement>('#credFile')!.click();
  };
  // The client_secret_….json Google downloads: {"installed":{"client_id","client_secret"}}
  f.querySelector<HTMLElement>('#credFile')?.addEventListener('change', async (e) => {
    const file = (e.target as HTMLInputElement).files![0];
    (e.target as HTMLInputElement).value = '';
    if (!file) return;
    try {
      const j = JSON.parse(await file.text()),
        o = j.installed || j.web || {};
      if (!o.client_id) throw 0;
      field('id').value = o.client_id;
      field('sec').value = o.client_secret || '';
      showError('');
      if (j.web) showError(L('This is a “Web application” client; you need to create a “Desktop app” client.'));
    } catch {
      showError(L('No Google client ID found in this file.'));
    }
  });
  f.oninput = (e) => {
    if ((e.target as HTMLInputElement).name === 'id') {
      const v = (e.target as HTMLInputElement).value.trim();
      showError(v && !validId(p, v) ? idError(p) : '');
    }
  };
  f.onsubmit = async (e) => {
    e.preventDefault();
    const id = field('id').value.trim();
    if (!validId(p, id)) {
      field('id').focus();
      return showError(idError(p));
    }
    const b = f.querySelector<HTMLButtonElement>('.primary')!;
    b.disabled = true;
    b.textContent = L('Saving…');
    const start = Math.floor(Date.now() / 1000) - 2;
    const r = await api('/api/creds/' + p, { client_id: id, client_secret: field('sec')?.value.trim() || '' });
    if (r.status !== 'ok') {
      b.disabled = false;
      b.textContent = L('Save and connect');
      return showError(String(r.status).slice(0, 200));
    }
    if (p === 'microsoft') return waitMailAccount('microsoft', start); // saving opened the sign-in already
    waitConnect(p);
  };
}
// An extra mail account (kind: 'gmail' | 'microsoft'): the service asks which account in the browser; done once the settings
// list a new connected address. Gmail uses the main Google client (connected first), Outlook its own app registration.
export async function addMailAccount(kind = 'gmail') {
  const c0 = await api('/api/config');
  if (kind === 'gmail') {
    if (c0.data?.google === 'no_credentials') return setupService('google');
    if (c0.data?.google !== 'ok') return toast(L('Connect your main Google account first'));
  } else if (c0.data?.microsoft !== 'ok') return setupService('microsoft');
  const start = Math.floor(Date.now() / 1000) - 2;
  const r = await api('/api/connect/' + kind, {});
  if (r.status !== 'ok') return toast(String(r.status).slice(0, 120));
  waitMailAccount(kind, start);
}
// waits for an account of this type signed in after start (seconds): an account already there, or re-added, is told apart by that
export function waitMailAccount(kind: string, start: number) {
  const ms = kind === 'microsoft';
  const d = openWindow(
    `<div class="inner"><div class="dh"><h1>${ms ? 'Outlook' : 'Gmail'}</h1><button class="rb" data-close aria-label="${L('Close')}" title="${L('Close (Esc)')}">${SVG(ICONS.close)}</button></div>` +
      `<div class="status" aria-live="polite"><span class="spinner"></span><p>${L('Choose the account to add in your browser and allow access.')}<br><small class="m">${ms ? L('If Microsoft says the app is unverified, you can accept: you registered it yourself.') : L('The account must be a test user in Google Cloud.')}</small></p></div>` +
      `<div class="db"><button class="btn" id="credRetry">${L('Open the browser again')}</button><button class="btn" data-close>${L('Close')}</button></div></div>`,
  );
  d.querySelector<HTMLElement>('#credRetry')!.onclick = () => api('/api/connect/' + kind, {});
  d.pollTimer = setInterval(async () => {
    const c = await api('/api/config'),
      y = (c.data?.mail_accounts || []).find(
        (h: { status: string; type?: string; added?: number }) =>
          h.status === 'ok' && (h.type || 'gmail') === kind && (+h.added! || 0) >= start,
      );
    if (!d.open || !y) return;
    clearInterval(d.pollTimer);
    d.querySelector<HTMLElement>('.status')!.innerHTML =
      `<span class="okMark">✓</span><p>${esc(y.email)}${L(' added.')}</p>`;
    d.querySelector<HTMLElement>('#credRetry')!.remove();
    loadMail(true);
    if ($('#settings').open) drawSettings();
    setTimeout(() => closeDialog(d), animMs(1400) + 300);
  }, 1500);
}
export async function connectService(p: string) {
  const r = await api('/api/connect/' + p, {});
  if (r.status === 'no_credentials') return setupService(p);
  if (r.status !== 'ok') return toast(String(r.status).slice(0, 120));
  waitConnect(p);
}
// Waits for permission in the browser; the dialog updates itself once connected
export function waitConnect(p: string) {
  const k = SERVICES[p],
    d = openWindow(
      `<div class="inner"><div class="dh"><h1>${k.name}</h1><button class="rb" data-close aria-label="${L('Close')}" title="${L('Close (Esc)')}">${SVG(ICONS.close)}${L('</button></div>\n    <div class="status" aria-live="polite"><span class="spinner"></span><p>Choose your account and allow access on the page that opened in your browser.<br><small class="m">This window updates by itself once connected.</small></p></div>\n    <div class="db"><button class="btn" id="credRetry">Open the browser again</button><button class="btn" data-close>Close</button></div></div>')}`,
    );
  d.querySelector<HTMLElement>('#credRetry')!.onclick = () => api('/api/connect/' + p, {});
  d.pollTimer = setInterval(async () => {
    const c = await api('/api/config');
    if (!d.open || c.data?.[p as 'google'] !== 'ok' || (p === 'google' && !c.data.google_permission)) return;
    clearInterval(d.pollTimer);
    d.querySelector<HTMLElement>('.status')!.innerHTML =
      `<span class="okMark">✓</span><p>${k.name}${L(' connected.</p>')}`;
    d.querySelector<HTMLElement>('#credRetry')!.remove();
    reloadCalendar();
    spotify();
    if ($('#settings').open) drawSettings();
    setTimeout(() => closeDialog(d), animMs(1400) + 300);
  }, 1500);
}
// Operations that replace all data: the current state is saved first, then the page reloads
export async function replaceData(path: string, body: unknown) {
  const saved = (await saveNow()) as Reply | undefined; // nothing to save when the data did not open
  if (saved && saved.status !== 'ok') return; // saveNow has said why; the latest changes are only in memory
  clearTimeout(saveTimeout);
  const old = S;
  setS(null); // S empty: no autosave during the request or on close writes the old data over the new
  const r = await api(path, body);
  if (r.status !== 'ok') {
    setS(old);
    if (old) {
      applySettings(); // a background picture may have been chosen during the request
      drawPictureRow();
    }
    return toast(String(r.status).slice(0, 120));
  }
  location.reload();
}
// wiring, run once by main.ts at startup
export function initSetup() {
  $('#b_mail').onclick = () => addMailAccount('gmail');
  $('#b_outlook').onclick = () => addMailAccount('microsoft');
  $('#k_microsoft').onclick = () => setupService('microsoft');
  $('#setMail').onclick = async (e) => {
    const pb = (e.target as Element).closest<HTMLElement>('[data-pb]');
    if (pb) return addMailAccount(pb.dataset.pb);
    const pr = (e.target as Element).closest<HTMLElement>('[data-pr]');
    if (pr) return pickMailColor(pr.dataset.pr!);
    const s = (e.target as Element).closest<HTMLElement>('[data-ps]')?.dataset.ps;
    if (!s) return;
    if (
      !(await askForm(
        L('Remove the account?'),
        [],
        L('Remove'),
        s + L(': RYOCS no longer shows its mail. Nothing changes in the mailbox.'),
        true,
      ))
    )
      return;
    await api('/api/mail/remove', { email: s });
    if (setting('mailAccount') === s) delete S.settings.mailAccount;
    drawSettings();
    loadMail(true);
  };
  $('#setHotkey').onchange = async (e) => {
    const v = (e.target as HTMLInputElement).value,
      r = await api('/api/shortcut', { i: v === 'off' ? null : +v });
    if (r.status === 'ok') {
      S.settings.shortcut = v === 'off' ? 'off' : (+v as unknown as string);
      save();
      toast(v === 'off' ? L('Shortcut turned off') : L('Shortcut: ') + r.data);
    } else toast(String(r.status).slice(0, 120));
    drawSettings();
  };
  $('#setConfig').onclick = () => api('/api/config/open', {});
  $('#setLog').onclick = () => api('/api/log/open', {});
  $('#setBackup').onclick = async () => {
    await saveNow();
    api('/api/backups', {});
  };
  $('#setExport').onclick = async () => {
    await saveNow();
    const r = await api('/api/export', {});
    toast(r.status === 'ok' ? L('Saved to the Downloads folder (not encrypted)') : String(r.status).slice(0, 120));
  };
  $('#setRestore').onclick = async () => {
    const name = $('#setBackupPick').value;
    if (!name) return;
    if (
      await askForm(
        L('Restore this backup?'),
        [],
        L('Restore'),
        `"${backupName(name)}${L('" will be loaded. The current data is kept as "State before restore", so you can go back to it.')}`,
        true,
      )
    )
      replaceData('/api/backups/restore', { name });
  };
  $('#setImport').onclick = () => $('#setFile').click();
  $('#setFile').onchange = async (e) => {
    const f = (e.target as HTMLInputElement).files![0];
    (e.target as HTMLInputElement).value = '';
    if (!f) return;
    let v;
    try {
      v = JSON.parse(await f.text());
    } catch {
      return toast(L('Could not read the file: not valid JSON'));
    }
    if (!looksLikeSave(v)) return toast(L('This does not look like a RYOCS backup'));
    if (
      await askForm(
        L('Import?'),
        [],
        L('Import'),
        `"${f.name}${L('" will replace the current data. The current data is kept as "State before restore".')}`,
        true,
      )
    )
      replaceData('/api/import', { data: v });
  };
}
