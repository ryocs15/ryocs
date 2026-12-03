import { $, COLORS, api, connectPrompt, notify, esc, toast } from './core';
import { showMenu } from './menu';
import { askForm } from './dialog';
import { cardSubmenu } from './clock';
import { setHtml } from './extras';
import { setting, S, save } from './state';
import { playTransition, markNewRows } from './tasks';
import { timeAgo } from './apps';
import { drawSettings } from './settings';
import { cardOpen } from './cards';
import { connectService, addMailAccount } from './setup';
import { setters } from './test';
import type { MailAccount, MailData, MailItem, Reply } from './types';
// Gmail card (existing Google sign-in): the last 15 inbox messages per account (card setting mailCount), unread ones bold. Every 5 min while the card is open;
// clicking opens the mail in the browser and marks it read, the right-click menu marks it read without opening.
export let mailData: MailData | null = null,
  mailError = '',
  mailTime = 0;
export const readMails = new Set<string>(),
  archivedMails = new Set<string>(); // marked read here until a refresh shows them read: an older refresh must not make them bold again
export async function loadMail(force?: boolean) {
  if (!S || !cardOpen('mail')) return;
  if (!force && mailData && Date.now() - mailTime < 3e5) return drawMail();
  const r: Reply<MailData> = await api('/api/mail?n=' + (setting('mailCount') || 15));
  mailTime = Date.now();
  if (r.status === 'ok' && Array.isArray(r.data?.list)) {
    mailData = r.data;
    mailError = '';
    // archived here: dropped from a refresh that started earlier, forgotten once a refresh no longer has them
    for (const id of archivedMails) if (!mailData!.list.some((m) => m.id === id)) archivedMails.delete(id);
    mailData!.list = mailData!.list.filter(
      (m) => !archivedMails.has(m.id) || (m.unread && changeUnread(-1, m.account), false),
    );
    notifyNewMail(mailData!.list);
    for (const m of mailData!.list) if (readMails.has(m.id) && !m.unread) readMails.delete(m.id);
    for (const m of mailData!.list)
      if (readMails.has(m.id) && m.unread) {
        m.unread = false;
        changeUnread(-1, m.account);
      }
  } else mailError = String(r.status);
  drawMail();
}
// New mail: a notification for unread mail not seen before (card setting). The first fetch only remembers what is there.
// An account seen for the first time (just added) counts as a first fetch too: its inbox is remembered, not announced.
export let seenMails: Set<string> | null = null;
export const seenAccounts = new Set();
export function notifyNewMail(l: MailItem[]) {
  const y = seenMails ? l.filter((m) => m.unread && !seenMails!.has(m.id) && seenAccounts.has(m.account || '')) : [];
  for (const m of l) seenAccounts.add(m.account || '');
  seenMails = new Set([...l.map((m) => m.id), ...(seenMails || [])].slice(0, 300));
  if (!y.length || setting('mailNotices') === false) return;
  // with several accounts the notification says which one (all the same: in the title, mixed: on each line)
  const many = (mailData?.accounts?.length || 0) > 1,
    accounts = [...new Set(y.map((m) => m.account))],
    oneAccount = many && accounts.length === 1 ? ' · ' + accounts[0] : '';
  notify(
    (y.length > 1 ? y.length + Ln(' new emails', y.length, ' new email') : L('New email')) + oneAccount,
    y
      .slice(0, 3)
      .map(
        (m) =>
          (many && !oneAccount && m.account ? m.account.split('@')[0] + ' · ' : '') +
          senderName(m.from) +
          ': ' +
          (m.subject || L('(no subject)')),
      )
      .join('\n'),
  );
}
// Several accounts: S.settings.mailAccount = the address shown ('' or unknown: all, newest first, a colour dot per account)
export const mailAccounts = () => mailData?.accounts || [];
export const selectedAccount = () => {
  const h = setting('mailAccount') || '';
  return mailAccounts().some((x) => x.email === h) ? h : '';
};
// colour of an account: the one chosen (S.settings.mailColors {address: #rrggbb}, checked: it goes into a style), else by its place
export const mailColor = (e: string) => {
  const r = setting('mailColors')?.[e];
  return /^#[0-9a-f]{6}$/i.test(r || '')
    ? r
    : COLORS[
        Math.max(
          0,
          mailAccounts().findIndex((x) => x.email === e),
        ) % 4
      ];
};
export async function pickMailColor(e: string) {
  const v = await askForm(L('Account colour'), [{ label: e, type: 'color', v: mailColor(e) }], L('Save'));
  if (!v || !/^#[0-9a-f]{6}$/i.test(v[0])) return;
  S.settings.mailColors = { ...setting('mailColors'), [e]: v[0].toLowerCase() };
  save();
  drawMail();
  if ($('#settings').open) drawSettings();
}
export function resetMailColor(e: string) {
  const o = { ...setting('mailColors') };
  delete o[e];
  if (Object.keys(o).length) S.settings.mailColors = o;
  else delete S.settings.mailColors;
  save();
  drawMail();
  if ($('#settings').open) drawSettings();
}
export function mailAccountMenu(x: number, y: number, e: string) {
  showMenu(x, y, [
    [L('Change its colour…'), () => pickMailColor(e)],
    setting('mailColors')?.[e] ? [L('Default colour'), () => resetMailColor(e)] : 0,
  ]);
}
// Gmail's preview text comes HTML-escaped (&#39; …): turned into plain text (DOMParser runs no scripts)
export const mailPreview = (t: string) =>
  t ? new DOMParser().parseFromString(String(t), 'text/html').documentElement.textContent.trim() : '';
export const senderName = (f: unknown) => {
  const m = String(f).match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>/);
  return m ? m[1].trim() || m[2] : String(f);
}; // "Ali Veli <ali@x>" → Ali Veli
export function drawMail() {
  const el = $('#mail'),
    selected = selectedAccount(),
    accounts = mailAccounts(),
    account = accounts.find((x) => x.email === selected),
    unreadCount = selected ? +account?.unread! || 0 : +mailData?.unread! || 0;
  $('#mailCount').textContent = (!mailError && unreadCount > 0 ? unreadCount : '') as string;
  if (mailError === 'no_permission')
    return (el.innerHTML = `${L('<div><p class="m">Update the Google permission for Gmail. RYOCS reads your mail and can mark it read or unread and archive it; it cannot delete or send.</p><button class="btn primary" onclick="connectService(\'google\')">Update permission</button></div>')}`);
  if (mailError && /^403/.test(mailError) && /Gmail API|accessNotConfigured|has not been used/i.test(mailError))
    return (el.innerHTML = L(
      '<p class="m">The Gmail API is turned off in your Google Cloud project. console.cloud.google.com → APIs &amp; Services → Library → "Gmail API" → Enable, then refresh.</p>',
    ));
  if (mailError && !mailData) return connectPrompt(el, { status: mailError }, 'Google', 'google');
  if (!mailData) return setHtml('#mail', L('<p class="m loading">Loading mail…</p>'));
  // account chips (only with more than one account): unread count each, "!" for one that needs reconnecting
  const chips =
    accounts.length > 1
      ? `<div class="chips mailAccounts" role="group" aria-label="${L('Account')}">${[
          { email: '' } as MailAccount,
          ...accounts,
        ]
          .map((h) => {
            const n = h.email ? +h.unread || 0 : +mailData!.unread || 0;
            return `<button data-mh="${esc(h.email)}" aria-pressed="${h.email === selected}" title="${esc(h.email || L('All accounts'))}">${h.email ? `<i class="mailDot" style="--c:${mailColor(h.email)}"></i>${esc(h.email.split('@')[0])}` : L('All')}${h.error ? ' !' : n ? ' · ' + n : ''}</button>`;
          })
          .join('')}</div>`
      : '';
  const error = account?.error
    ? `<div><p class="m">${esc(selected)}${account.error === 'not_connected' ? L(' was disconnected. Connect it again.') : L(' could not be read: ') + esc(String(account.error).slice(0, 120))}</p><button class="btn primary" data-mail-connect>${L('Connect again')}</button></div>`
    : '';
  const l = mailData!.list
    .map((m, i): [MailItem, number] => [m, i])
    .filter(([m]) => !selected || m.account === selected);
  setHtml(
    '#mail',
    chips +
      (error ||
        l
          .map(
            ([m, i]) =>
              `<button class="feedItem${m.unread ? ' isNew' : ''}" data-m="${i}" title="${esc(m.subject || L('(no subject)'))} — ${esc(m.from)}${accounts.length > 1 && m.account ? ' → ' + esc(m.account) : ''}${m.preview ? '\n\n' + esc(mailPreview(m.preview)) : ''}"><span><b>${accounts.length > 1 && !selected ? `<i class="mailDot" style="--c:${mailColor(m.account as string)}" aria-hidden="true"></i>` : ''}${esc(m.subject || L('(no subject)'))}</b><small>${esc(senderName(m.from))}${m.t ? ' · ' + timeAgo(m.t) : ''}</small></span></button>`,
          )
          .join('') ||
        L('<p class="m">The inbox is empty.</p>')),
  );
  markNewRows(
    'mail',
    [...el.querySelectorAll<HTMLElement>('[data-m]')].map((b): [HTMLElement, string] => [
      b,
      mailData!.list[+b.dataset.m!]?.id ?? b.title,
    ]),
  );
  $('#mailFoot').textContent =
    'Mail · ' + Lf('updated {0}', timeAgo(mailTime)) + (mailError ? L(' · could not refresh') : '');
}
// The card changes at once; a failed request puts it back (opening the mail in Gmail marks it read anyway, so a click stays quiet)
export const changeUnread = (d: number, e?: string) => {
  mailData!.unread = Math.max(0, (+mailData!.unread || 0) + d);
  const h = mailAccounts().find((x) => x.email === e);
  if (h) h.unread = Math.max(0, (+h.unread || 0) + d);
};
export async function mailAction(m: MailItem, action: string, silent?: boolean) {
  if (!m || !mailData || (action === 'read' && !m.unread) || (action === 'unread' && m.unread)) return;
  const i = mailData!.list.indexOf(m),
    wasUnread = m.unread;
  if (action === 'read') {
    m.unread = false;
    readMails.add(m.id);
    changeUnread(-1, m.account);
  } else if (action === 'unread') {
    m.unread = true;
    readMails.delete(m.id);
    changeUnread(1, m.account);
  } else {
    mailData!.list.splice(i, 1);
    archivedMails.add(m.id);
    if (wasUnread) changeUnread(-1, m.account);
  } // archive: out of the inbox (it stays in All Mail)
  drawMail();
  const r = await api('/api/mail/action', { id: m.id, action, account: m.account || '' });
  if (r.status === 'ok' || silent) return;
  // back as it was, if the list was not refreshed meanwhile
  if (action === 'read') readMails.delete(m.id);
  const g = mailData?.list.find((x) => x.id === m.id);
  if (action === 'archive') {
    archivedMails.delete(m.id);
    if (!g && i >= 0) {
      mailData!.list.splice(Math.min(i, mailData!.list.length), 0, m);
      if (wasUnread) changeUnread(1, m.account);
    }
  } else if (g && g.unread !== wasUnread) {
    g.unread = wasUnread;
    changeUnread(wasUnread ? 1 : -1, m.account);
  }
  drawMail();
  if (r.status === 'no_permission')
    toast(L('Update the Google permission for this'), L('Update permission'), () => connectService('google'));
  else toast(L('Could not do it: ') + r.status);
}
export const markMailRead = (m: MailItem, silent?: boolean) => mailAction(m, 'read', silent);
// Gmail: /u/<address> opens the right account when several are signed in. Outlook: the message's own web link from Graph.
export const isOutlook = (m: MailItem) => !!m && !m.thread && 'link' in m;
export const openMail = (m?: MailItem | null) => {
  if (!m) return;
  if (isOutlook(m)) {
    api('/api/open', {
      url: /^https:\/\/outlook\.(live|office|office365)\.com\//.test(m.link || '')
        ? m.link
        : 'https://outlook.live.com/mail/',
    });
    return markMailRead(m, true);
  }
  if (/^[0-9a-z]+$/i.test(m.thread as string)) {
    api('/api/open', {
      url:
        'https://mail.google.com/mail/u/' + (m.account ? encodeURIComponent(m.account) : '0') + '/#inbox/' + m.thread,
    });
    markMailRead(m, true);
  }
};
export function mailMenu(x: number, y: number, m: MailItem) {
  showMenu(x, y, [
    [isOutlook(m) ? L('Open in Outlook') : L('Open in Gmail'), () => openMail(m)],
    null,
    m.unread ? [L('Mark as read'), () => mailAction(m, 'read')] : [L('Mark as unread'), () => mailAction(m, 'unread')],
    [L('Archive'), () => mailAction(m, 'archive')],
    null,
    cardSubmenu('mail'),
  ]);
}
// wiring, run once by main.ts at startup
export function initMail() {
  $('#mail').onclick = (e) => {
    const h = (e.target as Element).closest<HTMLElement>('[data-mh]');
    if (h) {
      if (h.dataset.mh) S.settings.mailAccount = h.dataset.mh;
      else delete S.settings.mailAccount;
      save();
      drawMail();
      return playTransition('#mail .feedItem');
    }
    if ((e.target as Element).closest<HTMLElement>('[data-mail-connect]')) return addMailAccount();
    const b = (e.target as Element).closest<HTMLElement>('[data-m]');
    openMail(b && mailData?.list[+b.dataset.m!]);
  };
  $('#mailRefresh').onclick = () => loadMail(true);
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  seenMails: (v: Set<string> | null) => (seenMails = v),
});
