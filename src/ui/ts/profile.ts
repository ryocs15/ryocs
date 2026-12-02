import { $, esc, tost } from './core';
import { sor } from './dialog';
import { havaV } from './weather';
import { konumDenetle } from './places';
import { A, S, kaydet } from './state';
import { ayarAc } from './settings';
import { esitleBildir } from './sync';
import { adSor, turGoster } from './load';
import { setters } from './test';
import type { DialogEl } from './types';
// Profile: avatar (photo or initial) and PIN lock.
// The PIN is stored only as a salted SHA-256 hash; this is a privacy lock, data.json is not encrypted.
export function avatarHtml() {
  const f = A('foto'),
    a = (A('ad') || '').trim();
  return f
    ? `<img src="${esc(f)}" alt="">`
    : a
      ? esc(a[0].toLocaleUpperCase(LOC))
      : '<svg viewBox="0 0 24 24"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-3.3 0-8 1.7-8 5v1h16v-1c0-3.3-4.7-5-8-5z"/></svg>';
}
export function profilCiz() {
  const h = avatarHtml();
  $('#avatar').innerHTML = $('#aAvatar').innerHTML = $('#kilit .avatar')!.innerHTML = h;
  $('#avatar').title = A('ad') || L('Profil', 'Profile');
  const p = !!A('pin');
  $('#aPinD').textContent = p
    ? L(
        'açık: açılışta ve tepsiden dönüşte PIN sorulur',
        'on: the PIN is asked at startup and when restoring from the tray',
      )
    : L('kapalı', 'off');
  $('#aPin').textContent = p ? L('Değiştir', 'Change') : L('PIN belirle', 'Set PIN');
  $('#aPinSil').hidden = !p;
  $('#aFotoSil').hidden = !A('foto');
}
export async function pinOz(pin: string, tuz: string) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(tuz + ':' + pin));
  return [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
export const pinDogru = async (pin: string) => !!A('pin') && (await pinOz(pin, A('pin')!.tuz)) === A('pin')!.oz;
export async function pinSor(baslik: string) {
  const v = await sor(
    baslik,
    [{ ad: L('Mevcut PIN', 'Current PIN'), tip: 'pin', zorunlu: true }],
    L('Devam', 'Continue'),
  );
  if (!v) return false;
  if (await pinDogru(v[0])) return true;
  tost(L('PIN yanlış', 'Wrong PIN'));
  return false;
}
export let kilitli = false; // the PIN lock screen is showing
export let kilitYanlis = 0;
export function kilitle() {
  if (kilitli) return;
  for (const d of document.querySelectorAll<DialogEl>('dialog[open]'))
    if (d.id !== 'kilit') {
      d.classList.remove('kapan');
      d.close();
      d.bitti?.('');
    }
  kilitli = true;
  $('#kilitB').textContent = selamAd(selamYazi(new Date(), havaV?.daily), A('ad'));
  $('#kilitHata').textContent = '';
  $('#kilitPin').value = '';
  $('#kilit').showModal();
  $('#kilitPin').focus();
}
// wiring, run once by main.ts at startup
export function initProfile() {
  $('#avatar').onclick = () => {
    try {
      localStorage.ayKat = 'profil';
    } catch {}
    ayarAc();
  };
  $('#aFotoSec').onclick = () => $('#aFoto').click();
  $('#aFoto').onchange = async (e) => {
    const f = (e.target as HTMLInputElement).files![0];
    (e.target as HTMLInputElement).value = '';
    if (!f) return;
    try {
      const b = await createImageBitmap(f),
        k = Math.min(b.width, b.height),
        c = document.createElement('canvas');
      c.width = c.height = 128; // crop square, scale to 128 px: keep data.json small
      c.getContext('2d')!.drawImage(b, (b.width - k) / 2, (b.height - k) / 2, k, k, 0, 0, 128, 128);
      S.ayar.foto = c.toDataURL('image/jpeg', 0.85);
      kaydet();
      profilCiz();
    } catch {
      tost(L('Bu resim açılamadı', 'Could not open this image'));
    }
  };
  $('#aFotoSil').onclick = () => {
    delete S.ayar.foto;
    kaydet();
    profilCiz();
  };
  $('#aPin').onclick = async () => {
    if (A('pin') && !(await pinSor(L('PIN’i değiştir', 'Change PIN')))) return;
    const v = await sor(
      L('PIN belirle', 'Set PIN'),
      [
        { ad: L('Yeni PIN (4–8 rakam)', 'New PIN (4–8 digits)'), tip: 'pin', zorunlu: true },
        { ad: L('Yeni PIN tekrar', 'Repeat new PIN'), tip: 'pin', zorunlu: true },
      ],
      L('Kaydet', 'Save'),
      L(
        'Unutursan: %APPDATA%\\RYOCS\\data.json içindeki "pin" alanını silerek kaldırabilirsin.',
        'If you forget it: delete the "pin" field in %APPDATA%\\RYOCS\\data.json.',
      ),
    );
    if (!v) return;
    if (!/^\d{4,8}$/.test(v[0])) return tost(L('PIN 4–8 rakam olmalı', 'The PIN must be 4–8 digits'));
    if (v[0] !== v[1]) return tost(L('PIN’ler eşleşmedi', 'The PINs do not match'));
    const tuz = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join('');
    S.ayar.pin = { tuz, oz: await pinOz(v[0], tuz) };
    kaydet();
    profilCiz();
    tost(L('PIN kilidi açık', 'PIN lock is on'));
  };
  $('#aPinSil').onclick = async () => {
    if (!(await pinSor(L('PIN kilidini kaldır', 'Remove PIN lock')))) return;
    delete S.ayar.pin;
    kaydet();
    profilCiz();
    tost(L('PIN kilidi kaldırıldı', 'PIN lock removed'));
  };
  addEventListener('input', (e) => {
    const i = e.target as HTMLInputElement;
    if (i.inputMode === 'numeric' && /\D/.test(i.value)) i.value = i.value.replace(/\D/g, '');
  });
  $('#kilit').addEventListener('keydown', (e) => e.stopPropagation()); // global shortcuts (Ctrl+N etc.) must not work while locked
  $('#kilit form')!.onsubmit = async (e) => {
    e.preventDefault();
    const i = $('#kilitPin');
    if (i.disabled) return;
    if (await pinDogru(i.value)) {
      kilitYanlis = 0;
      kilitli = false;
      $('#kilit').close();
      konumDenetle();
      if (A('ad') === undefined) adSor();
      else {
        esitleBildir();
        turGoster();
      }
      return;
    }
    kilitYanlis++;
    i.value = '';
    $('#kilitHata').textContent = L('PIN yanlış', 'Wrong PIN');
    if (kilitYanlis >= 5) {
      i.disabled = true;
      $('#kilitHata').textContent = L('Çok fazla deneme, 30 sn bekle', 'Too many attempts, wait 30 s');
      setTimeout(() => {
        i.disabled = false;
        i.focus();
        $('#kilitHata').textContent = '';
      }, 30e3);
    }
  };
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  kilitli: (v: boolean) => (kilitli = v),
});
