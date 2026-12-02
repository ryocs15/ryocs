import { $, IKON, SVG, animMs, api, esc, tost } from './core';
import { kapat, pencere, sor } from './dialog';
import { takvimYenile } from './calendar';
import { A, S, kaydet, kaydetSimdi, kt, setS } from './state';
import { ayarCiz, yedekAd } from './settings';
import { spotify } from './spotify';
import { mail, mailRenkSec } from './mail';

// Account setup: a step-by-step dialog; credentials are written to config.json through the server, no need to open the file by hand
export const KUR: Record<
  string,
  { ad: string; gizli: boolean; ipucu: string; adim: [string, (string | null)?, string?][]; not: string }
> = {
  google: {
    ad: L('Google Takvim', 'Google Calendar'),
    gizli: true,
    ipucu: '1234…apps.googleusercontent.com',
    adim: [
      [
        L(
          'Google Cloud’da yeni bir proje oluştur (adı önemli değil, ör. RYOCS).',
          'Create a new project in Google Cloud (any name, e.g. RYOCS).',
        ),
        'https://console.cloud.google.com/projectcreate',
      ],
      [
        L(
          'Projede Google Calendar API’yi etkinleştir.',
          'Enable the Google Calendar API (and the Gmail API for the mail card) in the project.',
        ),
        'https://console.cloud.google.com/apis/library/calendar-json.googleapis.com',
      ],
      [
        L(
          'Google Auth Platform’u başlat: uygulama adı RYOCS, kitle “Harici”.',
          'Start Google Auth Platform: app name RYOCS, audience “External”.',
        ),
        'https://console.cloud.google.com/auth/overview',
      ],
      [
        L(
          'Kitle sayfasında kendi Gmail adresini test kullanıcısı olarak ekle.',
          'On the Audience page add your own Gmail address as a test user.',
        ),
        'https://console.cloud.google.com/auth/audience',
      ],
      [
        L(
          'İstemciler → İstemci oluştur → uygulama türü “Masaüstü uygulaması”. Çıkan JSON dosyasını indir ya da iki değeri aşağıya yapıştır.',
          'Clients → Create client → application type “Desktop app”. Download the JSON file or paste the two values below.',
        ),
        'https://console.cloud.google.com/auth/clients',
      ],
    ],
    not: L(
      'Uygulama “Test” durumundayken Google 7 günde bir yeniden giriş ister. Bunu önlemek için Kitle sayfasında “Uygulamayı yayınla”ya bas; girişte çıkan “Google bu uygulamayı doğrulamadı” uyarısında Gelişmiş → RYOCS’a git’i seç.',
      'While the app is in “Testing”, Google asks you to sign in again every 7 days. To avoid this press “Publish app” on the Audience page; on the “Google hasn’t verified this app” warning choose Advanced → Go to RYOCS.',
    ),
  },
  spotify: {
    ad: 'Spotify',
    gizli: false,
    ipucu: L('32 karakter, ör. 3f9a0c…', '32 characters, e.g. 3f9a0c…'),
    adim: [
      [
        L(
          'Spotify for Developers panelinde “Create app”e tıkla.',
          'In the Spotify for Developers dashboard click “Create app”.',
        ),
        'https://developer.spotify.com/dashboard',
      ],
      [
        L(
          'Redirect URI alanına bunu ekle, “Web API”yi işaretle ve kaydet:',
          'Add this to the Redirect URI field, tick “Web API” and save:',
        ),
        null,
        'http://127.0.0.1:8765/callback/spotify',
      ],
      [
        L(
          'Uygulamanın Settings sayfasındaki Client ID’yi aşağıya yapıştır. Gizli anahtar gerekmez.',
          'Paste the Client ID from the app’s Settings page below. No secret is needed.',
        ),
      ],
    ],
    not: L(
      'Oynat/duraklat ve ses kontrolü Spotify Premium ister.',
      'Play/pause and volume control require Spotify Premium.',
    ),
  },
  // Outlook / Hotmail: a free app registration in Azure (Microsoft Entra); a public client, so no secret
  microsoft: {
    ad: 'Outlook',
    gizli: false,
    ipucu: '0a1b2c3d-4e5f-6789-abcd-ef0123456789',
    adim: [
      [
        L(
          'Azure’da Microsoft hesabınla oturum aç ve “Uygulama kayıtları → Yeni kayıt”a tıkla.',
          'Sign in to Azure with your Microsoft account and click “App registrations → New registration”.',
        ),
        'https://portal.azure.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade',
      ],
      [
        L(
          'Ad: RYOCS. Desteklenen hesap türleri: “Herhangi bir kuruluş dizinindeki hesaplar ve kişisel Microsoft hesapları”.',
          'Name: RYOCS. Supported account types: “Accounts in any organizational directory and personal Microsoft accounts”.',
        ),
      ],
      [
        L(
          'Yeniden yönlendirme URI’si: platform “Genel istemci/yerel (mobil ve masaüstü)”, adres bu. Sonra “Kaydet”:',
          'Redirect URI: platform “Public client/native (mobile & desktop)”, this address. Then “Register”:',
        ),
        null,
        'http://localhost:8765/callback/microsoft',
      ],
      [
        L(
          'Kimlik doğrulama → Gelişmiş ayarlar → “Genel istemci akışlarına izin ver”: Evet → Kaydet.',
          'Authentication → Advanced settings → “Allow public client flows”: Yes → Save.',
        ),
      ],
      [
        L(
          'API izinleri → İzin ekle → Microsoft Graph → Temsilci izinleri: Mail.ReadWrite (User.Read zaten ekli).',
          'API permissions → Add a permission → Microsoft Graph → Delegated permissions: Mail.ReadWrite (User.Read is already there).',
        ),
      ],
      [
        L(
          'Genel bakış sayfasındaki “Uygulama (istemci) kimliği”ni aşağıya yapıştır. Gizli anahtar gerekmez.',
          'Paste the “Application (client) ID” from the Overview page below. No secret is needed.',
        ),
      ],
    ],
    not: L(
      'RYOCS maillerini okur; okundu ya da okunmadı işaretleyebilir ve Arşiv klasörüne taşıyabilir; silemez, gönderemez.',
      'RYOCS reads your mail and can mark it read or unread and move it to the Archive folder; it cannot delete or send.',
    ),
  },
};
export const idGecerli = (p: string, v: string) =>
  p === 'google'
    ? /^[\x21-\x7e]{1,200}\.apps\.googleusercontent\.com$/.test(v)
    : p === 'microsoft'
      ? /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)
      : /^[0-9a-f]{32}$/i.test(v);
