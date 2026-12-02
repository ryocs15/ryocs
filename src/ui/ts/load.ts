import { acilisT } from './titlebar';
import { $, K, adO, animMs, api, esc, onbSakla, onbYukle, setAdO } from './core';
import { pencere, sor } from './dialog';
import { kilitle, kilitli, profilCiz } from './profile';
import { tick } from './clock';
import { ileriAl, setSonGuncel, setUstSon } from './topbar';
import { setGorunum, takvim } from './calendar';
import { hava } from './weather';
import { A, S, kaydet, kaydetSimdi, normal, setS } from './state';
import { fromStored } from './stored';
import { ciz } from './tasks';
import { notCiz } from './notes';
import { hatirlat } from './reminders';
import { ozet } from './summary';
import { uygCiz } from './apps';
import { linkCiz } from './links';
import { ayarUygula } from './theme';
import { ayarAc, ayarCiz, yedekAd } from './settings';
import { veriDegistir } from './setup';
import { O, odakCiz, odakGeri, odakIstat, sure } from './focus';
import { spotify } from './spotify';
import { haber } from './news';
import { kur } from './currency';
import { sistem } from './system';
import { ekranAyar } from './screentime';
import { panoAyar } from './clipboard';
import { mail } from './mail';
import { esitleBildir, setEsDurum } from './sync';
import { yerlesimUygula } from './layout';

