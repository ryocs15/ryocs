import { $, K, esc, saat, tost } from './core';
import { ileri } from './topbar';
import {
  aralikYazi,
  ayGit,
  etkAd,
  etkinlikAc,
  evler,
  gBagli,
  gunleri,
  izgara,
  secili,
  setSecili,
  zaman,
} from './calendar';
import { A, S, ara, kaydet } from './state';
import { ciz, gorevGoster, sekme } from './tasks';
import { notCiz, notSec } from './notes';
import { haftaOzet } from './summary';
import { kareOlc, yerOlc } from './diagnostics';
import { harfRenk, uygAc, uygEkle } from './apps';
import { linkAc } from './links';
import { temaGecis } from './theme';
import { ayarAc } from './settings';
import { O } from './focus';
import { formCiz, onemliEkle } from './eventdialog';
import { yaziKaydir } from './marquee';
import { hepsi } from './load';

// Search: searches everywhere as you type (apps, tasks, habits, notes, events, links, commands).
// ↑/↓ select, Enter open, Esc close. The task and habit lists are still filtered as before.
// Turkish- and accent-insensitive: "odev" finds "Ödev", "saglik" finds "Sağlık" (the mapping keeps the length, so the match position is used on the text as is)
export const katla = (x: unknown) =>
  String(x ?? '')
    .toLocaleLowerCase(LOC)
    .replace(
      /[çğıöşüâîûąćęłńóśźżáéíñú]/g,
      (c: string) =>
        (
          ({
            ç: 'c',
            ğ: 'g',
            ı: 'i',
            ö: 'o',
            ş: 's',
            ü: 'u',
            â: 'a',
            î: 'i',
            û: 'u',
            ą: 'a',
            ć: 'c',
            ę: 'e',
            ł: 'l',
            ń: 'n',
            ó: 'o',
            ś: 's',
            ź: 'z',
            ż: 'z',
            á: 'a',
            é: 'e',
            í: 'i',
            ñ: 'n',
            ú: 'u',
          }) as Record<string, string>
        )[c],
    );
export let araL: AraHit[] = [],
  araSec = 0;
