import type { Theme } from './types';
import { $, K, api, esc, tost } from './core';
import { ac, sor } from './dialog';
import { profilCiz } from './profile';
import { SAAT2 } from './cardoptions';
import { setUstSon } from './topbar';
import { aralik, gizliT, tAnahtar, tCache, takvim, takvimCiz, takvimYenile, takvimler } from './calendar';
import { listedenSec, sehirKaydet } from './places';
import { A, S, kaydet, kaydetSimdi } from './state';
import { kareOlc, yerOlc } from './diagnostics';
import { katla } from './search';
import { ayarUygula, temaGecis, temaHedef } from './theme';
import { kartListeCiz } from './cards';
import { KUR, bagla, kurulum } from './setup';
import { O, VARS, dk, odakCiz, odakIstat, setO, sure } from './focus';
import { PALET, stilAyarCiz } from './eventstyles';
import { spotify } from './spotify';
import { mailRenk } from './mail';
import { yerListe } from './presets';
import { esitleYaz } from './sync';
import { boyutla, yerlesimUygula } from './layout';
import { kaydirarak } from './drag';
import { adKaydet } from './load';
import { gunYaz } from './update';
export const HESAP: Record<string, string> = {
  ok: L('Bağlı', 'Connected'),
  bagli_degil: L('Bağlı değil', 'Not connected'),
  kimlik_yok: L('Kurulmadı', 'Not set up'),
};
export const yedekAd = (a: string) =>
  a === 'data-geri-alma.json'
    ? L('Geri yüklemeden önceki hâl', 'State before restore')
    : a === 'data-onedrive.json'
      ? L("Çakışmada OneDrive'daki hâl", 'OneDrive version at conflict')
      : new Date(a.slice(5, 15) + 'T00:00').toLocaleDateString(LOC, {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          weekday: 'short',
        });
