import { planMenu } from './plan';
import type { MenuEntry } from './types';
import { showMenu } from './menu';
import { askForm } from './dialog';
import { cardMenuItems, clockMenu } from './clock';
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
    const focusEl = (e.target as Element).closest<HTMLElement>('.focusBody');
    if (focusEl) {
      const r = focusEl.getBoundingClientRect();
      return focusMenu(e.clientX || r.left + 12, e.clientY || r.top + 12);
    }
    const clockCard = (e.target as Element).closest<HTMLElement>('[data-card=saat]');
    if (clockCard) {
      const r = clockCard.getBoundingClientRect();
      return clockMenu(e.clientX || r.left + 12, e.clientY || r.top + 12);
    }
    const newsRow = (e.target as Element).closest<HTMLElement>('#newsList [data-h]'),
      newsItem = newsOfRow(newsRow);
    if (newsItem) {
      const r = newsRow!.getBoundingClientRect();
      return newsMenu(e.clientX || r.left + 12, e.clientY || r.bottom, newsItem);
    }
    const clipRow = (e.target as Element).closest<HTMLElement>('#clips [data-p]'),
      clipText = clipRow && clipList[+clipRow.dataset.p!]?.m;
    if (clipText?.trim()) {
      const r = clipRow!.getBoundingClientRect();
      return clipboardMenu(e.clientX || r.left + 12, e.clientY || r.bottom, clipText);
    }
    const sp = (e.target as Element).closest<HTMLElement>('#sp');
    if (sp && spState) {
      const r = sp.getBoundingClientRect();
      return spMenu(e.clientX || r.left + 12, e.clientY || r.top + 12);
    }
    const accountEl = (e.target as Element).closest<HTMLElement>('#mail [data-mh]');
    if (accountEl?.dataset.mh) {
      const r = accountEl.getBoundingClientRect();
      return mailAccountMenu(e.clientX || r.left + 12, e.clientY || r.bottom, accountEl.dataset.mh);
    }
    const mailRow = (e.target as Element).closest<HTMLElement>('#mail [data-m]'),
      mailItem = mailRow && mailData?.list[+mailRow.dataset.m!];
    if (mailItem) {
      const r = mailRow.getBoundingClientRect();
      return mailMenu(e.clientX || r.left + 12, e.clientY || r.bottom, mailItem);
    }
    const planEl = (e.target as Element).closest<HTMLElement>('#plan [data-plan]');
    if (planEl) {
      const r = planEl.getBoundingClientRect();
      return planMenu(e.clientX || r.left + 12, e.clientY || r.bottom, +planEl.dataset.plan!);
    }
    const subtaskEl = (e.target as Element).closest<HTMLElement>('#todos [data-ao]');
    if (subtaskEl) {
      const r = subtaskEl.getBoundingClientRect(),
        [i, j] = subtaskEl.dataset.ao!.split(':');
      return subtaskMenu(e.clientX || r.left + 12, e.clientY || r.bottom, +i, +j);
    }
    const appRow = (e.target as Element).closest<HTMLElement>('#screenTime [data-e]');
    if (appRow) {
      const r = appRow.getBoundingClientRect();
      return screenTimeMenu(e.clientX || r.left + 12, e.clientY || r.bottom, appRow.dataset.e!);
    }
    const rateRow = (e.target as Element).closest<HTMLElement>('#rates [data-c]');
    if (rateRow) {
      const r = rateRow.getBoundingClientRect();
      return rateAlarmMenu(e.clientX || r.left + 12, e.clientY || r.bottom, rateRow.dataset.c!);
    }
    const el = (e.target as Element).closest<HTMLElement>('[data-r],.row[data-h],[data-l],[data-n],[data-u]');
    if (!el) {
      const cardEl = (e.target as Element).closest<HTMLElement>('main [data-card]');
      if (cardEl) {
        const r = cardEl.getBoundingClientRect(),
          k = cardEl.dataset.card!;
        showMenu(e.clientX || r.left + 12, e.clientY || r.top + 12, [
          L('Card'),
          ...cardMenuItems(k),
          ...((k === 'haber'
            ? [
                L('News'),
                setting('hiddenSources')?.length
                  ? [
                      L('Show hidden sources (') + setting('hiddenSources')!.length + ')',
                      () => {
                        delete S.settings.hiddenSources;
                        save();
                        drawNews();
                      },
                    ]
                  : 0,
                [L('Saved for later') + (S.savedNews?.length ? ` (${S.savedNews.length})…` : '…'), savedNewsWindow],
                [L('Mark all as read'), markAllRead],
              ]
            : []) as MenuEntry[]),
          ...((k === 'ekran'
            ? [
                L('Screen time'),
                [
                  +setting('screenTimeLimit')! > 0 ? L('Change daily total limit…') : L('Daily total limit…'),
                  askTotalLimit,
                ],
                +setting('screenTimeLimit')! > 0 ? [L('Remove total limit'), () => saveTotalLimit(0)] : 0,
                setting('hiddenPrograms')?.length
                  ? [L('Hidden programs (') + setting('hiddenPrograms')!.length + ')', hiddenAppItems()]
                  : 0,
                [
                  L('Delete measured data…'),
                  async () => {
                    if (
                      await askForm(
                        L('Delete screen time data?'),
                        [],
                        L('Delete'),
                        L('Every measurement of the last 30 days is deleted. This cannot be undone.'),
                        true,
                      )
                    )
                      applyScreenTime(true);
                  },
                  'danger',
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
