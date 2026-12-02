import { $, animMs, esc } from './core';
import { kilitli } from './profile';
import { setters } from './test';
import type { DialogEl, Field } from './types';

// Dialogs: animated close; Esc and outside click close them
export const ac = (d: HTMLDialogElement) => {
  if (kilitli) return;
  if (!d.open) {
    d.classList.remove('kapan');
    d.showModal();
  }
};
export function kapat(d: DialogEl, v = '') {
  if (!d.open || d.classList.contains('kapan') || d.id === 'kilit') return;
  // the browser's 'close' event waits for the next frame; the result is reported directly from here
  d.classList.add('kapan');
  setTimeout(() => {
    d.classList.remove('kapan');
    d.close();
    d.bitti?.(v);
  }, animMs(150));
}
export function pencere(html: string, genis?: boolean, d: DialogEl = $('#sor')) {
  d.bitti = null;
  clearInterval(d.yokla);
  d.classList.toggle('genis', !!genis);
  d.innerHTML = html;
  ac(d);
  return d;
}
// Small form dialog; returns an array of values or (if cancelled) null. With no fields it is a confirm dialog.
export function sor(
  baslik: string,
  alanlar: Field[],
  tamam = L('Kaydet', 'Save'),
  metin = '',
  tehlike = false,
  dlg?: DialogEl,
): Promise<string[] | null> {
  const d = pencere(
    `<form class="ic"><h1>${baslik}</h1>${metin ? `<p class="m">${esc(metin)}</p>` : ''}` +
      alanlar
        .map(
          (a, i) =>
            `<label>${a.ad}${
              a.secenek
                ? `<select class="in" name="a${i}">${Object.entries(a.secenek)
                    .map(
                      ([k, v]) =>
                        `<option value="${k}"${k === String(a.v ?? '') ? ' selected' : ''}>${esc(v)}</option>`,
                    )
                    .join('')}</select>`
                : `<input class="in" name="a${i}" type="${a.tip === 'pin' ? 'password' : a.tip || 'text'}" value="${esc(a.v)}" placeholder="${a.ipucu || ''}"${a.zorunlu ? ' required' : ''}${a.tip === 'pin' ? ' inputmode="numeric" maxlength="8" autocomplete="off"' : ' maxlength="300"'}>`
            }</label>`,
        )
        .join('') +
      `${L('<div class="db"><button class="btn" type="button" data-kapat>Vazgeç</button><button class="btn ', '<div class="db"><button class="btn" type="button" data-kapat>Cancel</button><button class="btn ')}${tehlike ? 'tehb' : 'ana'}">${tamam}</button></div></form>`,
    false,
    dlg,
  );
  (d.firstChild as HTMLFormElement).onsubmit = (e) => {
    e.preventDefault();
    kapat(d, 'ok');
  };
  const ilk = d.querySelector<HTMLInputElement>('input,select');
  if (ilk) {
    ilk.focus();
    ilk.select?.();
  } else d.querySelector<HTMLElement>('.db button:last-child')!.focus();
  return new Promise(
    (c) =>
      (d.bitti = (v) =>
        c(v === 'ok' ? alanlar.map((_, i) => d.querySelector<HTMLInputElement>(`[name=a${i}]`)!.value.trim()) : null)),
  );
}
// wiring, run once by main.ts at startup
export function initDialog() {
  for (const d of document.querySelectorAll<DialogEl>('dialog')) {
    d.addEventListener('cancel', (e) => {
      e.preventDefault();
      kapat(d);
    });
    d.addEventListener('mousedown', (e) => {
      if (e.target === d) kapat(d);
    }); // mousedown: a drag that leaves the dialog while selecting text must not close it
    d.addEventListener('click', (e) => {
      if ((e.target as Element).closest('[data-kapat]')) kapat(d);
    });
  }
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  // @ts-expect-error -- test-only rebinding of a function declaration
  sor: (v: typeof sor) => (sor = v),
});