export async function ayarCiz() {
  temaCiz();
  $('#aAnim').setAttribute('aria-checked', K.dataset.anim !== 'off');
  $('#aCam').setAttribute('aria-checked', !!A('cam'));
  for (const b of $('#aUyg').children as HTMLCollectionOf<HTMLElement>)
    b.setAttribute('aria-pressed', (A('uygBoyut') || '') === b.dataset.v);
  $('#aArka').value = A('arka') || '';
  vurguCiz();
  kartYukCiz();
  kartListeCiz();
  yerListe();
  $('#aDil').value = A('dil') || '';
  $('#aEtk').setAttribute('aria-checked', A('etk') !== false);
  $('#aGelis').setAttribute('aria-checked', !!A('gelistirici'));
  $('#aGelisAlan').hidden = !A('gelistirici');
  $('#aOzet').setAttribute('aria-checked', A('ozet') !== false);
  $('#aHaftaOzet').setAttribute('aria-checked', A('haftaOzet') !== false);
  $('#aHavaUy').setAttribute('aria-checked', A('havaUyari') !== false);
  $('#aHavaAksam').setAttribute('aria-checked', A('havaAksam') !== false);
  $('#aRahatsiz').setAttribute('aria-checked', A('rahatsiz') !== false);
  if (document.activeElement !== $('#aAd')) $('#aAd').value = A('ad') || '';
  profilCiz();
  stilAyarCiz();
  $('#aSaat2').innerHTML = Object.entries(SAAT2)
    .map(([k, v]) => `<option value="${k}"${k === (A('saat2') ?? '') ? ' selected' : ''}>${v}</option>`)
    .join('');
  $('#aCal').value = dk('calisma') as unknown as string;
  $('#aMola').value = dk('mola') as unknown as string;
  $('#aHedef').value = (A('hedef') || 4) as unknown as string;
  const [c, b, y] = await Promise.all([api('/api/config'), api('/api/autostart'), api('/api/backups/list')]);
  if (b.durum === 'ok') $('#aBaslat').setAttribute('aria-checked', b.veri);
  if (y.durum === 'ok') {
    api('/api/esitle', {}).then(esitleYaz);
    $('#aYedekSec').innerHTML =
      y.veri.map((a: string) => `<option value="${esc(a)}">${esc(yedekAd(a))}</option>`).join('') ||
      L('<option value="">Henüz yedek yok</option>', '<option value="">No backups yet</option>');
    $('#aGeri').disabled = !y.veri.length;
  }
  if (c.durum !== 'ok') return;
  if (document.activeElement !== $('#aSehir')) $('#aSehir').value = c.veri.sehir;
  const ks = c.veri.kisayollar || [];
  $('#aKbd').innerHTML =
    ks.map((k: string, i: number) => `<option value="${i}">${k}</option>`).join('') +
    `<option value="yok">${L('Kapalı', 'Off')}</option>`;
  $('#aKbd').value = c.veri.kisayol ? String(ks.indexOf(c.veri.kisayol)) : 'yok';
  $('#aKisa').textContent = c.veri.kisayol
    ? L('her yerden', 'anywhere')
    : A('kisayol') === 'yok'
      ? L('kapalı', 'off')
      : L(
          'kullanılamıyor: denenen kısayolların hepsi başka uygulamalarda',
          'unavailable: every shortcut tried is used by other apps',
        );
  $('#surum').textContent = 'RYOCS ' + c.veri.surum;
  gunYaz();
  const pl = Array.isArray(c.veri.posta) ? c.veri.posta : [];
  $('#aPosta').innerHTML = pl
    .map((h: { tur?: string; eposta: string; durum: string }) => {
      const tur = h.tur === 'microsoft' ? 'microsoft' : 'gmail';
      return `<div class="ar alt2"><span><button class="renkNokta" data-pr="${esc(h.eposta)}" style="--c:${mailRenk(h.eposta)}" aria-label="${L('Renk: ', 'Colour: ')}${esc(h.eposta)}" title="${L('Rengini değiştir', 'Change its colour')}"></button>${esc(h.eposta)}<small>${tur === 'microsoft' ? 'Outlook' : 'Gmail'} · ${h.durum === 'ok' ? L('bağlı', 'connected') : L('bağlantı koptu: yeniden bağla', 'disconnected: connect again')}</small></span><div class="grp">${h.durum === 'ok' ? '' : `<button class="btn" data-pb="${tur}">${L('Yeniden bağla', 'Connect again')}</button>`}<button class="btn" data-ps="${esc(h.eposta)}">${L('Kaldır', 'Remove')}</button></div></div>`;
    })
    .join('');
  // Outlook is hidden until set up: Microsoft no longer lets a personal account register an app without an Azure directory
  $('#k_microsoft').hidden = $('#b_outlook').hidden = c.veri.microsoft !== 'ok';
  for (const p of ['google', 'spotify']) {
    const d = c.veri[p],
      btn = $('#b_' + p)!;
    $('#h_' + p)!.textContent = HESAP[d];
    btn.textContent =
      d === 'ok'
        ? L('Bağlantıyı kes', 'Disconnect')
        : d === 'kimlik_yok'
          ? L('Kur ve bağla', 'Set up and connect')
          : L('Bağla', 'Connect');
    btn.dataset.d = d;
    $('#k_' + p)!.hidden = d === 'kimlik_yok';
  }
}
export function takvimAyarCiz() {
  $('#aTkB').hidden = !takvimler.length;
  $('#aTk').innerHTML = takvimler
    .map(
      (t) =>
        `<div class="ar"><span><span class="dot" style="--c:${esc(t.renk)}"></span>${esc(t.ad)}</span><button class="sw" role="switch" data-tk="${esc(t.id)}" aria-checked="${!gizliT().includes(t.id)}" aria-label="${esc(t.ad)}${L(' göster"></button></div>', ' show"></button></div>')}`,
    )
    .join('');
}
// Settings categories: one category at a time; the last one opened is remembered. ↑/↓ moves between categories.
export function ayKat(b: string) {
  if (!$(`.ayNav [data-b="${b}"]`)) b = 'profil';
  $('#ayAra').value = '';
  for (const x of document.querySelectorAll('#ayarlar .araGizli')) x.classList.remove('araGizli');
  for (const x of document.querySelectorAll('.ayBol.ayBulundu')) x.classList.remove('ayBulundu'); // a category click ends the search
  for (const t of document.querySelectorAll<HTMLElement>('.ayNav [data-b]')) {
    const s = t.dataset.b === b;
    t.setAttribute('aria-selected', s);
    t.tabIndex = s ? 0 : -1;
  }
  for (const s of document.querySelectorAll<HTMLElement>('.ayBol')) s.hidden = s.dataset.b !== b;
  $('#ayBas').textContent = $(`.ayNav [data-b="${b}"]`)!.textContent;
  $('.ayIc')!.scrollTop = 0;
  try {
    localStorage.ayKat = b;
  } catch {}
}
export const ayarAc = () => {
  if (!S) return tost(L('Veriler yüklenemedi', 'Could not load data'));
  let k;
  try {
    k = localStorage.ayKat;
  } catch {}
  ayKat(k || 'profil');
  ayarCiz();
  takvimAyarCiz();
  ac($('#ayarlar'));
};
// Theme picker: base themes (Light, Dark) in large tiles; the others in small tiles in light/dark groups.
// A tile draws a small neumorphic card in the theme's own colours. The automatic switch is separate: picking a tile while it is on turns it off.
export const TEMEL = ['', 'dark'],
  temaL = (f: (v: string, t: Theme) => unknown) => Object.entries(TEMALAR).filter(([v, t]) => f(v, t));
