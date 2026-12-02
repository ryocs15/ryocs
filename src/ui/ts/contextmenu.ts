import type { MenuEntry } from './types';
import { menu } from './menu';
import { sor } from './dialog';
import { kartMenuOgeleri, saatMenu } from './clock';
import { A, S, kaydet } from './state';
import { gorevMenu } from './tasks';
import { aliskanlikMenu } from './habits';
import { altMenu } from './subtasks';
import { notMenu } from './notes';
import { uygMenu } from './apps';
import { linkMenu } from './links';
import { odakMenu } from './focus';
import { spDurum, spMenu } from './spotify';
import { haberCiz, haberMenu, hbKayitPencere, hbSatir, hbTumOkundu } from './news';
import { kurAlarmMenu } from './currency';
import { ekranAyar, ekranGizliOgeler, ekranMenu, ekranToplamSor, ekranToplamYaz } from './screentime';
import { panoL, panoMenu } from './clipboard';
import { mailHesapMenu, mailMenu, mailV } from './mail';

// wiring, run once by main.ts at startup
export function initContextmenu() {
  // Right click: Windows' cut/copy/paste menu in text fields, our own menu on items, none elsewhere
  addEventListener('contextmenu', (e) => {
    if ((e.target as Element).closest<HTMLElement>('input,textarea')) return;
    e.preventDefault();
    if (!S) return;
    const om = (e.target as Element).closest<HTMLElement>('.odak');
    if (om) {
      const r = om.getBoundingClientRect();
      return odakMenu(e.clientX || r.left + 12, e.clientY || r.top + 12);
    }
    const sk = (e.target as Element).closest<HTMLElement>('[data-kart=saat]');
    if (sk) {
      const r = sk.getBoundingClientRect();
      return saatMenu(e.clientX || r.left + 12, e.clientY || r.top + 12);
    }
    const hb = (e.target as Element).closest<HTMLElement>('#haberler [data-h]'),
      hx = hbSatir(hb);
    if (hx) {
      const r = hb!.getBoundingClientRect();
      return haberMenu(e.clientX || r.left + 12, e.clientY || r.bottom, hx);
    }
    const pb = (e.target as Element).closest<HTMLElement>('#pano [data-p]'),
      pm = pb && panoL[+pb.dataset.p!]?.m;
    if (pm?.trim()) {
      const r = pb!.getBoundingClientRect();
      return panoMenu(e.clientX || r.left + 12, e.clientY || r.bottom, pm);
    }
    const sp = (e.target as Element).closest<HTMLElement>('#sp');
    if (sp && spDurum) {
      const r = sp.getBoundingClientRect();
      return spMenu(e.clientX || r.left + 12, e.clientY || r.top + 12);
    }
    const mh = (e.target as Element).closest<HTMLElement>('#mail [data-mh]');
    if (mh?.dataset.mh) {
      const r = mh.getBoundingClientRect();
      return mailHesapMenu(e.clientX || r.left + 12, e.clientY || r.bottom, mh.dataset.mh);
    }
    const mb = (e.target as Element).closest<HTMLElement>('#mail [data-m]'),
      mm = mb && mailV?.liste[+mb.dataset.m!];
    if (mm) {
      const r = mb.getBoundingClientRect();
      return mailMenu(e.clientX || r.left + 12, e.clientY || r.bottom, mm);
    }
    const ao = (e.target as Element).closest<HTMLElement>('#todos [data-ao]');
    if (ao) {
      const r = ao.getBoundingClientRect(),
        [i, j] = ao.dataset.ao!.split(':');
      return altMenu(e.clientX || r.left + 12, e.clientY || r.bottom, +i, +j);
    }
    const eb = (e.target as Element).closest<HTMLElement>('#ekran [data-e]');
    if (eb) {
      const r = eb.getBoundingClientRect();
      return ekranMenu(e.clientX || r.left + 12, e.clientY || r.bottom, eb.dataset.e!);
    }
    const kr = (e.target as Element).closest<HTMLElement>('#kur [data-c]');
    if (kr) {
      const r = kr.getBoundingClientRect();
      return kurAlarmMenu(e.clientX || r.left + 12, e.clientY || r.bottom, kr.dataset.c!);
    }
    const el = (e.target as Element).closest<HTMLElement>('[data-r],.row[data-h],[data-l],[data-n],[data-u]');
    if (!el) {
      const kk = (e.target as Element).closest<HTMLElement>('main [data-kart]');
      if (kk) {
        const r = kk.getBoundingClientRect(),
          k = kk.dataset.kart!;
        menu(e.clientX || r.left + 12, e.clientY || r.top + 12, [
          L('Kart', 'Card'),
          ...kartMenuOgeleri(k),
          ...((k === 'haber'
            ? [
                L('Haberler', 'News'),
                A('haberGizli')?.length
                  ? [
                      L('Gizlenen kaynakları göster (', 'Show hidden sources (') + A('haberGizli')!.length + ')',
                      () => {
                        delete S.ayar.haberGizli;
                        kaydet();
                        haberCiz();
                      },
                    ]
                  : 0,
                [
                  L('Sonra okunacaklar', 'Saved for later') +
                    (S.haberKayit?.length ? ` (${S.haberKayit.length})…` : '…'),
                  hbKayitPencere,
                ],
                [L('Tümünü okundu say', 'Mark all as read'), hbTumOkundu],
              ]
            : []) as MenuEntry[]),
          ...((k === 'ekran'
            ? [
                L('Ekran süresi', 'Screen time'),
                [
                  +A('ekranToplam')! > 0
                    ? L('Günlük toplam sınırı değiştir…', 'Change daily total limit…')
                    : L('Günlük toplam sınır…', 'Daily total limit…'),
                  ekranToplamSor,
                ],
                +A('ekranToplam')! > 0 ? [L('Toplam sınırı kaldır', 'Remove total limit'), () => ekranToplamYaz(0)] : 0,
                A('ekranGizli')?.length
                  ? [
                      L('Gizlenen programlar (', 'Hidden programs (') + A('ekranGizli')!.length + ')',
                      ekranGizliOgeler(),
                    ]
                  : 0,
                [
                  L('Ölçülen verileri sil…', 'Delete measured data…'),
                  async () => {
                    if (
                      await sor(
                        L('Ekran süresi verileri silinsin mi?', 'Delete screen time data?'),
                        [],
                        L('Sil', 'Delete'),
                        L(
                          'Son 30 günün bütün ölçümleri silinir. Geri alınamaz.',
                          'Every measurement of the last 30 days is deleted. This cannot be undone.',
                        ),
                        true,
                      )
                    )
                      ekranAyar(true);
                  },
                  'teh',
                ],
              ]
            : []) as MenuEntry[]),
        ]);
      }
      return;
    } // empty space on a card: card settings
    const k = el.getBoundingClientRect(),
      x = e.clientX || k.left + 12,
      y = e.clientY || k.bottom,
      d = el.dataset; // opened from the keyboard (Shift+F10) there is no cursor position
    if (d.r !== undefined) gorevMenu(x, y, +d.r);
    else if (d.h !== undefined) aliskanlikMenu(x, y, +d.h);
    else if (d.l !== undefined) {
      if (d.l !== '+') linkMenu(x, y, +d.l);
    } else if (d.u !== undefined) {
      if (d.u !== '+') uygMenu(x, y, +d.u);
    } else if (d.n !== '+') notMenu(x, y, +d.n!);
  });
}
