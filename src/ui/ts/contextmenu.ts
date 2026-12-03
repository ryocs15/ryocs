import type { MenuEntry } from './types';
import { showMenu } from './menu';
import { sor } from './dialog';
import { kartMenuOgeleri, saatMenu } from './clock';
import { setting, S, save } from './state';
import { taskMenu } from './tasks';
import { habitMenu } from './habits';
import { subtaskMenu } from './subtasks';
import { noteMenu } from './notes';
import { appMenu } from './apps';
import { linkMenu } from './links';
import { focusMenu } from './focus';
import { spState, spMenu } from './spotify';
import { drawNews, newsMenu, savedNewsWindow, newsOfRow, markAllRead } from './news';
import { rateAlarmMenu } from './currency';
import { applyScreenTime, hiddenAppItems, screenTimeMenu, askTotalLimit, saveTotalLimit } from './screentime';
import { clipList, clipboardMenu } from './clipboard';
import { mailAccountMenu, mailMenu, mailData } from './mail';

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
      return focusMenu(e.clientX || r.left + 12, e.clientY || r.top + 12);
    }
    const sk = (e.target as Element).closest<HTMLElement>('[data-kart=saat]');
    if (sk) {
      const r = sk.getBoundingClientRect();
      return saatMenu(e.clientX || r.left + 12, e.clientY || r.top + 12);
    }
    const hb = (e.target as Element).closest<HTMLElement>('#haberler [data-h]'),
      hx = newsOfRow(hb);
    if (hx) {
      const r = hb!.getBoundingClientRect();
      return newsMenu(e.clientX || r.left + 12, e.clientY || r.bottom, hx);
    }
    const pb = (e.target as Element).closest<HTMLElement>('#pano [data-p]'),
      pm = pb && clipList[+pb.dataset.p!]?.m;
    if (pm?.trim()) {
      const r = pb!.getBoundingClientRect();
      return clipboardMenu(e.clientX || r.left + 12, e.clientY || r.bottom, pm);
    }
    const sp = (e.target as Element).closest<HTMLElement>('#sp');
    if (sp && spState) {
      const r = sp.getBoundingClientRect();
      return spMenu(e.clientX || r.left + 12, e.clientY || r.top + 12);
    }
    const mh = (e.target as Element).closest<HTMLElement>('#mail [data-mh]');
    if (mh?.dataset.mh) {
      const r = mh.getBoundingClientRect();
      return mailAccountMenu(e.clientX || r.left + 12, e.clientY || r.bottom, mh.dataset.mh);
    }
    const mb = (e.target as Element).closest<HTMLElement>('#mail [data-m]'),
      mm = mb && mailData?.list[+mb.dataset.m!];
    if (mm) {
      const r = mb.getBoundingClientRect();
      return mailMenu(e.clientX || r.left + 12, e.clientY || r.bottom, mm);
    }
    const ao = (e.target as Element).closest<HTMLElement>('#todos [data-ao]');
    if (ao) {
      const r = ao.getBoundingClientRect(),
        [i, j] = ao.dataset.ao!.split(':');
      return subtaskMenu(e.clientX || r.left + 12, e.clientY || r.bottom, +i, +j);
    }
    const eb = (e.target as Element).closest<HTMLElement>('#ekran [data-e]');
    if (eb) {
      const r = eb.getBoundingClientRect();
      return screenTimeMenu(e.clientX || r.left + 12, e.clientY || r.bottom, eb.dataset.e!);
    }
    const kr = (e.target as Element).closest<HTMLElement>('#kur [data-c]');
    if (kr) {
      const r = kr.getBoundingClientRect();
      return rateAlarmMenu(e.clientX || r.left + 12, e.clientY || r.bottom, kr.dataset.c!);
    }
    const el = (e.target as Element).closest<HTMLElement>('[data-r],.row[data-h],[data-l],[data-n],[data-u]');
    if (!el) {
      const kk = (e.target as Element).closest<HTMLElement>('main [data-kart]');
      if (kk) {
        const r = kk.getBoundingClientRect(),
          k = kk.dataset.kart!;
        showMenu(e.clientX || r.left + 12, e.clientY || r.top + 12, [
          L('Card'),
          ...kartMenuOgeleri(k),
          ...((k === 'haber'
            ? [
                L('News'),
                setting('haberGizli')?.length
                  ? [
                      L('Show hidden sources (') + setting('haberGizli')!.length + ')',
                      () => {
                        delete S.ayar.haberGizli;
                        save();
                        drawNews();
                      },
                    ]
                  : 0,
                [L('Saved for later') + (S.haberKayit?.length ? ` (${S.haberKayit.length})…` : '…'), savedNewsWindow],
                [L('Mark all as read'), markAllRead],
              ]
            : []) as MenuEntry[]),
          ...((k === 'ekran'
            ? [
                L('Screen time'),
                [
                  +setting('ekranToplam')! > 0 ? L('Change daily total limit…') : L('Daily total limit…'),
                  askTotalLimit,
                ],
                +setting('ekranToplam')! > 0 ? [L('Remove total limit'), () => saveTotalLimit(0)] : 0,
                setting('ekranGizli')?.length
                  ? [L('Hidden programs (') + setting('ekranGizli')!.length + ')', hiddenAppItems()]
                  : 0,
                [
                  L('Delete measured data…'),
                  async () => {
                    if (
                      await sor(
                        L('Delete screen time data?'),
                        [],
                        L('Delete'),
                        L('Every measurement of the last 30 days is deleted. This cannot be undone.'),
                        true,
                      )
                    )
                      applyScreenTime(true);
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
    if (d.r !== undefined) taskMenu(x, y, +d.r);
    else if (d.h !== undefined) habitMenu(x, y, +d.h);
    else if (d.l !== undefined) {
      if (d.l !== '+') linkMenu(x, y, +d.l);
    } else if (d.u !== undefined) {
      if (d.u !== '+') appMenu(x, y, +d.u);
    } else if (d.n !== '+') noteMenu(x, y, +d.n!);
  });
}