export function temaCiz() {
  const oto = ['auto', 'gunes'].includes(S.tema!),
    simdi = temaHedef();
  const k = ([v, t]: [string, Theme]) =>
    `<button class="temaK" data-t="${v}" aria-pressed="${!oto && (S.tema || '') === v}" style="--tb:${t.r[0]};--th:${t.r[1]};--tl:${t.r[2]};--ty:${t.r[6]}"><i></i><span>${t.ad}${oto && simdi === v ? L('<small> · şu an</small>', '<small> · now</small>') : ''}</span></button>`;
  $('#aTemaTemel').innerHTML = temaL((v) => TEMEL.includes(v))
    .map(k)
    .join('');
  $('#aTemaDiger').innerHTML =
    L('<small>Açık</small>', '<small>Light</small>') +
    temaL((v, t) => !TEMEL.includes(v) && !t.k)
      .map(k)
      .join('') +
    L('<small>Koyu</small>', '<small>Dark</small>') +
    temaL((v, t) => !TEMEL.includes(v) && t.k)
      .map(k)
      .join('');
  for (const b of $('#aOto').children as HTMLCollectionOf<HTMLElement>)
    b.setAttribute('aria-pressed', (oto ? S.tema : '') === b.dataset.v);
  $('#aTemaCift').hidden = !oto;
  $('#aGunduz').value = A('temaGunduz') ?? '';
  $('#aGece').value = A('temaGece') ?? 'dark';
}
export const temaMerkez = (el: HTMLElement) => {
  const k = el.getBoundingClientRect();
  return [k.left + k.width / 2, k.top + k.height / 2];
}; // the reveal starts from the chosen tile
export const kartYukCiz = () => {
  for (const b of $('#aKartYuk').children as HTMLCollectionOf<HTMLElement>)
    b.setAttribute('aria-pressed', (A('kartYuk') === 'icerik' ? 'icerik' : '') === b.dataset.v);
};
export const dugmeSw = (id: string, fn: (on: boolean) => unknown) =>
  ($(id)!.onclick = (e) => {
    const on = (e.currentTarget as HTMLElement).getAttribute('aria-checked') !== 'true';
    (e.currentTarget as HTMLElement).setAttribute('aria-checked', on);
    fn(on);
  });
