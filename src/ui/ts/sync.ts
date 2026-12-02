import { $, api, tost } from './core';
import { kapat, pencere, sor } from './dialog';
import { kaydetSimdi } from './state';
import { dugmeSw } from './settings';
import { veriDegistir } from './setup';
import type { Reply } from './types';
// OneDrive sync (Settings → Data). If both computers have changes, the user is asked which one stays; the loser stays in the backups.
export let esDurum = '';
export const setEsDurum = (v: string) => {
  esDurum = v;
}; // other modules assign through these (an imported binding is read-only)
export function esitleYaz(r: Reply) {
  const v = r.durum === 'ok' && r.veri ? r.veri : { durum: 'hata' };
  esDurum = v.durum;
  $('#aEs').setAttribute('aria-checked', !!v.acik);
  $('#aEsCoz').hidden = v.durum !== 'catisma';
  $('#aEsPar').hidden = !v.acik;
  const sif = v.parola
    ? L(' · parolayla şifreli', ' · password-encrypted')
    : L(' · kopya şifresiz (Parola…)', ' · copy not encrypted (Password…)');
  $('#aEsD').textContent =
    (
      {
        kapali: L('kapalı', 'off') + (v.klasor ? ' · ' + v.klasor : ''),
        ok: L('açık · ', 'on · ') + v.klasor + '\\RYOCS' + sif,
        guncellendi: L('açık · ', 'on · ') + v.klasor + '\\RYOCS' + sif,
        parola: L(
          'OneDrive kopyası parolalı: bu bilgisayarda parolayı gir',
          'The OneDrive copy has a password: enter it on this computer',
        ),
        uzak_yeni: L(
          "OneDrive'da daha yeni veri var; RYOCS yeniden açılınca alınır",
          'OneDrive has newer data; it will be loaded when RYOCS restarts',
        ),
        okunamadi: L(
          'OneDrive kopyası şu an okunamıyor: eşitleme bekliyor',
          'The OneDrive copy cannot be read right now: sync is waiting',
        ),
        klasor_yok: L('OneDrive klasörü bulunamadı', 'OneDrive folder not found'),
        catisma: L(
          'iki bilgisayarda farklı değişiklik var: eşitleme bekliyor',
          'different changes on two computers: sync is waiting',
        ),
      } as Record<string, string>
    )[v.durum] || L('durum okunamadı: ', 'could not read status: ') + String(r.durum).slice(0, 80);
  return v;
}
export function esitleBildir() {
  const d = esDurum;
  esDurum = '';
  if (d === 'guncellendi') tost(L("OneDrive'daki daha yeni veri alındı", 'Loaded the newer data from OneDrive'));
  else if (d === 'okunamadi')
    tost(
      L(
        'OneDrive kopyası şu an okunamıyor: eşitleme bekliyor',
        'The OneDrive copy cannot be read right now: sync is waiting',
      ),
    );
  else if (d === 'catisma') esitleSor();
  else if (d === 'parola')
    tost(
      L(
        'OneDrive kopyası parolalı: Ayarlar → Veri ve yedekler → Parola…',
        'The OneDrive copy has a password: Settings → Data and backups → Password…',
      ),
    );
} // once at startup
export async function esitleSor() {
  const d = pencere(
    `${L('<div class="ic"><h1>Eşitleme çakışması</h1><p class="m">Bu bilgisayardaki veri ile OneDrive\'daki veri birbirinden farklı değişmiş. Hangisi kalsın? Diğeri silinmez: Ayarlar → Veri ve yedekler → "Yedekten geri yükle" listesinde durur.</p>', '<div class="ic"><h1>Sync conflict</h1><p class="m">The data on this computer and on OneDrive changed differently. Which one should stay? The other is not deleted: it stays in Settings → Data and backups → "Restore from backup".</p>')}` +
      `${L('<div class="db"><button class="btn" data-kapat>Sonra</button><button class="btn" data-es="uzak">OneDrive\'daki</button><button class="btn ana" data-es="yerel">Bu bilgisayardaki</button></div></div>', '<div class="db"><button class="btn" data-kapat>Later</button><button class="btn" data-es="uzak">The OneDrive one</button><button class="btn ana" data-es="yerel">This computer\'s</button></div></div>')}`,
  );
  d.onclick = async (e) => {
    const s = (e.target as HTMLElement).dataset?.es;
    if (!s) return;
    kapat(d);
    if (s === 'uzak') return veriDegistir('/api/esitle', { sec: 'uzak' });
    await kaydetSimdi();
    const v = esitleYaz(await api('/api/esitle', { sec: 'yerel' }));
    tost(
      v.durum === 'ok'
        ? L("Bu bilgisayardaki veri OneDrive'a yazıldı", "Wrote this computer's data to OneDrive")
        : L('Eşitlenemedi', 'Could not sync'),
    );
  };
}
// wiring, run once by main.ts at startup
export function initSync() {
  $('#aEsCoz').onclick = esitleSor;
  // OneDrive copy password: the same on every computer; this PC keeps it encrypted. Empty = the copy is written without encryption again.
  $('#aEsPar').onclick = async () => {
    const k = await sor(
      L('OneDrive parolası', 'OneDrive password'),
      [
        {
          ad: L(
            'Parola (en az 8 karakter; boş: şifreleme kapalı)',
            'Password (at least 8 characters; empty: no encryption)',
          ),
          tip: 'password',
        },
      ],
      L('Kaydet', 'Save'),
      L(
        "OneDrive'daki kopya bu parolayla şifrelenir. Diğer bilgisayarda da aynı parolayı gir. Parolayı unutursan OneDrive kopyası açılmaz; bu bilgisayardaki veri etkilenmez.",
        'The copy on OneDrive is encrypted with this password. Enter the same password on the other computer. If you forget it the OneDrive copy cannot be opened; the data on this computer is not affected.',
      ),
    );
    if (!k) return;
    await kaydetSimdi();
    const r = await api('/api/esitle', { parola: k[0] });
    if (r.durum !== 'ok') return tost(String(r.durum).slice(0, 120));
    const v = esitleYaz(r);
    tost(
      k[0]
        ? L('OneDrive parolası kaydedildi', 'OneDrive password saved')
        : L('OneDrive kopyası artık şifresiz', 'The OneDrive copy is no longer encrypted'),
    );
    if (v.durum === 'uzak_yeni' || v.durum === 'catisma') esitleSor();
  };
  dugmeSw('#aEs', async (on: boolean) => {
    let v = esitleYaz(await api('/api/esitle', { acik: on }));
    if (on && v.durum === 'klasor_yok') {
      const k = await sor(
        L('OneDrive klasörü', 'OneDrive folder'),
        [{ ad: L('Klasör yolu', 'Folder path'), ipucu: L('ör. D:\\OneDrive', 'e.g. D:\\OneDrive'), zorunlu: 1 }],
        L('Kaydet', 'Save'),
        L(
          'OneDrive klasörü kendiliğinden bulunamadı. Tam yolunu yaz.',
          'The OneDrive folder was not found automatically. Type its full path.',
        ),
      );
      v = esitleYaz(await api('/api/esitle', k ? { acik: true, klasor: k[0] } : { acik: false }));
      if (k && v.durum === 'hata') tost(L('Klasör bulunamadı', 'Folder not found'));
    }
    if (v.durum === 'catisma') esitleSor();
  });
}