export const SIM: Record<string, string> = {
  komut: 'M13 3 4 14h7l-1 7 9-11h-7z',
  gorev: 'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z',
  not: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm-1 7V3.5L18.5 9z',
  etkinlik: 'M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V9h14z',
  baglanti:
    'M3.9 12a3.1 3.1 0 0 1 3.1-3.1h4V7H7a5 5 0 0 0 0 10h4v-1.9H7A3.1 3.1 0 0 1 3.9 12zM8 13h8v-2H8zm9-6h-4v1.9h4a3.1 3.1 0 0 1 0 6.2h-4V17h4a5 5 0 0 0 0-10z',
  aliskanlik: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-2 15-5-5 1.4-1.4L10 14.2l7.6-7.6L19 8z',
};
export const simgeSvg = (t: string) => `<i class="si"><svg viewBox="0 0 24 24"><path d="${SIM[t]}"/></svg></i>`;
// highlights the matching part; if it is inside the text, gives a short excerpt around it
export function eslesmeIsaretle(m: string, q: string, kes?: number) {
  // search: the matching part is <mark> (not to be confused with the task's isaretle(i))
  m = String(m ?? '');
  const i = katla(m).indexOf(q);
  if (i < 0) return esc(kes ? m.slice(0, kes) : m);
  let a = 0,
    b = m.length;
  if (kes && m.length > kes) {
    a = Math.max(0, i - Math.floor(kes / 3));
    b = Math.min(m.length, a + kes);
  }
  return (
    (a ? '…' : '') +
    esc(m.slice(a, i)) +
    '<mark>' +
    esc(m.slice(i, i + q.length)) +
    '</mark>' +
    esc(m.slice(i + q.length, b)) +
    (b < m.length ? '…' : '')
  );
}
export function komutlar(): [string, string, () => unknown][] {
  const koyu = K.dataset.theme === 'dark';
  return [
    [
      L('Yeni görev', 'New task'),
      L('görev ekle yapılacak', 'add task todo'),
      () => {
        if (sekme !== 'gorev') $('#sekme [data-v=gorev]')!.click();
        $('#yeni').focus();
      },
    ],
    [L('Yeni not', 'New note'), L('not ekle', 'add note'), () => $('#nsek [data-n="+"]')!.click()],
    [
      L('Etkinlik ekle', 'Add event'),
      L('takvim etkinlik', 'calendar event'),
      () =>
        gBagli
          ? ayGit(0).then(() => {
              setSecili(new Date());
              secili!.setHours(0, 0, 0, 0);
              izgara();
              formCiz();
              $('#etkAd')?.focus();
            })
          : tost(L('Önce Google Takvim’i bağlayın', 'Connect Google Calendar first')),
    ],
    [
      L('Önemli tarih ekle', 'Add important date'),
      L('doğum günü yıldönümü', 'birthday anniversary'),
      () => (gBagli ? onemliEkle() : tost(L('Önce Google Takvim’i bağlayın', 'Connect Google Calendar first'))),
    ],
    [L('Uygulama ekle', 'Add app'), L('oyun kısayol', 'game shortcut'), () => uygEkle()],
    [L('Bugüne git', 'Go to today'), L('takvim bugün', 'calendar today'), () => ayGit(0)],
    [
      koyu ? L('Açık temaya geç', 'Switch to light theme') : L('Koyu temaya geç', 'Switch to dark theme'),
      L('tema gece gündüz', 'theme night day'),
      () => {
        S.tema = koyu ? '' : 'dark';
        const k = $('#ara').getBoundingClientRect();
        temaGecis(k.left + k.width / 2, k.top + k.height / 2);
        kaydet();
      },
    ],
    [
      A('cam') ? L('Cam görünümü kapat', 'Turn off glass look') : L('Cam görünümü aç', 'Turn on glass look'),
      L('cam tema skin', 'glass theme skin'),
      () => {
        S.ayar.cam = !A('cam');
        temaGecis();
        kaydet();
      },
    ],
    [
      O.bitis ? L('Odağı duraklat', 'Pause focus') : L('Odak başlat', 'Start focus'),
      L('pomodoro odak zamanlayıcı', 'pomodoro focus timer'),
      () => $('#obas').click(),
    ],
    [
      L('Haftalık özet', 'Weekly summary'),
      L('özet hafta rapor istatistik', 'summary week report stats'),
      () => haftaOzet(),
    ],
    ...((A('gelistirici')
      ? [
          [
            L('Kare hızını ölç', 'Measure the frame rate'),
            L('fps animasyon takılma geliştirici', 'fps animation stutter developer'),
            () => kareOlc(),
          ],
          [
            L('Yerleşimi denetle', 'Check the layout'),
            L('kart çakışma üst üste geliştirici', 'card overlap developer'),
            () => yerOlc(),
          ],
        ]
      : []) as [string, string, () => unknown][]),
    [L('Ayarlar', 'Settings'), L('ayar seçenek', 'settings options'), () => ayarAc()],
    [L('Yenile', 'Refresh'), L('güncelle', 'update reload'), () => hepsi()],
  ];
}
export interface AraHit {
  p: number;
  si: string;
  ad: string;
  alt: string;
  fn: (q: string) => unknown;
}
export function araHesapla(qHam: string) {
  const q = katla(qHam.trim());
  if (!q) return [];
  const gruplar: [string, AraHit[]][] = [],
    puan = (t: unknown) => {
      const x = katla(t),
        i = x.indexOf(q);
      return i < 0 ? -1 : i === 0 ? 3 : /[\s\-·(]/.test(x[i - 1]) ? 2 : 1;
    };
  const grup = (ad: string, l: AraHit[], en = 5) => {
    l = l
      .filter((o) => o.p >= 0)
      .sort((a, b) => b.p - a.p)
      .slice(0, en);
    if (l.length) gruplar.push([ad, l]);
  };
  grup(
    L('Uygulamalar', 'Apps'),
    S.uygulamalar.map((u, i) => ({
      p: puan(u.ad),
      si: u.simge
        ? `<img class="si" src="${esc(u.simge)}" alt="">`
        : `<i class="si" style="background:${harfRenk(u.ad)};color:#fff">${esc((u.ad[0] || '?').toLocaleUpperCase(LOC))}</i>`,
      ad: eslesmeIsaretle(u.ad, q),
      alt: L('Aç', 'Open'),
      fn: () => uygAc(i),
    })),
  );
  grup(
    L('Komutlar', 'Commands'),
    komutlar().map(([ad, ek, fn]) => ({
      p: Math.max(puan(ad), puan(ek) - 1),
      si: simgeSvg('komut'),
      ad: eslesmeIsaretle(ad, q),
      alt: '',
      fn,
    })),
    4,
  );
  grup(
    L('Görevler', 'Tasks'),
    S.todos.map((t, i) => {
      const a = puan(t.t) < 0 && t.alt?.find((a) => katla(a.t).includes(q)); // found by a subtask: shown under the task
      return {
        p: (a ? 0.5 : puan(t.t)) - (t.d ? 0.5 : 0),
        si: simgeSvg('gorev'),
        ad: a ? esc(t.t) : eslesmeIsaretle(t.t, q),
        alt: a
          ? eslesmeIsaretle(a.t, q)
          : (t.d ? L('Tamamlandı', 'Completed') : '') +
            (t.due
              ? (t.d ? ' · ' : '') + new Date(t.due).toLocaleDateString(LOC, { day: 'numeric', month: 'short' })
              : ''),
        fn: () => gorevGoster('gorev', i),
      };
    }),
  );
  grup(
    L('Alışkanlıklar', 'Habits'),
    S.aliskanlik.map((h, i) => ({
      p: puan(h.ad),
      si: simgeSvg('aliskanlik'),
      ad: eslesmeIsaretle(h.ad, q),
      alt: '',
      fn: () => gorevGoster('aliskanlik', i),
    })),
    3,
  );
  grup(
    L('Notlar', 'Notes'),
    S.notlar.map((n, k) => {
      const pa = puan(n.ad),
        pm = katla(n.metin).includes(q) ? 1 : -1;
      return {
        p: Math.max(pa, pm),
        si: simgeSvg('not'),
        ad: eslesmeIsaretle(n.ad, q),
        alt: pm > 0 ? eslesmeIsaretle(n.metin.replace(/\s+/g, ' '), q, 70) : '',
        fn: () => notBul(k, q),
      };
    }),
  );
  const gor = new Set(),
    ev = [...ileri, ...evler].filter((e) => e.start && !gor.has(e.id + e._t) && gor.add(e.id + e._t));
  grup(
    L('Etkinlikler', 'Events'),
    ev.map((e) => ({
      p: Math.max(puan(e.summary), e.location && puan(e.location) >= 0 ? 0.5 : -1),
      si: simgeSvg('etkinlik'),
      ad: eslesmeIsaretle(etkAd(e), q),
      alt:
        gunleri(e).length > 1
          ? aralikYazi(e)
          : zaman(e).toLocaleDateString(LOC, {
              day: 'numeric',
              month: 'short',
              year: zaman(e).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
            }) + (e.start.dateTime ? ' ' + saat(zaman(e)) : ''),
      fn: () => etkinlikAc(e),
    })),
  );
  grup(
    L('Bağlantılar', 'Links'),
    S.links.map((l, i) => ({
      p: Math.max(puan(l.a), puan(l.u) - 1),
      si: simgeSvg('baglanti'),
      ad: eslesmeIsaretle(l.a, q),
      alt: esc(l.u.replace(/^https?:\/\//, '')),
      fn: () => linkAc(i),
    })),
    3,
  );
  return gruplar;
}
type AraCizEx = typeof araCiz & { q?: string };
export function araCiz() {
  const kut = $('#araSonuc'),
    q = $('#ara').value.trim();
  if (!q || !S || document.activeElement !== $('#ara')) {
    kut.hidden = true;
    $('#ara').setAttribute('aria-expanded', 'false');
    return;
  }
  const g = araHesapla(q);
  araL = g.flatMap((x) => x[1]);
  araSec = Math.min(araSec, Math.max(0, araL.length - 1));
  let n = 0;
  kut.classList.toggle('gelis', q !== (araCiz as AraCizEx).q || (kut.hidden as boolean));
  (araCiz as AraCizEx).q = q; // results come in one after another on a new search; not while selecting with ↑/↓
  kut.innerHTML =
    (g.length
      ? g
          .map(
            ([ad, l]) =>
              `<h6>${ad}</h6>` +
              l
                .map(
                  (o: AraHit) =>
                    `<button role="option" id="ar${n}" data-ar="${n}" style="--i:${n}" aria-selected="${n++ === araSec}">${o.si}<b>${o.ad}</b><small>${o.alt}</small></button>`,
                )
                .join(''),
          )
          .join('')
      : `<p class="m" style="padding:6px 10px">${L('“', 'No results for “')}${esc(q)}${L('” için sonuç yok.</p>', '”.</p>')}`) +
    L(
      '<div class="ipucu"><span><kbd>↑</kbd> <kbd>↓</kbd> seç</span><span><kbd>Enter</kbd> aç</span><span><kbd>Esc</kbd> kapat</span></div>',
      '<div class="ipucu"><span><kbd>↑</kbd> <kbd>↓</kbd> select</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div>',
    );
  const r = $('#ara').getBoundingClientRect();
  kut.style.top = r.bottom + 8 + 'px';
  kut.style.left = Math.max(8, Math.min(r.right - 420, innerWidth - 428)) + 'px';
  kut.hidden = false;
  $('#ara').setAttribute('aria-expanded', 'true');
  $('#ara').setAttribute('aria-activedescendant', 'ar' + araSec);
}
export function araCalistir(i: number) {
  const o = araL[i];
  if (!o) return;
  const q = $('#ara').value;
  $('#ara').value = '';
  araPos = 0;
  araSec = 0;
  $('#araSonuc').hidden = true;
  if (S) ciz();
  $('#ara').blur();
  o.fn(q);
}
// Opens the note and selects the searched place
export function notBul(k: number, q: string) {
  if (k !== S.aktifNot) notSec(k);
  const ta = $('#not'),
    i = katla(ta.value).indexOf(q);
  ta.focus();
  if (i >= 0) {
    ta.setSelectionRange(i, i + q.length);
    const satir = ta.value.slice(0, i).split('\n').length - 1;
    ta.scrollTop = Math.max(0, satir * parseFloat(getComputedStyle(ta).lineHeight) - ta.clientHeight / 3);
  }
}
export let araPos = 0;
export const setAraPos = (v: number) => {
  araPos = v;
}; // other modules assign through these (an imported binding is read-only)
// wiring, run once by main.ts at startup
export function initSearch() {
  $('#araSonuc').addEventListener('mousedown', (e) => e.preventDefault()); // the search box must not lose focus on click
  $('#araSonuc').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-ar]');
    if (b) araCalistir(+b.dataset.ar!);
  };
  $('#ara').addEventListener('focus', araCiz);
  $('#ara').addEventListener('blur', () => setTimeout(araCiz, 0));
  addEventListener('resize', () => {
    if (!$('#araSonuc').hidden) araCiz();
  });
  $('#ara').oninput = () => {
    araPos = 0;
    araSec = 0;
    if (S) {
      ciz();
      araCiz();
    }
  };
  $('#ara').onkeydown = (e) => {
    if (!$('#araSonuc').hidden && araL.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      araSec = (araSec + (e.key === 'ArrowDown' ? 1 : -1) + araL.length) % araL.length;
      araCiz();
      $('#ar' + araSec) && yaziKaydir({ target: $('#ar' + araSec) });
      $('#ar' + araSec)?.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (e.key === 'Escape') {
      if ($('#ara').value) {
        e.preventDefault();
        e.stopPropagation();
        $('#ara').value = '';
        araPos = 0;
        if (S) ciz();
        araCiz();
      } else $('#ara').blur();
      return;
    }
    if (e.key === 'Enter' && !$('#araSonuc').hidden && araL.length) {
      e.preventDefault();
      return araCalistir(araSec);
    }
    const q = ara();
    if (e.key !== 'Enter' || !q || !S) return;
    const es: [number, number][] = [];
    S.notlar.forEach((n, k) => {
      const m = n.metin.toLocaleLowerCase(LOC);
      for (let i = m.indexOf(q); i >= 0; i = m.indexOf(q, i + 1)) es.push([k, i]);
    });
    if (!es.length) return;
    const [k, i] = es.find(([k, i]) => k > S.aktifNot || (k === S.aktifNot && i >= araPos)) || es[0];
    if (k !== S.aktifNot) {
      S.aktifNot = k;
      notCiz();
      kaydet();
    }
    const ta = $('#not');
    ta.focus();
    ta.setSelectionRange(i, i + q.length);
    araPos = i + q.length;
    $('#ara').focus(); // so typing can continue; the selection stays visible in the note
  };
}