// Accent colour: the first option is the theme's own colour (changes with the theme), then preset colours and any custom colour
export function vurguCiz() {
  const v = A('vurgu') || '',
    ozel = !!v && !PALET.includes(v);
  $('#aVurgu').innerHTML =
    `<button class="renkB tema" data-c="" style="--c:var(--yeT)" aria-pressed="${!v}${L('" aria-label="Temanın rengi" title="Temanın rengi (tema değişince uyar)"></button>', '" aria-label="Theme color" title="Theme color (follows the theme)"></button>')}` +
    PALET.map(
      (c) =>
        `<button class="renkB" data-c="${c}" style="--c:${c}" aria-pressed="${c === v}${L('" aria-label="Vurgu rengi ', '" aria-label="Accent color ')}${c}" title="${c}"></button>`,
    ).join('') +
    `<label class="renkB ozel" style="--c:${ozel ? v : 'conic-gradient(#e58f9a,#e6c35c,#8fb996,#8db5dd,#a99bd6,#e58f9a)'}${L('" title="İstediğin renk" aria-pressed="', '" title="Custom color" aria-pressed="')}${ozel}"><input type="color" value="${ozel ? v : PALET[0]}${L('" aria-label="İstediğin vurgu rengi"></label>', '" aria-label="Custom accent color"></label>')}`;
}
export const vurguSec = (c: string) => {
  S.ayar.vurgu = c;
  ayarUygula();
  kaydet();
  vurguCiz();
};
// wiring, run once by main.ts at startup
export function initSettings() {
  $('#aTk').onclick = (e) => {
    const id = (e.target as HTMLElement).dataset.tk;
    if (!id) return;
    const g = gizliT().filter((x) => x !== id);
    if ((e.target as HTMLElement).getAttribute('aria-checked') === 'true') g.push(id);
    S.ayar.gizliTakvim = g;
    (e.target as HTMLElement).setAttribute('aria-checked', !g.includes(id));
    kaydet();
    const a = aralik(),
      c = tCache.get(tAnahtar(a.bas, a.son));
    if (c) takvimCiz(c.r, a.bas, a.son);
    else takvim();
  };
  $('.ayNav')!.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-b]');
    if (b) ayKat(b.dataset.b!);
  };
  $('.ayNav')!.onkeydown = (e) => {
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const l = [...document.querySelectorAll<HTMLElement>('.ayNav [data-b]')],
      i = l.indexOf(document.activeElement as HTMLElement),
      n = l[(i + (e.key === 'ArrowDown' ? 1 : l.length - 1)) % l.length];
    ayKat(n.dataset.b!);
    n.focus();
  };
  // Search across all categories: rows (.ar) whose text matches stay, sections without a match are hidden
  $('#ayAra').oninput = (e) => {
    const q = katla((e.target as HTMLInputElement).value.trim());
    if (!q) {
      let k;
      try {
        k = localStorage.ayKat;
      } catch {}
      return ayKat(k || 'profil');
    }
    let n = 0;
    for (const s of document.querySelectorAll<HTMLElement>('.ayBol')) {
      let v = 0;
      for (const r of s.querySelectorAll('.ar')) {
        const ok = katla(r.textContent).includes(q);
        r.classList.toggle('araGizli', !ok);
        v += ok as unknown as number;
      }
      s.hidden = !v;
      n += v;
      s.classList.add('ayBulundu');
      s.dataset.ad = $(`.ayNav [data-b="${s.dataset.b}"]`)?.textContent.trim() || '';
    } // headings and help texts give way to the category name
    for (const t of document.querySelectorAll('.ayNav [data-b]')) t.setAttribute('aria-selected', 'false');
    $('#ayBas').textContent = n ? L('Arama sonuçları', 'Search results') : L('Sonuç yok', 'No results');
    $('.ayIc')!.scrollTop = 0;
  };
  $('#ayar').onclick = ayarAc;
  {
    const sec = (f: (v: string, t: Theme) => unknown) =>
      temaL(f)
        .map(([v, t]) => `<option value="${v}">${t.ad}</option>`)
        .join('');
    $('#aGunduz').innerHTML = $('#aGece').innerHTML =
      `<optgroup label="${L('Temel', 'Basic')}">${sec((v) => TEMEL.includes(v))}</optgroup><optgroup label="${L('Açık', 'Light')}">${sec((v, t) => !TEMEL.includes(v) && !t.k)}</optgroup><optgroup label="${L('Koyu', 'Dark')}">${sec((v, t) => !TEMEL.includes(v) && t.k)}</optgroup>`;
  }
  $('#aTemaAlan').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-t]');
    if (!b) return;
    S.tema = b.dataset.t;
    temaGecis(...temaMerkez(b));
    kaydet();
    temaCiz();
  };
  $('#aKartYuk').onclick = (e) => {
    const v = (e.target as HTMLElement).dataset.v;
    if (v === undefined) return;
    if (v) S.ayar.kartYuk = v;
    else delete S.ayar.kartYuk;
    kaydirarak(boyutla);
    kartYukCiz();
    kaydet();
  };
  $('#aOto').onclick = (e) => {
    const v = (e.target as HTMLElement).dataset.v;
    if (v === undefined) return;
    S.tema = v || temaHedef();
    temaGecis(...temaMerkez(e.target as HTMLElement));
    kaydet();
    temaCiz();
  };
  $('#aGunduz').onchange = (e) => {
    S.ayar.temaGunduz = (e.target as HTMLInputElement).value;
    temaGecis(...temaMerkez(e.target as HTMLElement));
    kaydet();
    temaCiz();
  };
  $('#aGece').onchange = (e) => {
    S.ayar.temaGece = (e.target as HTMLInputElement).value;
    temaGecis(...temaMerkez(e.target as HTMLElement));
    kaydet();
    temaCiz();
  };
  $('#aUyg').onclick = (e) => {
    const v = (e.target as HTMLElement).dataset.v;
    if (v === undefined) return;
    S.ayar.uygBoyut = v;
    ayarUygula();
    kaydet();
    for (const b of $('#aUyg').children as HTMLCollectionOf<HTMLElement>)
      b.setAttribute('aria-pressed', v === b.dataset.v);
  };
  $('#aVurgu').onclick = (e) => {
    const c = (e.target as HTMLElement).dataset.c;
    if (c !== undefined) vurguSec(c);
  };
  $('#aVurgu').onchange = (e) => {
    if ((e.target as HTMLInputElement).type === 'color') vurguSec((e.target as HTMLInputElement).value);
  };
  $('#aArka').onchange = (e) => {
    S.ayar.arka = (e.target as HTMLInputElement).value;
    ayarUygula();
    kaydet();
  };
  $('#aYerSifir').onclick = () => {
    delete S.ayar.yerlesim;
    delete S.ayar.kartBoy;
    delete S.ayar.sutunEn;
    delete S.ayar.yanOran;
    delete S.ayar.kartMin;
    kaydirarak(yerlesimUygula);
    kaydet();
    tost(L('Kartlar varsayılan yerlerine ve boyutlarına döndü', 'Cards are back in their default places and sizes'));
  };
  dugmeSw('#aAnim', (on) => {
    S.ayar.anim = on;
    ayarUygula();
    kaydet();
  });
  dugmeSw('#aCam', (on) => {
    S.ayar.cam = on;
    const k = $('#aCam').getBoundingClientRect();
    temaGecis(k.left + k.width / 2, k.top + k.height / 2);
    kaydet();
    if (on && K.dataset.theme === 'dark')
      tost(L('Cam görünüm açık temada görünür', 'The glass look shows in light themes'));
  });
  dugmeSw('#aEtk', (on) => {
    S.ayar.etk = on;
    kaydet();
  });
  dugmeSw('#aGelis', (on) => {
    S.ayar.gelistirici = on;
    $('#aGelisAlan').hidden = !on;
    kaydet();
  });
  $('#aKare').onclick = () => {
    $('#ayarlar').close();
    kareOlc();
  };
  $('#aYerOlc').onclick = () => {
    $('#ayarlar').close();
    yerOlc();
  };
  dugmeSw('#aOzet', (on) => {
    S.ayar.ozet = on;
    kaydet();
  });
  dugmeSw('#aHaftaOzet', (on) => {
    S.ayar.haftaOzet = on;
    kaydet();
  });
  dugmeSw('#aHavaUy', (on) => {
    S.ayar.havaUyari = on;
    kaydet();
  });
  dugmeSw('#aHavaAksam', (on) => {
    S.ayar.havaAksam = on;
    kaydet();
  });
  dugmeSw('#aRahatsiz', (on) => {
    S.ayar.rahatsiz = on;
    kaydet();
  });
  $('#aSaat2').onchange = (e) => {
    S.ayar.saat2 = (e.target as HTMLInputElement).value;
    kaydet();
    setUstSon('');
  };
  dugmeSw('#aBaslat', async (on) => {
    const r = await api('/api/autostart', { on });
    $('#aBaslat').setAttribute('aria-checked', r.durum === 'ok' && r.veri === true);
    if (r.durum !== 'ok' || r.veri !== on) tost(L('Ayar değiştirilemedi', 'Could not change the setting'));
  });
  $('#aAd').onchange = (e) => adKaydet((e.target as HTMLInputElement).value);
  $('#aSehirL').onclick = () => listedenSec(false).then(ayarCiz);
  $('#aSehir').onchange = (e) => {
    const sehir = (e.target as HTMLInputElement).value.trim();
    if (!sehir) return ayarCiz();
    sehirKaydet(sehir);
  };
  $('#aHedef').onchange = (e) => {
    const n = Math.min(20, Math.max(1, Math.round(+(e.target as HTMLInputElement).value) || 4));
    (e.target as HTMLInputElement).value = (S.ayar.hedef = n) as unknown as string;
    kaydet();
    odakIstat();
  };
  for (const k of ['calisma', 'mola'] as const)
    $(k === 'mola' ? '#aMola' : '#aCal').onchange = (e) => {
      const n = Math.min(180, Math.max(1, Math.round(+(e.target as HTMLInputElement).value) || VARS[k]));
      (e.target as HTMLInputElement).value = (S.ayar[k] = n) as unknown as string;
      if (!O.bitis) setO({ mod: 'calisma', kalan: sure('calisma'), bitis: 0 }); // a running timer is not disturbed; the new duration applies from the next round
      odakCiz();
      kaydet();
    };
  for (const p of ['google', 'spotify']) {
    $('#k_' + p)!.onclick = () => kurulum(p);
    $('#b_' + p)!.onclick = async (e) => {
      const d = (e.currentTarget as HTMLElement).dataset.d;
      if (d === 'kimlik_yok') return kurulum(p);
      if (d !== 'ok') return bagla(p);
      if (
        !(await sor(
          KUR[p].ad + L(' bağlantısı kesilsin mi?', ' – disconnect?'),
          [],
          L('Bağlantıyı kes', 'Disconnect'),
          L(
            'Yeniden bağlanmak için tarayıcıda tekrar izin vermen gerekir.',
            'To reconnect you will need to grant permission again in the browser.',
          ),
          true,
        ))
      )
        return;
      const r = await api('/api/disconnect/' + p, {});
      tost(r.durum === 'ok' ? L('Bağlantı kesildi', 'Disconnected') : String(r.durum).slice(0, 120));
      ayarCiz();
      takvimYenile();
      spotify();
    };
  }
  $('#aDil').onchange = async (e) => {
    const v = (e.target as HTMLInputElement).value;
    try {
      v ? (localStorage.dil = v) : localStorage.removeItem('dil');
    } catch {}
    v ? (S.ayar.dil = v) : delete S.ayar.dil;
    await kaydetSimdi();
    location.reload();
  }; // Rust tray and notifications read ayar.dil too
}