export const idHata = (p: string) =>
  p === 'google'
    ? L(
        'Google istemci kimliği “.apps.googleusercontent.com” ile biter.',
        'A Google client ID ends with “.apps.googleusercontent.com”.',
      )
    : p === 'microsoft'
      ? L(
          'Uygulama (istemci) kimliği 8-4-4-4-12 biçimindedir, ör. 0a1b2c3d-4e5f-….',
          'An Application (client) ID looks like 8-4-4-4-12, e.g. 0a1b2c3d-4e5f-….',
        )
      : L(
          'Spotify Client ID 32 karakterlik bir koddur (0-9, a-f).',
          'A Spotify Client ID is a 32-character code (0-9, a-f).',
        );
export async function kurulum(p: string) {
  const k = KUR[p],
    c = await api('/api/config'),
    id = c.veri?.[p + '_id'] || '',
    kurulu = !!id;
  const d = pencere(
    `<form class="ic"><div class="dh"><h1>${k.ad}${L(' bağlantısı</h1><button class="rb" type="button" data-kapat aria-label="Kapat" title="Kapat (Esc)">', ' connection</h1><button class="rb" type="button" data-kapat aria-label="Close" title="Close (Esc)">')}${SVG(IKON.kapat)}${L('</button></div>\n    <p class="m">Bir kerelik kurulum, birkaç dakika sürer. Kimlikler yalnızca bu bilgisayarda saklanır.</p>\n    <ol class="adim">', '</button></div>\n    <p class="m">A one-time setup that takes a few minutes. The credentials are stored only on this computer.</p>\n    <ol class="adim">')}${k.adim.map(([m, url, kopya]) => `<li><span>${m}${kopya ? `<code>${kopya}</code>` : ''}</span>${url ? `<button type="button" class="btn k" data-ac="${url}${L('" title="Tarayıcıda aç">Aç ↗</button>', '" title="Open in browser">Open ↗</button>')}` : kopya ? `<button type="button" class="btn k" data-kopya="${kopya}${L('">Kopyala</button>', '">Copy</button>')}` : ''}</li>`).join('')}</ol>
    ${k.gizli ? L('<button type="button" class="btn k" id="kJson">İndirilen JSON dosyasını seç…</button><input type="file" id="kDosya" accept=".json,application/json" hidden>', '<button type="button" class="btn k" id="kJson">Choose the downloaded JSON file…</button><input type="file" id="kDosya" accept=".json,application/json" hidden>') : ''}${L('\n    <label>İstemci kimliği (Client ID)<input class="in" name="id" value="', '\n    <label>Client ID<input class="in" name="id" value="')}${esc(id)}" placeholder="${k.ipucu}" required autocomplete="off" spellcheck="false"></label>
    ${k.gizli ? `${L('<label>Gizli anahtar (Client secret)<input class="in" name="sec" type="password" autocomplete="off" spellcheck="false" placeholder="', '<label>Client secret<input class="in" name="sec" type="password" autocomplete="off" spellcheck="false" placeholder="')}${kurulu ? L('değiştirmeyeceksen boş bırak', 'leave empty to keep the current one') : 'GOCSPX-…'}"${kurulu ? '' : ' required'}></label>` : ''}
    <p class="m kucuk">${k.not}${L('</p><p class="hata" role="alert"></p>\n    <div class="db"><button class="btn" type="button" data-kapat>Vazgeç</button><button class="btn ana">Kaydet ve bağlan</button></div></form>', '</p><p class="hata" role="alert"></p>\n    <div class="db"><button class="btn" type="button" data-kapat>Cancel</button><button class="btn ana">Save and connect</button></div></form>')}`,
    true,
  );
  const f = d.firstChild as HTMLFormElement,
    hata = (m?: string) => (f.querySelector('.hata')!.textContent = m || ''),
    alan = (n: string) => f.querySelector<HTMLInputElement>(`[name=${n}]`)!;
  alan('id').focus();
  f.onclick = (e) => {
    const b = e.target as HTMLElement;
    if (b.dataset.ac) api('/api/open', { url: b.dataset.ac });
    if (b.dataset.kopya) {
      const tamam = () => {
        b.textContent = L('Kopyalandı ✓', 'Copied ✓');
        setTimeout(() => (b.textContent = L('Kopyala', 'Copy')), 1500);
      };
      // if the clipboard API is not allowed, the old way: select the text and copy
      navigator.clipboard.writeText(b.dataset.kopya).then(tamam, () => {
        const s = getSelection()!;
        s.selectAllChildren(b.previousElementSibling!.querySelector('code')!);
        if (document.execCommand('copy')) tamam();
        else
          hata(
            L(
              'Kopyalanamadı; adresi seçip Ctrl+C ile kopyalayın.',
              'Could not copy; select the address and press Ctrl+C.',
            ),
          );
        s.removeAllRanges();
      });
    }
    if (b.id === 'kJson') f.querySelector<HTMLElement>('#kDosya')!.click();
  };
  // The client_secret_….json Google downloads: {"installed":{"client_id","client_secret"}}
  f.querySelector<HTMLElement>('#kDosya')?.addEventListener('change', async (e) => {
    const fl = (e.target as HTMLInputElement).files![0];
    (e.target as HTMLInputElement).value = '';
    if (!fl) return;
    try {
      const j = JSON.parse(await fl.text()),
        o = j.installed || j.web || {};
      if (!o.client_id) throw 0;
      alan('id').value = o.client_id;
      alan('sec').value = o.client_secret || '';
      hata('');
      if (j.web)
        hata(
          L(
            'Bu bir “Web uygulaması” istemcisi; “Masaüstü uygulaması” türünde istemci oluşturman gerekir.',
            'This is a “Web application” client; you need to create a “Desktop app” client.',
          ),
        );
    } catch {
      hata(L('Bu dosyada Google istemci kimliği bulunamadı.', 'No Google client ID found in this file.'));
    }
  });
  f.oninput = (e) => {
    if ((e.target as HTMLInputElement).name === 'id') {
      const v = (e.target as HTMLInputElement).value.trim();
      hata(v && !idGecerli(p, v) ? idHata(p) : '');
    }
  };
  f.onsubmit = async (e) => {
    e.preventDefault();
    const id = alan('id').value.trim();
    if (!idGecerli(p, id)) {
      alan('id').focus();
      return hata(idHata(p));
    }
    const b = f.querySelector<HTMLButtonElement>('.ana')!;
    b.disabled = true;
    b.textContent = L('Kaydediliyor…', 'Saving…');
    const bas = Math.floor(Date.now() / 1000) - 2;
    const r = await api('/api/creds/' + p, { client_id: id, client_secret: alan('sec')?.value.trim() || '' });
    if (r.durum !== 'ok') {
      b.disabled = false;
      b.textContent = L('Kaydet ve bağlan', 'Save and connect');
      return hata(String(r.durum).slice(0, 200));
    }
    if (p === 'microsoft') return postaBekle('microsoft', bas); // saving opened the sign-in already
    bekle(p);
  };
}
// An extra mail account (tur: 'gmail' | 'microsoft'): the service asks which account in the browser; done once the settings
// list a new connected address. Gmail uses the main Google client (connected first), Outlook its own app registration.
export async function postaEkle(tur = 'gmail') {
  const c0 = await api('/api/config');
  if (tur === 'gmail') {
    if (c0.veri?.google === 'kimlik_yok') return kurulum('google');
    if (c0.veri?.google !== 'ok')
      return tost(L('Önce ana Google hesabını bağla', 'Connect your main Google account first'));
  } else if (c0.veri?.microsoft !== 'ok') return kurulum('microsoft');
  const bas = Math.floor(Date.now() / 1000) - 2;
  const r = await api('/api/connect/' + tur, {});
  if (r.durum !== 'ok') return tost(String(r.durum).slice(0, 120));
  postaBekle(tur, bas);
}
// waits for an account of this type signed in after bas (seconds): an account already there, or re-added, is told apart by that
export function postaBekle(tur: string, bas: number) {
  const ms = tur === 'microsoft';
  const d = pencere(
    `<div class="ic"><div class="dh"><h1>${ms ? 'Outlook' : 'Gmail'}</h1><button class="rb" data-kapat aria-label="${L('Kapat', 'Close')}" title="${L('Kapat (Esc)', 'Close (Esc)')}">${SVG(IKON.kapat)}</button></div>` +
      `<div class="durum" aria-live="polite"><span class="cark"></span><p>${L('Tarayıcıda eklemek istediğin hesabı seçip izin ver.', 'Choose the account to add in your browser and allow access.')}<br><small class="m">${ms ? L('Microsoft “Bu uygulama doğrulanmadı” derse, kaydı sen yaptığın için Kabul et’e basabilirsin.', 'If Microsoft says the app is unverified, you can accept: you registered it yourself.') : L('Hesap Google Cloud’da test kullanıcısı olarak ekli olmalı.', 'The account must be a test user in Google Cloud.')}</small></p></div>` +
      `<div class="db"><button class="btn" id="kTekrar">${L('Tarayıcıyı tekrar aç', 'Open the browser again')}</button><button class="btn" data-kapat>${L('Kapat', 'Close')}</button></div></div>`,
  );
  d.querySelector<HTMLElement>('#kTekrar')!.onclick = () => api('/api/connect/' + tur, {});
  d.yokla = setInterval(async () => {
    const c = await api('/api/config'),
      y = (c.veri?.posta || []).find(
        (h: { durum: string; tur?: string; eklendi?: number }) =>
          h.durum === 'ok' && (h.tur || 'gmail') === tur && (+h.eklendi! || 0) >= bas,
      );
    if (!d.open || !y) return;
    clearInterval(d.yokla);
    d.querySelector<HTMLElement>('.durum')!.innerHTML =
      `<span class="tamam">✓</span><p>${esc(y.eposta)}${L(' eklendi.', ' added.')}</p>`;
    d.querySelector<HTMLElement>('#kTekrar')!.remove();
    mail(true);
    if ($('#ayarlar').open) ayarCiz();
    setTimeout(() => kapat(d), animMs(1400) + 300);
  }, 1500);
}
export async function bagla(p: string) {
  const r = await api('/api/connect/' + p, {});
  if (r.durum === 'kimlik_yok') return kurulum(p);
  if (r.durum !== 'ok') return tost(String(r.durum).slice(0, 120));
  bekle(p);
}
// Waits for permission in the browser; the dialog updates itself once connected
export function bekle(p: string) {
  const k = KUR[p],
    d = pencere(
      `<div class="ic"><div class="dh"><h1>${k.ad}</h1><button class="rb" data-kapat aria-label="${L('Kapat', 'Close')}" title="${L('Kapat (Esc)', 'Close (Esc)')}">${SVG(IKON.kapat)}${L('</button></div>\n    <div class="durum" aria-live="polite"><span class="cark"></span><p>Tarayıcıda açılan sayfada hesabını seçip izin ver.<br><small class="m">Bu pencere bağlantı kurulunca kendiliğinden güncellenir.</small></p></div>\n    <div class="db"><button class="btn" id="kTekrar">Tarayıcıyı tekrar aç</button><button class="btn" data-kapat>Kapat</button></div></div>', '</button></div>\n    <div class="durum" aria-live="polite"><span class="cark"></span><p>Choose your account and allow access on the page that opened in your browser.<br><small class="m">This window updates by itself once connected.</small></p></div>\n    <div class="db"><button class="btn" id="kTekrar">Open the browser again</button><button class="btn" data-kapat>Close</button></div></div>')}`,
    );
  d.querySelector<HTMLElement>('#kTekrar')!.onclick = () => api('/api/connect/' + p, {});
  d.yokla = setInterval(async () => {
    const c = await api('/api/config');
    if (!d.open || c.veri?.[p] !== 'ok' || (p === 'google' && !c.veri.google_izin)) return;
    clearInterval(d.yokla);
    d.querySelector<HTMLElement>('.durum')!.innerHTML =
      `<span class="tamam">✓</span><p>${k.ad}${L(' bağlandı.</p>', ' connected.</p>')}`;
    d.querySelector<HTMLElement>('#kTekrar')!.remove();
    takvimYenile();
    spotify();
    if ($('#ayarlar').open) ayarCiz();
    setTimeout(() => kapat(d), animMs(1400) + 300);
  }, 1500);
}
// Operations that replace all data: the current state is saved first, then the page reloads
export async function veriDegistir(yol: string, govde: unknown) {
  await kaydetSimdi();
  clearTimeout(kt);
  const eski = S;
  setS(null); // S empty: no autosave during the request or on close writes the old data over the new
  const r = await api(yol, govde);
  if (r.durum !== 'ok') {
    setS(eski);
    return tost(String(r.durum).slice(0, 120));
  }
  location.reload();
}
// wiring, run once by main.ts at startup
export function initSetup() {
  $('#b_posta').onclick = () => postaEkle('gmail');
  $('#b_outlook').onclick = () => postaEkle('microsoft');
  $('#k_microsoft').onclick = () => kurulum('microsoft');
  $('#aPosta').onclick = async (e) => {
    const pb = (e.target as Element).closest<HTMLElement>('[data-pb]');
    if (pb) return postaEkle(pb.dataset.pb);
    const pr = (e.target as Element).closest<HTMLElement>('[data-pr]');
    if (pr) return mailRenkSec(pr.dataset.pr!);
    const s = (e.target as Element).closest<HTMLElement>('[data-ps]')?.dataset.ps;
    if (!s) return;
    if (
      !(await sor(
        L('Hesap kaldırılsın mı?', 'Remove the account?'),
        [],
        L('Kaldır', 'Remove'),
        s +
          L(
            ': RYOCS bu hesabın maillerini artık göstermez. Hesaptaki maillere dokunulmaz.',
            ': RYOCS no longer shows its mail. Nothing changes in the mailbox.',
          ),
        true,
      ))
    )
      return;
    await api('/api/posta_sil', { eposta: s });
    if (A('mailHesap') === s) delete S.ayar.mailHesap;
    ayarCiz();
    mail(true);
  };
  $('#aKbd').onchange = async (e) => {
    const v = (e.target as HTMLInputElement).value,
      r = await api('/api/kisayol', { i: v === 'yok' ? null : +v });
    if (r.durum === 'ok') {
      S.ayar.kisayol = v === 'yok' ? 'yok' : (+v as unknown as string);
      kaydet();
      tost(v === 'yok' ? L('Kısayol kapatıldı', 'Shortcut turned off') : L('Kısayol: ', 'Shortcut: ') + r.veri);
    } else tost(String(r.durum).slice(0, 120));
    ayarCiz();
  };
  $('#aCfg').onclick = () => api('/api/config/open', {});
  $('#aLog').onclick = () => api('/api/log/open', {});
  $('#aYedek').onclick = async () => {
    await kaydetSimdi();
    api('/api/backups', {});
  };
  $('#aDis').onclick = async () => {
    await kaydetSimdi();
    const r = await api('/api/export', {});
    tost(
      r.durum === 'ok'
        ? L('İndirilenler klasörüne kaydedildi (şifresiz)', 'Saved to the Downloads folder (not encrypted)')
        : String(r.durum).slice(0, 120),
    );
  };
  $('#aGeri').onclick = async () => {
    const ad = $('#aYedekSec').value;
    if (!ad) return;
    if (
      await sor(
        L('Yedek geri yüklensin mi?', 'Restore this backup?'),
        [],
        L('Geri yükle', 'Restore'),
        `"${yedekAd(ad)}${L('" yüklenecek. Şu anki veriler "Geri yüklemeden önceki hâl" olarak saklanır, istersen ona geri dönebilirsin.', '" will be loaded. The current data is kept as "State before restore", so you can go back to it.')}`,
        true,
      )
    )
      veriDegistir('/api/backups/restore', { ad });
  };
  $('#aIc').onclick = () => $('#aDosya').click();
  $('#aDosya').onchange = async (e) => {
    const f = (e.target as HTMLInputElement).files![0];
    (e.target as HTMLInputElement).value = '';
    if (!f) return;
    let v;
    try {
      v = JSON.parse(await f.text());
    } catch {
      return tost(L('Dosya okunamadı: geçerli bir JSON değil', 'Could not read the file: not valid JSON'));
    }
    if (
      !v ||
      typeof v !== 'object' ||
      Array.isArray(v) ||
      !(Array.isArray(v.todos) || Array.isArray(v.notlar) || typeof v.notes === 'string')
    )
      return tost(L('Bu bir RYOCS yedeği gibi görünmüyor', 'This does not look like a RYOCS backup'));
    if (
      await sor(
        L('İçe aktarılsın mı?', 'Import?'),
        [],
        L('İçe aktar', 'Import'),
        `"${f.name}${L('" şu anki verilerin yerine geçecek. Şu anki veriler "Geri yüklemeden önceki hâl" olarak saklanır.', '" will replace the current data. The current data is kept as "State before restore".')}`,
        true,
      )
    )
      veriDegistir('/api/import', { veri: v });
  };
}
