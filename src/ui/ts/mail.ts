import { $, C, api, baglan, bildir, esc, tost } from './core';
import { menu } from './menu';
import { sor } from './dialog';
import { kartAltMenu } from './clock';
import { ekYaz } from './extras';
import { A, S, kaydet } from './state';
import { gecisOynat, yeniSatirlar } from './tasks';
import { oncesi } from './apps';
import { ayarCiz } from './settings';
import { kartAcik } from './cards';
import { bagla, postaEkle } from './setup';
import { setters } from './test';
import type { MailAccount, MailData, MailItem } from './types';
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
  const r = await api('/api/mail?n=' + (A('mailSayi') || 15));
  mailT = Date.now();
  if (r.status === 'ok' && Array.isArray(r.data?.liste)) {
    mailV = r.data;
    mailHata = '';
    // archived here: dropped from a refresh that started earlier, forgotten once a refresh no longer has them
    for (const id of mailArsiv) if (!mailV!.liste.some((m) => m.id === id)) mailArsiv.delete(id);
    mailV!.liste = mailV!.liste.filter((m) => !mailArsiv.has(m.id) || (m.yeni && mailSay(-1, m.hesap), false));
    mailYeniBildir(mailV!.liste);
    for (const m of mailV!.liste) if (mailOkunan.has(m.id) && !m.yeni) mailOkunan.delete(m.id);
    for (const m of mailV!.liste)
      if (mailOkunan.has(m.id) && m.yeni) {
        m.yeni = false;
        mailSay(-1, m.hesap);
      }
  } else mailHata = String(r.status);
  mailCiz();
}
// New mail: a notification for unread mail not seen before (card setting). The first fetch only remembers what is there.
// An account seen for the first time (just added) counts as a first fetch too: its inbox is remembered, not announced.
export let mailGorulen: Set<string> | null = null;
export const mailHesapGor = new Set();
export function mailYeniBildir(l: MailItem[]) {
  const y = mailGorulen ? l.filter((m) => m.yeni && !mailGorulen!.has(m.id) && mailHesapGor.has(m.hesap || '')) : [];
  for (const m of l) mailHesapGor.add(m.hesap || '');
  mailGorulen = new Set([...l.map((m) => m.id), ...(mailGorulen || [])].slice(0, 300));
  if (!y.length || A('mailBildir') === false) return;
  // with several accounts the notification says which one (all the same: in the title, mixed: on each line)
  const cok = (mailV?.hesaplar?.length || 0) > 1,
    hs = [...new Set(y.map((m) => m.hesap))],
    tek = cok && hs.length === 1 ? ' · ' + hs[0] : '';
  bildir(
    (y.length > 1 ? y.length + Ln(' new emails', y.length, ' new email') : L('New email')) + tek,
    y
      .slice(0, 3)
      .map(
        (m) =>
          (cok && !tek && m.hesap ? m.hesap.split('@')[0] + ' · ' : '') +
          mailAd(m.kimden) +
          ': ' +
          (m.konu || L('(no subject)')),
      )
      .join('\n'),
  );
}
// Several accounts: S.ayar.mailHesap = the address shown ('' or unknown: all, newest first, a colour dot per account)
export const mailHesaplar = () => mailV?.hesaplar || [];
export const mailSecili = () => {
  const h = A('mailHesap') || '';
  return mailHesaplar().some((x) => x.eposta === h) ? h : '';
};
// colour of an account: the one chosen (S.ayar.mailRenk {address: #rrggbb}, checked: it goes into a style), else by its place
export const mailRenk = (e: string) => {
  const r = A('mailRenk')?.[e];
  return /^#[0-9a-f]{6}$/i.test(r || '')
    ? r
    : C[
        Math.max(
          0,
          mailHesaplar().findIndex((x) => x.eposta === e),
        ) % 4
      ];
};
export async function mailRenkSec(e: string) {
  const v = await sor(L('Account colour'), [{ ad: e, tip: 'color', v: mailRenk(e) }], L('Save'));
  if (!v || !/^#[0-9a-f]{6}$/i.test(v[0])) return;
  S.ayar.mailRenk = { ...A('mailRenk'), [e]: v[0].toLowerCase() };
  kaydet();
  mailCiz();
  if ($('#ayarlar').open) ayarCiz();
}
export function mailRenkSifirla(e: string) {
  const o = { ...A('mailRenk') };
  delete o[e];
  if (Object.keys(o).length) S.ayar.mailRenk = o;
  else delete S.ayar.mailRenk;
  kaydet();
  mailCiz();
  if ($('#ayarlar').open) ayarCiz();
}
export function mailHesapMenu(x: number, y: number, e: string) {
  menu(x, y, [
    [L('Change its colour…'), () => mailRenkSec(e)],
    A('mailRenk')?.[e] ? [L('Default colour'), () => mailRenkSifirla(e)] : 0,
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
    hs = hl.find((x) => x.eposta === sec),
    say = sec ? +hs?.okunmamis! || 0 : +mailV?.okunmamis! || 0;
  $('#mailSay').textContent = (!mailHata && say > 0 ? say : '') as string;
  if (mailHata === 'no_permission')
    return (el.innerHTML = `${L('<div><p class="m">Update the Google permission for Gmail. RYOCS reads your mail and can mark it read or unread and archive it; it cannot delete or send.</p><button class="btn ana" onclick="bagla(\'google\')">Update permission</button></div>')}`);
  if (mailHata && /^403/.test(mailHata) && /Gmail API|accessNotConfigured|has not been used/i.test(mailHata))
    return (el.innerHTML = L(
      '<p class="m">The Gmail API is turned off in your Google Cloud project. console.cloud.google.com → APIs &amp; Services → Library → "Gmail API" → Enable, then refresh.</p>',
    ));
  if (mailHata && !mailV) return baglan(el, { status: mailHata }, 'Google', 'google');
  if (!mailV) return ekYaz('#mail', L('<p class="m yuk">Loading mail…</p>'));
  // account chips (only with more than one account): unread count each, "!" for one that needs reconnecting
  const cip =
    hl.length > 1
      ? `<div class="hvSehir mailHs" role="group" aria-label="${L('Account')}">${[{ eposta: '' } as MailAccount, ...hl]
          .map((h) => {
            const n = h.eposta ? +h.okunmamis || 0 : +mailV!.okunmamis || 0;
            return `<button data-mh="${esc(h.eposta)}" aria-pressed="${h.eposta === sec}" title="${esc(h.eposta || L('All accounts'))}">${h.eposta ? `<i class="mhN" style="--c:${mailRenk(h.eposta)}"></i>${esc(h.eposta.split('@')[0])}` : L('All')}${h.hata ? ' !' : n ? ' · ' + n : ''}</button>`;
          })
          .join('')}</div>`
      : '';
  const hata = hs?.hata
    ? `<div><p class="m">${esc(sec)}${hs.hata === 'not_connected' ? L(' was disconnected. Connect it again.') : L(' could not be read: ') + esc(String(hs.hata).slice(0, 120))}</p><button class="btn ana" data-mbagla>${L('Connect again')}</button></div>`
    : '';
  const l = mailV!.liste.map((m, i): [MailItem, number] => [m, i]).filter(([m]) => !sec || m.hesap === sec);
  ekYaz(
    '#mail',
    cip +
      (hata ||
        l
          .map(
            ([m, i]) =>
              `<button class="hb${m.yeni ? ' yeni' : ''}" data-m="${i}" title="${esc(m.konu || L('(no subject)'))} — ${esc(m.kimden)}${hl.length > 1 && m.hesap ? ' → ' + esc(m.hesap) : ''}${m.ozet ? '\n\n' + esc(mailOzet(m.ozet)) : ''}"><span><b>${hl.length > 1 && !sec ? `<i class="mhN" style="--c:${mailRenk(m.hesap as string)}" aria-hidden="true"></i>` : ''}${esc(m.konu || L('(no subject)'))}</b><small>${esc(mailAd(m.kimden))}${m.t ? ' · ' + oncesi(m.t) : ''}</small></span></button>`,
          )
          .join('') ||
        L('<p class="m">The inbox is empty.</p>')),
  );
  yeniSatirlar(
    'mail',
    [...el.querySelectorAll<HTMLElement>('[data-m]')].map((b): [HTMLElement, string] => [
      b,
      mailV!.liste[+b.dataset.m!]?.id ?? b.title,
    ]),
  );
  $('#mailAlt').textContent =
    'Mail · ' + Lf('updated {0}', oncesi(mailT)) + (mailHata ? L(' · could not refresh') : '');
}
// The card changes at once; a failed request puts it back (opening the mail in Gmail marks it read anyway, so a click stays quiet)
export const mailSay = (d: number, e?: string) => {
  mailV!.okunmamis = Math.max(0, (+mailV!.okunmamis || 0) + d);
  const h = mailHesaplar().find((x) => x.eposta === e);
  if (h) h.okunmamis = Math.max(0, (+h.okunmamis || 0) + d);
};
export async function mailIslem(m: MailItem, islem: string, sessiz?: boolean) {
  if (!m || !mailV || (islem === 'okundu' && !m.yeni) || (islem === 'okunmadi' && m.yeni)) return;
  const i = mailV!.liste.indexOf(m),
    yeni = m.yeni;
  if (islem === 'okundu') {
    m.yeni = false;
    mailOkunan.add(m.id);
    mailSay(-1, m.hesap);
  } else if (islem === 'okunmadi') {
    m.yeni = true;
    mailOkunan.delete(m.id);
    mailSay(1, m.hesap);
  } else {
    mailV!.liste.splice(i, 1);
    mailArsiv.add(m.id);
    if (yeni) mailSay(-1, m.hesap);
  } // archive: out of the inbox (it stays in All Mail)
  mailCiz();
  const r = await api('/api/mail_islem', { id: m.id, islem, hesap: m.hesap || '' });
  if (r.status === 'ok' || sessiz) return;
  // back as it was, if the list was not refreshed meanwhile
  if (islem === 'okundu') mailOkunan.delete(m.id);
  const g = mailV?.liste.find((x) => x.id === m.id);
  if (islem === 'arsiv') {
    mailArsiv.delete(m.id);
    if (!g && i >= 0) {
      mailV!.liste.splice(Math.min(i, mailV!.liste.length), 0, m);
      if (yeni) mailSay(1, m.hesap);
    }
  } else if (g && g.yeni !== yeni) {
    g.yeni = yeni;
    mailSay(yeni ? 1 : -1, m.hesap);
  }
  mailCiz();
  if (r.status === 'no_permission')
    tost(L('Update the Google permission for this'), L('Update permission'), () => bagla('google'));
  else tost(L('Could not do it: ') + r.status);
}
export const mailOkundu = (m: MailItem, sessiz?: boolean) => mailIslem(m, 'okundu', sessiz);
// Gmail: /u/<address> opens the right account when several are signed in. Outlook: the message's own web link from Graph.
export const mailOutlook = (m: MailItem) => !!m && !m.zincir && 'link' in m;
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
  if (/^[0-9a-z]+$/i.test(m.zincir as string)) {
    api('/api/open', {
      url: 'https://mail.google.com/mail/u/' + (m.hesap ? encodeURIComponent(m.hesap) : '0') + '/#inbox/' + m.zincir,
    });
    mailOkundu(m, true);
  }
};
export function mailMenu(x: number, y: number, m: MailItem) {
  menu(x, y, [
    [mailOutlook(m) ? L('Open in Outlook') : L('Open in Gmail'), () => mailAc(m)],
    null,
    m.yeni ? [L('Mark as read'), () => mailIslem(m, 'okundu')] : [L('Mark as unread'), () => mailIslem(m, 'okunmadi')],
    [L('Archive'), () => mailIslem(m, 'arsiv')],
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
      kaydet();
      mailCiz();
      return gecisOynat('#mail .hb');
    }
    if ((e.target as Element).closest<HTMLElement>('[data-mbagla]')) return postaEkle();
    const b = (e.target as Element).closest<HTMLElement>('[data-m]');
    mailAc(b && mailV?.liste[+b.dataset.m!]);
  };
  $('#mailYenile').onclick = () => mail(true);
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  mailGorulen: (v: Set<string> | null) => (mailGorulen = v),
});