// data.json does not open (damaged, locked, or encrypted in another Windows account). Settings need the data, so the way out is offered here.
export async function veriKurtar(m: string) {
  $('#todos').innerHTML = `<p class="m">${esc(m)}</p>`;
  const y = await api('/api/backups/list?acilan=1'),
    l = y.durum === 'ok' ? y.veri : []; // only backups that open here (after a Windows reinstall none do)
  const d = pencere(
    `<div class="ic" id="kurtar"><h1>${L('Veriler açılamadı', 'Could not open the data')}</h1><p class="m">${esc(m)}</p>` +
      (l.length
        ? `<label>${L('Yedekten geri yükle', 'Restore from backup')}<select class="in" id="kurtarSec">${l.map((a: string) => `<option value="${esc(a)}">${esc(yedekAd(a))}</option>`).join('')}</select></label>`
        : `<p class="m">${L('Bu Windows hesabında açılabilen yedek yok. Dışa aktardığın bir dosya varsa içe aktar.', 'No backup opens in this Windows account. If you have an exported file, import it.')}</p>`) +
      `<div class="db"><button class="btn" data-k="klasor">${L('Klasörü aç', 'Open folder')}</button><button class="btn" data-k="ice">${L('Dosyadan içe aktar', 'Import a file')}</button>` +
      (l.length ? `<button class="btn ana" data-k="yedek">${L('Geri yükle', 'Restore')}</button>` : '') +
      '</div></div>',
  );
  d.onclick = (e) => {
    const k = (e.target as HTMLElement).dataset?.k;
    if (k === 'klasor') api('/api/klasor', {});
    else if (k === 'ice') $('#aDosya').click();
    else if (k === 'yedek') veriDegistir('/api/backups/restore', { ad: $<HTMLSelectElement>('#kurtarSec')!.value });
  };
}
export async function yukle() {
  const es = await api('/api/esitle', { baslangic: true });
  setEsDurum(es.veri?.durum || ''); // if sync is off or fails, continue with the local data
  const [r] = await Promise.all([api('/api/state'), onbYukle()]);
  if (r.durum !== 'ok')
    veriKurtar(r.durum); // S stays null: do not overwrite data that failed to load
  else {
    setS(normal(fromStored(r.veri)));
    if (adO !== (A('ad') || '')) {
      setAdO(A('ad') || '');
      onbSakla();
    }
    profilCiz();
    if (A('pin')) kilitle();
    if (A('gorunum') === 'hafta') {
      setGorunum('hafta');
      takvim();
    }
    if (!odakGeri) O.kalan = sure('calisma'); // the work length is in the settings; a round restored from the last run keeps its time
    yerlesimUygula();
    ciz();
    notCiz();
    linkCiz();
    uygCiz();
    ayarUygula();
    hatirlat();
    odakCiz();
    odakIstat();
  }
  // let the splash animation finish (at least ~1.7 s), then it fades while the panel entrance plays
  setTimeout(
    () => {
      K.classList.add('hazir');
      $('#acilis')!.classList.add('bitti');
      setTimeout(() => $('#acilis')!.remove(), 600);
      if (S && A('ad') === undefined && !kilitli) adSor();
      else if (S && !kilitli) {
        esitleBildir();
        turGoster();
      }
    },
    Math.max(0, (K.dataset.anim === 'off' ? 300 : 1700) - (performance.now() - acilisT)),
  );
}
export function adKaydet(a: string | null | undefined) {
  a = String(a || '')
    .trim()
    .slice(0, 40);
  S.ayar.ad = a;
  setAdO(a);
  onbSakla();
  kaydet();
  tick();
  profilCiz();
}
// A few tips, once (S.ayar.tur); people updating from an older version see them once too
export function turGoster() {
  if (!S || A('tur') || kilitli || $('#sor').open) return;
  S.ayar.tur = 1;
  kaydet();
  pencere(
    `<div class="ic"><h1>${L('Birkaç ipucu', 'A few tips')}</h1><ul class="tur">${[
      L(
        'Kartları başlıklarından sürükleyip taşı; aralarındaki boşluğu sürükleyerek boyutlarını değiştir.',
        'Drag a card by its title to move it; drag the gap between cards to resize them.',
      ),
      L(
        'Ctrl+F ile uygulamaları, görevleri, notları, etkinlikleri ve komutları ara.',
        'Press Ctrl+F to search apps, tasks, notes, events and commands.',
      ),
      L(
        'Bir kartta boş bir yere sağ tıklayınca o kartın ayarları açılır.',
        'Right-click an empty spot on a card to open its settings.',
      ),
      L(
        'Google Takvim, Gmail ve Spotify için Ayarlar → Hesaplar.',
        'Connect Google Calendar, Gmail and Spotify in Settings → Accounts.',
      ),
    ]
      .map((t) => `<li>${t}</li>`)
      .join('')}</ul><div class="db"><button class="btn ana" data-kapat>${L('Anladım', 'Got it')}</button></div></div>`,
  );
  $('#sor [data-kapat]')!.focus();
}
export async function adSor() {
  const v = await sor(
    L('Hoş geldin', 'Welcome'),
    [{ ad: L('Adın', 'Your name'), ipucu: L('Sana nasıl hitap edelim?', 'What should we call you?') }],
    L('Başla', 'Start'),
    L(
      'RYOCS seni adınla selamlasın. Sonradan Ayarlar → Profil’den değiştirebilirsin.',
      'RYOCS will greet you by name. You can change it later in Settings → Profile.',
    ),
  );
  adKaydet(v?.[0]);
  setTimeout(turGoster, animMs(200));
}
export async function hepsi() {
  const b = $('#yenile');
  b.classList.add('don');
  panoAyar();
  sistem();
  ekranAyar();
  await Promise.all([hava(), takvim(true), spotify(), ileriAl(true), haber(true), kur(), mail()]);
  b.classList.remove('don');
  ozet();
  setSonGuncel(Date.now());
  setUstSon('');
}
// wiring, run once by main.ts at startup
export function initLoad() {
  $('#yenile').onclick = hepsi;
  addEventListener('keydown', (e) => {
    if (e.key === 'F5') {
      e.preventDefault();
      return hepsi();
    }
    if (!e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
    const k = e.key.toLowerCase();
    if (k === 'f') {
      e.preventDefault();
      $('#ara').focus();
      $('#ara').select();
    } else if (k === 'n') {
      e.preventDefault();
      $('#yeni').focus();
    } else if (k === ',') {
      e.preventDefault();
      ayarAc();
    }
  });
  addEventListener('focus', () => {
    takvim();
    spotify();
    if ($('#ayarlar').open) ayarCiz();
  }); // cards refresh after returning from the OAuth consent in the browser
  addEventListener('pagehide', kaydetSimdi);
}
