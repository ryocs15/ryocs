import type { Settings } from './types';
import { $, IKON, SVG, esc, onbSakla, setHavaO, tost } from './core';
import { pencere } from './dialog';
import { saatYuz, tick } from './clock';
import { KART_AD, KART_AYAR, type CardSetting } from './cardoptions';
import { setUstSon, ustCiz } from './topbar';
import { ekSig } from './extras';
import { setGorunum, setSecili, takvim, takvimYenile } from './calendar';
import { hava, havaCiz, havaV, setHavaSerit } from './weather';
import { listedenSec, sehirKaydet, sehirler, sehirlerKaydet, setHavaC, yerEtiket } from './places';
import { A, S, kaydet } from './state';
import { ciz } from './tasks';
import { uygSuz } from './apps';
import { ayarUygula } from './theme';
import { O, odakCiz, odakIstat, setO, sure, uzunDk } from './focus';
import { spotify } from './spotify';
import { haber, haberCiz } from './news';
import { kur, kurCiz, kurKodlar, kurV } from './currency';
import { sistem } from './system';
import { ekranAyar } from './screentime';
import { panoAyar } from './clipboard';
import { mail } from './mail';
import { boyutla } from './layout';
import { kaydirarak } from './drag';
export const kartGizli = (el: HTMLElement, id: string) => (el.dataset.gizle || '').split(' ').includes(id);
export function kartAyarUygula() {
  for (const el of document.querySelectorAll<HTMLElement>('main [data-kart]')) {
    el.dataset.gizle = (A('kartGizle')?.[el.dataset.kart!] || []).join(' ');
    if (el.dataset.kart === 'notlar') el.dataset.yazi = A('notYazi') || '';
    el.hidden = (A('kartKapali') || []).includes(el.dataset.kart!);
  }
} // a closed card keeps its place in the layout and returns there when opened
export const kartAcik = (k: string) => !(A('kartKapali') || []).includes(k);
export function kartAc(k: string, on: boolean) {
  const l = new Set(A('kartKapali') || []);
  on ? l.delete(k) : l.add(k);
  S.ayar.kartKapali = [...l];
  kaydet();
  kaydirarak(() => {
    kartAyarUygula();
    boyutla();
  });
  if (on && k === 'haber') haber(true);
  if (on && k === 'spotify') spotify();
  if (on && k === 'kur') kur(true);
  if (on && k === 'sistem') sistem();
  if (on && k === 'mail') mail(true);
  if (k === 'pano') panoAyar();
  if (k === 'ekran') ekranAyar();
  if ($('#ayarlar').open) kartListeCiz();
  if (!on) tost(KART_AD[k] + L(' kartı kapatıldı', ' card closed'), L('Geri al', 'Undo'), () => kartAc(k, true));
}
// Settings → Cards: an on/off switch and own settings for each card
export function kartListeCiz() {
  $('#aKartlar').innerHTML = Object.entries(KART_AD)
    .map(
      ([k, ad]) =>
        `<div class="ar"><span>${ad}</span><div class="grp"><button class="btn" data-ka="${k}${L('">Ayarlar</button><button class="sw" role="switch" data-kg="', '">Settings</button><button class="sw" role="switch" data-kg="')}${k}" aria-checked="${kartAcik(k)}" aria-label="${ad}${L(' kartını göster"></button></div></div>', ' card"></button></div></div>')}`,
    )
    .join('');
}
// the card updates itself when a value changes
// why any: each setting passes its own kind of value
export const KART_SONRA: Record<string, (v: any) => void> = {
  saatBicim: () => {
    setUstSon('');
    tick();
    ciz();
    setHavaSerit('');
    havaCiz();
    $('#grid').dataset.ay = '';
    takvim();
  },
  haftaBasi: () => {
    setSecili(null);
    $('#grid').dataset.ay = '';
    takvim();
  },
  birim: () => {
    setHavaC({});
    setHavaO(null);
    onbSakla();
    hava();
  },
  tatil: () => takvimYenile(),
  saatModel: () => {
    saatYuz();
    tick();
  },
  saniye: () => saatYuz(),
  saat2: () => {
    setUstSon('');
    ustCiz();
  },
  gorunum: (v) => {
    setGorunum(v);
    setSecili(null);
    takvim();
  },
  uygBoyut: () => ayarUygula(),
  bitenGizle: () => ciz(),
  notYazi: () => kartAyarUygula(),
  havaGun: () => havaCiz(),
  hedef: () => odakIstat(),
  haberKat: () => {
    $('#haberler').scrollTop = 0;
    haber();
  },
  haberKelime: () => haberCiz(),
  mailSayi: () => mail(true),
  kurTaban: () => kur(true),
  kurListe: () => {
    kurCiz();
    if (kurKodlar().some((c) => kurV && !kurV.k[c])) kur(true);
  },
  kurTur: () => kurCiz(),
  altinBirim: () => kurCiz(),
  gumus: (v) => (v ? kur(true) : kurCiz()),
  kurDegisim: () => kurCiz(),
  calisma: () => {
    if (!O.bitis) setO({ mod: 'calisma', kalan: sure('calisma'), bitis: 0 });
    odakCiz();
  },
  mola: () => {
    if (!O.bitis) setO({ mod: 'calisma', kalan: sure('calisma'), bitis: 0 });
    odakCiz();
  },
  // a long break waiting to start takes the new length; 0 turns it into a normal break
  uzunMola: () => {
    if (!O.bitis && O.uzun)
      setO(uzunDk() > 0 ? { ...O, kalan: uzunDk() * 60 } : { mod: 'mola', kalan: sure('mola'), bitis: 0 });
    odakCiz();
  },
};
export function kartAyar(k: string) {
  const a = KART_AYAR[k],
    gz = A('kartGizle')?.[k] || [],
    deger = (key: string, vars: unknown): unknown =>
      key === 'sehir'
        ? havaV
          ? yerEtiket({ ad: havaV.sehir, bolge: havaV.bolge })
          : ''
        : key === 'sehirler'
          ? sehirler().map(yerEtiket).join(', ')
          : (A(key as keyof Settings) ?? vars);
  const sat = ([key, ad, tur, sec, vars]: CardSetting) => {
    const v = deger(key, vars),
      s = v === true ? 'gun' : v === false ? '' : String(v);
    /* single logical seg: havaGun */ return (
      `<div class="ar"><span>${ad}</span>` +
      (tur === 'sw'
        ? `<button class="sw" role="switch" data-a="${key}" aria-checked="${!!v}" aria-label="${ad}"></button>`
        : tur === 'sec'
          ? `<select class="in" data-a="${key}" aria-label="${ad}">${Object.entries(sec)
              .map(([o, t]) => `<option value="${o}"${s === o ? ' selected' : ''}>${t}</option>`)
              .join('')}</select>`
          : tur === 'seg'
            ? `<div class="seg" role="group" aria-label="${ad}">${Object.entries(sec)
                .map(([o, t]) => `<button data-a="${key}" data-v="${o}" aria-pressed="${s === o}">${t}</button>`)
                .join('')}</div>`
            : tur === 'sayi'
              ? `<input class="in" type="number" data-a="${key}" min="${sec[0]}" max="${sec[1]}" value="${v}" aria-label="${ad}">`
              : key === 'sehir' || key === 'sehirler'
                ? `<div class="arL"><input class="in" data-a="${key}" maxlength="200" value="${esc(v)}" aria-label="${ad}"><button class="btn" type="button" data-liste="${key}">${L('Listeden seç', 'Pick from list')}</button></div>`
                : `<input class="in" data-a="${key}" maxlength="200" value="${esc(v)}" aria-label="${ad}">`) +
      '</div>'
    );
  };
  const d = pencere(
    `<div class="ic"><div class="dh"><h1>${KART_AD[k]}${L(' ayarları</h1><button class="rb" data-kapat aria-label="Kapat" title="Kapat (Esc)">', ' settings</h1><button class="rb" data-kapat aria-label="Close" title="Close (Esc)">')}${SVG(IKON.kapat)}</button></div>` +
      `${L('<div class="ar"><span>Kartı göster<small>kapatılan kart Ayarlar → Kartlar ve yerleşim\'den yeniden açılır</small></span><button class="sw" role="switch" data-kg="', '<div class="ar"><span>Show card<small>a closed card can be reopened from Settings → Cards and layout</small></span><button class="sw" role="switch" data-kg="')}${k}" aria-checked="${kartAcik(k)}" aria-label="${KART_AD[k]}${L(' kartını göster"></button></div>', ' card"></button></div>')}` +
      a.ayar.map(sat).join('') +
      (a.gizle.length ? L('<h3>Kartta göster</h3>', '<h3>Show on card</h3>') : '') +
      a.gizle
        .map(
          ([id, ad]) =>
            `<div class="ar"><span>${ad}</span><button class="sw" role="switch" data-g="${id}" aria-checked="${!gz.includes(id)}" aria-label="${ad}"></button></div>`,
        )
        .join('') +
      L(
        '<p class="m kaIpucu">Bu pencereyi kartta boş bir yere sağ tıklayarak da açabilirsin.</p></div>',
        '<p class="m kaIpucu">You can also open this window by right-clicking an empty spot on the card.</p></div>',
      ),
  );
  const kart = $(`main [data-kart="${k}"]`),
    yaz = (key: string, v: unknown) => {
      (S.ayar as Record<string, unknown>)[key] = v;
      kaydet();
      KART_SONRA[key]?.(v);
      ekSig(kart!);
    };
  d.onclick = (e) => {
    const ls = (e.target as Element).closest<HTMLElement>('[data-liste]');
    if (ls) {
      const key = ls.dataset.liste,
        x = d.querySelector<HTMLInputElement>(`input[data-a="${key}"]`)!;
      return listedenSec(key === 'sehirler').then(() => {
        x.value = deger(key!, '') as string;
      });
    }
    const kg = (e.target as Element).closest<HTMLElement>('[data-kg]');
    if (kg) {
      const on = kg.getAttribute('aria-checked') !== 'true';
      kg.setAttribute('aria-checked', on);
      return kartAc(k, on);
    }
    const b = (e.target as Element).closest<HTMLElement>('[data-g],[data-a]');
    if (!b || b.tagName === 'INPUT' || b.tagName === 'SELECT') return;
    if (b.dataset.g) {
      const on = b.getAttribute('aria-checked') !== 'true',
        l = new Set(A('kartGizle')?.[k] || []);
      b.setAttribute('aria-checked', on);
      on ? l.delete(b.dataset.g) : l.add(b.dataset.g);
      (S.ayar.kartGizle ??= {})[k] = [...l];
      kaydet();
      kartAyarUygula();
      if (k === 'uygulamalar' && !on) {
        $('#uygAra').value = '';
        uygSuz();
      }
      if (k === 'haber') haber();
      ekSig(kart!);
      return;
    }
    if (b.classList.contains('sw')) {
      const on = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', on);
      return yaz(b.dataset.a!, on);
    }
    for (const x of b.parentElement!.children) x.setAttribute('aria-pressed', x === b); // seg
    yaz(b.dataset.a!, b.dataset.a === 'havaGun' ? b.dataset.v === 'gun' : b.dataset.v);
  };
  d.onchange = (e) => {
    const x = e.target as HTMLInputElement,
      key = x.dataset.a;
    if (!key) return;
    if (key === 'sehir' || key === 'sehirler')
      return (key === 'sehir' ? sehirKaydet(x.value.trim()) : sehirlerKaydet(x.value)).then(() => {
        x.value = deger(key, '') as string;
      });
    if (x.type === 'number') {
      const [lo, hi] = x.min ? [+x.min, +x.max] : [1, 180],
        v = Math.round(+x.value),
        n = Math.min(hi, Math.max(lo, x.value.trim() !== '' && Number.isFinite(v) ? v : +x.defaultValue));
      /* 0 is a value (long break off) */ x.value = n as unknown as string;
      return yaz(key, n);
    }
    yaz(key, x.value);
  };
}
// wiring, run once by main.ts at startup
export function initCards() {
  document.head.insertAdjacentHTML(
    'beforeend',
    '<style>' +
      Object.entries(KART_AYAR)
        .flatMap(([k, a]) =>
          a.gizle
            .filter((g) => g[2])
            .map(([id, , sel]) => `[data-kart=${k}][data-gizle~=${id}] ${sel}{display:none!important}`),
        )
        .join('') +
      '</style>',
  );
  $('#aKartlar').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-ka],[data-kg]');
    if (!b) return;
    if (b.dataset.ka) return kartAyar(b.dataset.ka!);
    kartAc(b.dataset.kg!, b.getAttribute('aria-checked') !== 'true');
  };
}
