import { $, animMs, esc } from './core';
import { locked } from './profile';
import { setters } from './test';
import type { DialogEl, Field } from './types';

// Dialogs: animated close; Esc and outside click close them
export const openDialog = (d: HTMLDialogElement) => {
  if (locked) return;
  if (!d.open) {
    d.classList.remove('closing');
    d.showModal();
  }
};
export function closeDialog(d: DialogEl, v = '') {
  if (!d.open || d.classList.contains('closing') || d.id === 'lock') return;
  // the browser's 'close' event waits for the next frame; the result is reported directly from here
  d.classList.add('closing');
  setTimeout(() => {
    d.classList.remove('closing');
    d.close();
    d.onDone?.(v);
  }, animMs(150));
}
export function openWindow(html: string, wide?: boolean, d: DialogEl = $('#ask')) {
  d.onDone = null;
  clearInterval(d.pollTimer);
  d.classList.toggle('wide', !!wide);
  d.innerHTML = html;
  openDialog(d);
  return d;
}
// Small form dialog; returns an array of values or (if cancelled) null. With no fields it is a confirm dialog.
export function askForm(
  title: string,
  fields: Field[],
  okText = L('Save'),
  text = '',
  danger = false,
  dlg?: DialogEl,
): Promise<string[] | null> {
  const d = openWindow(
    `<form class="inner"><h1>${title}</h1>${text ? `<p class="m">${esc(text)}</p>` : ''}` +
      fields
        .map(
          (a, i) =>
            `<label>${a.label}${
              a.options
                ? `<select class="in" name="a${i}">${Object.entries(a.options)
                    .map(
                      ([k, v]) =>
                        `<option value="${k}"${k === String(a.v ?? '') ? ' selected' : ''}>${esc(v)}</option>`,
                    )
                    .join('')}</select>`
                : `<input class="in" name="a${i}" type="${a.type === 'pin' ? 'password' : a.type || 'text'}" value="${esc(a.v)}" placeholder="${a.hint || ''}"${a.required ? ' required' : ''}${a.type === 'pin' ? ' inputmode="numeric" maxlength="8" autocomplete="off"' : ' maxlength="300"'}>`
            }</label>`,
        )
        .join('') +
      `${L('<div class="db"><button class="btn" type="button" data-kapat>Cancel</button><button class="btn ')}${danger ? 'dangerBtn' : 'primary'}">${okText}</button></div></form>`,
    false,
    dlg,
  );
  (d.firstChild as HTMLFormElement).onsubmit = (e) => {
    e.preventDefault();
    closeDialog(d, 'ok');
  };
  const first = d.querySelector<HTMLInputElement>('input,select');
  if (first) {
    first.focus();
    first.select?.();
  } else d.querySelector<HTMLElement>('.db button:last-child')!.focus();
  return new Promise(
    (c) =>
      (d.onDone = (v) =>
        c(v === 'ok' ? fields.map((_, i) => d.querySelector<HTMLInputElement>(`[name=a${i}]`)!.value.trim()) : null)),
  );
}
// wiring, run once by main.ts at startup
export function initDialog() {
  for (const d of document.querySelectorAll<DialogEl>('dialog')) {
    d.addEventListener('cancel', (e) => {
      e.preventDefault();
      closeDialog(d);
    });
    d.addEventListener('mousedown', (e) => {
      if (e.target === d) closeDialog(d);
    }); // mousedown: a drag that leaves the dialog while selecting text must not close it
    d.addEventListener('click', (e) => {
      if ((e.target as Element).closest('[data-kapat]')) closeDialog(d);
    });
  }
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  // @ts-expect-error -- test-only rebinding of a function declaration
  askForm: (v: typeof askForm) => (askForm = v),
});
