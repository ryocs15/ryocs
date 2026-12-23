import { $, api, esc, showHeldToast, toast } from './core';
import { askForm } from './dialog';
import { weatherData } from './weather';
import { checkPlace } from './places';
import { showPlanTip } from './plan';
import { setting, S, save } from './state';
import { openSettings } from './settings';
import { notifySync } from './sync';
import { askName, showTour } from './load';
import { setters } from './test';
import type { DialogEl } from './types';
// Profile: avatar (photo or initial) and PIN lock.
// The PIN is stored only as a salted SHA-256 hash; this is a privacy screen, not a key: "pinReset": true in config.json removes it (loadData).
export function avatarHtml() {
  const f = setting('photo'),
    a = (setting('name') || '').trim();
  return f
    ? `<img src="${esc(f)}" alt="">`
    : a
      ? esc(a[0].toLocaleUpperCase(LOC))
      : '<svg viewBox="0 0 24 24"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-3.3 0-8 1.7-8 5v1h16v-1c0-3.3-4.7-5-8-5z"/></svg>';
}
export function drawProfile() {
  const h = avatarHtml();
  $('#avatar').innerHTML = $('#setAvatar').innerHTML = $('#lock .avatar')!.innerHTML = h;
  $('#avatar').title = setting('name') || L('Profile');
  const p = !!setting('pin');
  $('#setPinStatus').textContent = p ? L('on: the PIN is asked at startup and when restoring from the tray') : L('off');
  $('#setPin').textContent = p ? L('Change') : L('Set PIN');
  $('#setPinRemove').hidden = !p;
  $('#setPhotoRemove').hidden = !setting('photo');
}
export async function pinHash(pin: string, salt: string) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pin));
  return [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
export const pinMatches = async (pin: string) =>
  !!setting('pin') && (await pinHash(pin, setting('pin')!.salt)) === setting('pin')!.hash;
export async function askPin(title: string) {
  const v = await askForm(title, [{ label: L('Current PIN'), type: 'pin', required: true }], L('Continue'));
  if (!v) return false;
  if (await pinMatches(v[0])) return true;
  toast(L('Wrong PIN'));
  return false;
}
export let locked = false; // the PIN lock screen is showing
export let wrongPins = 0;
export function lockScreen() {
  if (locked) return;
  for (const d of document.querySelectorAll<DialogEl>('dialog[open]'))
    if (d.id !== 'lock') {
      d.classList.remove('closing');
      d.close();
      d.onDone?.('');
    }
  locked = true;
  $('#lockTitle').textContent = greetName(greeting(new Date(), weatherData?.daily), setting('name'));
  $('#lockError').textContent = '';
  $('#lockPin').value = '';
  $('#lock').showModal();
  $('#lockPin').focus();
}
// wiring, run once by main.ts at startup
export function initProfile() {
  $('#avatar').onclick = () => {
    try {
      localStorage[STORAGE.settingsTab] = 'profil';
    } catch {}
    openSettings();
  };
  $('#setPhotoPick').onclick = () => $('#setPhoto').click();
  $('#setPhoto').onchange = async (e) => {
    const f = (e.target as HTMLInputElement).files![0];
    (e.target as HTMLInputElement).value = '';
    if (!f) return;
    try {
      const b = await createImageBitmap(f),
        k = Math.min(b.width, b.height),
        c = document.createElement('canvas');
      c.width = c.height = 128; // crop square, scale to 128 px: keep data.json small
      c.getContext('2d')!.drawImage(b, (b.width - k) / 2, (b.height - k) / 2, k, k, 0, 0, 128, 128);
      S.settings.photo = c.toDataURL('image/jpeg', 0.85);
      save();
      drawProfile();
    } catch {
      toast(L('Could not open this image'));
    }
  };
  $('#setPhotoRemove').onclick = () => {
    delete S.settings.photo;
    save();
    drawProfile();
  };
  $('#setPin').onclick = async () => {
    if (setting('pin') && !(await askPin(L('Change PIN')))) return;
    const v = await askForm(
      L('Set PIN'),
      [
        { label: L('New PIN (4–8 digits)'), type: 'pin', required: true },
        { label: L('Repeat new PIN'), type: 'pin', required: true },
      ],
      L('Save'),
      L(
        'If you forget it: exit RYOCS, add "pinReset": true, after the first { in %APPDATA%\\RYOCS\\config.json and start RYOCS again.',
      ),
    );
    if (!v) return;
    if (!/^\d{4,8}$/.test(v[0])) return toast(L('The PIN must be 4–8 digits'));
    if (v[0] !== v[1]) return toast(L('The PINs do not match'));
    const salt = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join('');
    S.settings.pin = { salt, hash: await pinHash(v[0], salt) };
    save();
    api('/api/config', { pin_reset: false }); // an unused reset line would remove this new PIN at the next start
    drawProfile();
    toast(L('PIN lock is on'));
  };
  $('#setPinRemove').onclick = async () => {
    if (!(await askPin(L('Remove PIN lock')))) return;
    delete S.settings.pin;
    save();
    drawProfile();
    toast(L('PIN lock removed'));
  };
  addEventListener('input', (e) => {
    const i = e.target as HTMLInputElement;
    if (i.inputMode === 'numeric' && /\D/.test(i.value)) i.value = i.value.replace(/\D/g, '');
  });
  $('#lock').addEventListener('keydown', (e) => e.stopPropagation()); // global shortcuts (Ctrl+N etc.) must not work while locked
  $('#lock form')!.onsubmit = async (e) => {
    e.preventDefault();
    const i = $('#lockPin');
    if (i.disabled) return;
    if (await pinMatches(i.value)) {
      wrongPins = 0;
      locked = false;
      $('#lock').close();
      showHeldToast();
      checkPlace();
      if (setting('name') === undefined) askName();
      else {
        notifySync();
        showPlanTip(); // before the tips: a first start shows only those
        showTour();
      }
      return;
    }
    wrongPins++;
    i.value = '';
    $('#lockError').textContent = L('Wrong PIN');
    if (wrongPins >= 5) {
      i.disabled = true;
      $('#lockError').textContent = L('Too many attempts, wait 30 s');
      setTimeout(() => {
        i.disabled = false;
        i.focus();
        $('#lockError').textContent = '';
      }, 30e3);
    }
  };
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  locked: (v: boolean) => (locked = v),
});
