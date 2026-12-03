import { $, COLORS, api, connectPrompt, notify, esc, toast } from './core';
import { showMenu } from './menu';
import { sor } from './dialog';
import { kartAltMenu } from './clock';
import { setHtml } from './extras';
import { setting, S, save } from './state';
import { playTransition, markNewRows } from './tasks';
import { timeAgo } from './apps';
import { ayarCiz } from './settings';
import { kartAcik } from './cards';
import { connectService, addMailAccount } from './setup';
import { setters } from './test';
import type { MailAccount, MailData, MailItem, Reply } from './types';
// Gmail card (existing Google sign-in): the last 15 inbox messages per account (card setting mailSayi), unread ones bold. Every 5 min while the card is open;
// clicking opens the mail in the browser and marks it read, the right-click menu marks it read without opening.
export let mailV: MailData | null = null,
  mailHata = '',
  mailT = 0;
export const mailOkunan = new Set<string>(),
  mailArsiv = new Set<string>(); // marked read here until a refresh shows them read: an older refresh must not make them bold again
export async function mail(zorla?: boolean) {
  if (!S || !kartAcik('mail')) return;
  if (!zorla && mailV && Date.now() - mailT < 3e5) return mailCiz();
  const r: Reply<MailData> = await api('/api/mail?n=' + (setting('mailSayi') || 15));
  mailT = Date.now();
  if (r.status === 'ok' && Array.isArray(r.data?.list)) {
    mailV = r.data;
    mailHata = '';
    // archived here: dropped from a refresh that started earlier, forgotten once a refresh no longer has them
    for (const id of mailArsiv) if (!mailV!.list.some((m) => m.id === id)) mailArsiv.delete(id);
    mailV!.list = mailV!.list.filter((m) => !mailArsiv.has(m.id) || (m.unread && mailSay(-1, m.account), false));
    mailYeniBildir(mailV!.list);
    for (const m of mailV!.list) if (mailOkunan.has(m.id) && !m.unread) mailOkunan.delete(m.id);
    for (const m of mailV!.list)
      if (mailOkunan.has(m.id) && m.unread) {
        m.unread = false;
        mailSay(-1, m.account);
      }
  } else mailHata = String(r.status);
  mailCiz();
}
// New mail: a notification for unread mail not seen before (card setting). The first fetch only remembers what is there.
// An account seen for the first time (just added) counts as a first fetch too: its inbox is remembered, not announced.
export let mailGorulen: Set<string> | null = null;
export const mailHesapGor = new Set();
export function mailYeniBildir(l: MailItem[]) {
  const y = mailGorulen
    ? l.filter((m) => m.unread && !mailGorulen!.has(m.id) && mailHesapGor.has(m.account || ''))
    : [];
  for (const m of l) mailHesapGor.add(m.account || '');
  mailGorulen = new Set([...l.map((m) => m.id), ...(mailGorulen || [])].slice(0, 300));
  if (!y.length || setting('mailBildir') === false) return;
  // with several accounts the notification says which one (all the same: in the title, mixed: on each line)
  const cok = (mailV?.accounts?.length || 0) > 1,
    hs = [...new Set(y.map((m) => m.account))],
    tek = cok && hs.length === 1 ? ' · ' + hs[0] : '';
  notify(
    (y.length > 1 ? y.length + Ln(' new emails', y.length, ' new email') : L('New email')) + tek,
    y
      .slice(0, 3)
      .map(
        (m) =>
          (cok && !tek && m.account ? m.account.split('@')[0] + ' · ' : '') +
          mailAd(m.from) +
          ': ' +
          (m.subject || L('(no subject)')),
      )
      .join('\n'),
  );
}
// Several accounts: S.ayar.mailHesap = the address shown ('' or unknown: all, newest first, a colour dot per account)
export const mailHesaplar = () => mailV?.accounts || [];
export const mailSecili = () => {
  const h = setting('mailHesap') || '';
  return mailHesaplar().some((x) => x.email === h) ? h : '';
};
// colour of an account: the one chosen (S.ayar.mailRenk {address: #rrggbb}, checked: it goes into a style), else by its place
export const mailRenk = (e: string) => {
  const r = setting('mailRenk')?.[e];
  return /^#[0-9a-f]{6}$/i.test(r || '')
    ? r
    : COLORS[
        Math.max(
          0,
          mailHesaplar().findIndex((x) => x.email === e),
        ) % 4
      ];
};
export async function mailRenkSec(e: string) {
  const v = await sor(L('Account colour'), [{ ad: e, tip: 'color', v: mailRenk(e) }], L('Save'));
  if (!v || !/^#[0-9a-f]{6}$/i.test(v[0])) return;
  S.ayar.mailRenk = { ...setting('mailRenk'), [e]: v[0].toLowerCase() };
  save();
  mailCiz();
  if ($('#ayarlar').open) ayarCiz();
}
export function mailRenkSifirla(e: string) {
  const o = { ...setting('mailRenk') };
  delete o[e];
  if (Object.keys(o).length) S.ayar.mailRenk = o;
  else delete S.ayar.mailRenk;
  save();
  mailCiz();
  if ($('#ayarlar').open) ayarCiz();
}
export function mailHesapMenu(x: number, y: number, e: string) {
  showMenu(x, y, [
    [L('Change its colour…'), () => mailRenkSec(e)],
    setting('mailRenk')?.[e] ? [L('Default colour'), () => mailRenkSifirla(e)] : 0,
  ]);
}
// Gmail's preview text comes HTML-escaped (&#39; …): turned into plain text (DOMParser runs no scripts)
export const mailOzet = (t: string) =>
  t ? new DOMParser().parseFromString(String(t), 'text/html').documentElement.textContent.trim() : '';
export const mailAd = (f: unknown) => {
  const m = String(f).match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>/);
  return m ? m[1].trim() || m[2] : String(f);
}; // "Ali Veli <ali@x>" → Ali Veli
export function mailCiz() {
  const el = $('#mail'),
    sec = mailSecili(),
    hl = mailHesaplar(),
    hs = hl.find((x) => x.email === sec),
    say = sec ? +hs?.unread! || 0 : +mailV?.unread! || 0;
  $('#mailSay').textContent = (!mailHata && say > 0 ? say : '') as string;
  if (mailHata === 'no_permission')
    return (el.innerHTML = `${L('<div><p class="m">Update the Google permission for Gmail. RYOCS reads your mail and can mark it read or unread and archive it; it cannot delete or send.</p><button class="btn ana" onclick="connectService(\'google\')">Update permission</button></div>')}`);
  if (mailHata && /^403/.test(mailHata) && /Gmail API|accessNotConfigured|has not been used/i.test(mailHata))
    return (el.innerHTML = L(
      '<p class="m">The Gmail API is turned off in your Google Cloud project. console.cloud.google.com → APIs &amp; Services → Library → "Gmail API" → Enable, then refresh.</p>',
    ));
  if (mailHata && !mailV) return connectPrompt(el, { status: mailHata }, 'Google', 'google');
  if (!mailV) return setHtml('#mail', L('<p class="m yuk">Loading mail…</p>'));
  // account chips (only with more than one account): unread count each, "!" for one that needs reconnecting
  const cip =
    hl.length > 1
      ? `<div class="hvSehir mailHs" role="group" aria-label="${L('Account')}">${[{ email: '' } as MailAccount, ...hl]
          .map((h) => {
            const n = h.email ? +h.unread || 0 : +mailV!.unread || 0;
            return `<button data-mh="${esc(h.email)}" aria-pressed="${h.email === sec}" title="${esc(h.email || L('All accounts'))}">${h.email ? `<i class="mhN" style="--c:${mailRenk(h.email)}"></i>${esc(h.email.split('@')[0])}` : L('All')}${h.error ? ' !' : n ? ' · ' + n : ''}</button>`;
          })
          .join('')}</div>`
      : '';
  const hata = hs?.error
    ? `<div><p class="m">${esc(sec)}${hs.error === 'not_connected' ? L(' was disconnected. Connect it again.') : L(' could not be read: ') + esc(String(hs.error).slice(0, 120))}</p><button class="btn ana" data-mbagla>${L('Connect again')}</button></div>`
    : '';
  const l = mailV!.list.map((m, i): [MailItem, number] => [m, i]).filter(([m]) => !sec || m.account === sec);
  setHtml(
    '#mail',
    cip +
      (hata ||
        l
          .map(
            ([m, i]) =>
              `<button class="hb${m.unread ? ' yeni' : ''}" data-m="${i}" title="${esc(m.subject || L('(no subject)'))} — ${esc(m.from)}${hl.length > 1 && m.account ? ' → ' + esc(m.account) : ''}${m.preview ? '\n\n' + esc(mailOzet(m.preview)) : ''}"><span><b>${hl.length > 1 && !sec ? `<i class="mhN" style="--c:${mailRenk(m.account as string)}" aria-hidden="true"></i>` : ''}${esc(m.subject || L('(no subject)'))}</b><small>${esc(mailAd(m.from))}${m.t ? ' · ' + timeAgo(m.t) : ''}</small></span></button>`,
          )
          .join('') ||
        L('<p class="m">The inbox is empty.</p>')),
  );
  markNewRows(
    'mail',
    [...el.querySelectorAll<HTMLElement>('[data-m]')].map((b): [HTMLElement, string] => [
      b,
      mailV!.list[+b.dataset.m!]?.id ?? b.title,
    ]),
  );
  $('#mailAlt').textContent =
    'Mail · ' + Lf('updated {0}', timeAgo(mailT)) + (mailHata ? L(' · could not refresh') : '');
}
// The card changes at once; a failed request puts it back (opening the mail in Gmail marks it read anyway, so a click stays quiet)
export const mailSay = (d: number, e?: string) => {
  mailV!.unread = Math.max(0, (+mailV!.unread || 0) + d);
  const h = mailHesaplar().find((x) => x.email === e);
  if (h) h.unread = Math.max(0, (+h.unread || 0) + d);
};
export async function mailIslem(m: MailItem, action: string, sessiz?: boolean) {
  if (!m || !mailV || (action === 'read' && !m.unread) || (action === 'unread' && m.unread)) return;
  const i = mailV!.list.indexOf(m),
    yeni = m.unread;
  if (action === 'read') {
    m.unread = false;
    mailOkunan.add(m.id);
    mailSay(-1, m.account);
  } else if (action === 'unread') {
    m.unread = true;
    mailOkunan.delete(m.id);
    mailSay(1, m.account);
  } else {
    mailV!.list.splice(i, 1);
    mailArsiv.add(m.id);
    if (yeni) mailSay(-1, m.account);
  } // archive: out of the inbox (it stays in All Mail)
  mailCiz();
  const r = await api('/api/mail/action', { id: m.id, action: action, account: m.account || '' });
  if (r.status === 'ok' || sessiz) return;
  // back as it was, if the list was not refreshed meanwhile
  if (action === 'read') mailOkunan.delete(m.id);
  const g = mailV?.list.find((x) => x.id === m.id);
  if (action === 'archive') {
    mailArsiv.delete(m.id);
    if (!g && i >= 0) {
      mailV!.list.splice(Math.min(i, mailV!.list.length), 0, m);
      if (yeni) mailSay(1, m.account);
    }
  } else if (g && g.unread !== yeni) {
    g.unread = yeni;
    mailSay(yeni ? 1 : -1, m.account);
  }
  mailCiz();
  if (r.status === 'no_permission')
    toast(L('Update the Google permission for this'), L('Update permission'), () => connectService('google'));
  else toast(L('Could not do it: ') + r.status);
}
export const mailOkundu = (m: MailItem, sessiz?: boolean) => mailIslem(m, 'read', sessiz);
// Gmail: /u/<address> opens the right account when several are signed in. Outlook: the message's own web link from Graph.
export const mailOutlook = (m: MailItem) => !!m && !m.thread && 'link' in m;
export const mailAc = (m?: MailItem | null) => {
  if (!m) return;
  if (mailOutlook(m)) {
    api('/api/open', {
      url: /^https:\/\/outlook\.(live|office|office365)\.com\//.test(m.link || '')
        ? m.link
        : 'https://outlook.live.com/mail/',
    });
    return mailOkundu(m, true);
  }
  if (/^[0-9a-z]+$/i.test(m.thread as string)) {
    api('/api/open', {
      url:
        'https://mail.google.com/mail/u/' + (m.account ? encodeURIComponent(m.account) : '0') + '/#inbox/' + m.thread,
    });
    mailOkundu(m, true);
  }
};
export function mailMenu(x: number, y: number, m: MailItem) {
  showMenu(x, y, [
    [mailOutlook(m) ? L('Open in Outlook') : L('Open in Gmail'), () => mailAc(m)],
    null,
    m.unread ? [L('Mark as read'), () => mailIslem(m, 'read')] : [L('Mark as unread'), () => mailIslem(m, 'unread')],
    [L('Archive'), () => mailIslem(m, 'archive')],
    null,
    kartAltMenu('mail'),
  ]);
}
// wiring, run once by main.ts at startup
export function initMail() {
  $('#mail').onclick = (e) => {
    const h = (e.target as Element).closest<HTMLElement>('[data-mh]');
    if (h) {
      if (h.dataset.mh) S.ayar.mailHesap = h.dataset.mh;
      else delete S.ayar.mailHesap;
      save();
      mailCiz();
      return playTransition('#mail .hb');
    }
    if ((e.target as Element).closest<HTMLElement>('[data-mbagla]')) return addMailAccount();
    const b = (e.target as Element).closest<HTMLElement>('[data-m]');
    mailAc(b && mailV?.list[+b.dataset.m!]);
  };
  $('#mailYenile').onclick = () => mail(true);
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  mailGorulen: (v: Set<string> | null) => (mailGorulen = v),
});
