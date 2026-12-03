import type { Replies, Reply } from './types';
import { $, api, notify, esc, dayStr } from './core';
import { showMenu } from './menu';
import { sor } from './dialog';
import { grup, kartAltMenu } from './clock';
import { gizliMi } from './visibility';
import { setHtml, durationText } from './extras';
import { setting, S, save } from './state';
import { playTransition } from './tasks';
import { kartAcik } from './cards';
// Screen time: Rust counts seconds per program while this card is open (ekran.json, this PC only); the card asks once a minute,
// in the tray too while a daily limit is set. S.ayar.ekranGizli: programs left out; S.ayar.ekranSinir: {program: daily minutes}
export let ekranV: { days: Record<string, Record<string, number>>; today: string } | null = null,
  ekranU: { g: string; p: string[]; o: string[]; tp?: boolean; to?: boolean } | null = null,
  ekranGun: string | null | undefined = null;
// program names come from Rust (the exe's own description); under a minute reads "<1 min", not "0 min"
export const ekranSure = (s: number) => (s > 0 && s < 60 ? '<' + durationText(6e4) : durationText(s * 1e3));
// S.ayar.ekranAd: {measured name: name the user gave}; programs given the same name share one row. Hide and limit go by the shown name.
export const ekranAdi = (p: string) => setting('ekranAd')?.[p] || p;
export function ekranTopla(g: string) {
  const o: Record<string, number> = {};
  for (const [p, s] of Object.entries(ekranV!.days[g] || {})) o[ekranAdi(p)] = (o[ekranAdi(p)] || 0) + s;
  return o;
}
// rename the row shown as p (every measured name behind it); an empty name, or the measured one, goes back to the measured names
export function ekranAdYaz(p: string, yeni: string) {
  yeni = String(yeni || '')
    .trim()
    .slice(0, 60);
  const ad = { ...setting('ekranAd') },
    asil = [
      ...new Set(
        Object.values(ekranV?.days || {})
          .flatMap(Object.keys as (o: Record<string, number>) => string[])
          .concat(p),
      ),
    ].filter((k) => ekranAdi(k) === p);
  for (const k of asil)
    if (!yeni || yeni === k) delete ad[k];
    else ad[k] = yeni;
  // the hide and the limit follow the row to its new name(s)
  const hedef = [...new Set(asil.map((k) => ad[k] || k))].filter((n) => n !== p),
    sinir = { ...setting('ekranSinir') },
    gz = setting('ekranGizli') || [];
  if (hedef.length) {
    if (sinir[p]) for (const n of hedef) sinir[n] ??= sinir[p];
    delete sinir[p];
    S.ayar.ekranSinir = sinir;
    if (gz.includes(p)) S.ayar.ekranGizli = [...new Set(gz.filter((x) => x !== p).concat(hedef))];
    // today's notifications follow too: a renamed program does not warn a second time
    if (ekranU) {
      for (const k of ['p', 'o'] as const)
        if (ekranU[k]?.includes(p)) ekranU[k] = [...new Set(ekranU[k].filter((x) => x !== p).concat(hedef))];
      try {
        localStorage.ekranUyar = JSON.stringify(ekranU);
      } catch {}
    }
  }
  S.ayar.ekranAd = ad;
  save();
  ekranCiz();
}
export async function ekranAyar(sil?: boolean) {
  ekranCiz(await api('/api/screentime', { on: !!S && kartAcik('ekran'), ...(sil ? { delete: true } : {}) }));
}
export async function ekran() {
  if (
    S &&
    kartAcik('ekran') &&
    (!gizliMi() || +setting('ekranToplam')! > 0 || Object.keys(setting('ekranSinir') || {}).length)
  )
    ekranCiz(await api('/api/screentime', {}));
}
export function ekranCiz(r?: Reply<Replies['/api/screentime']>) {
  if (r) {
    if (r.status !== 'ok' || !r.data?.days) return setHtml('#ekran', L('<p class="m">Could not read screen time.</p>'));
    ekranV = r.data;
  }
  if (!ekranV) return;
  const gz = Array.isArray(setting('ekranGizli')) ? setting('ekranGizli') : [],
    sinir = setting('ekranSinir') || {},
    say = (g: string) => Object.entries(ekranTopla(g)).filter(([p, s]) => !gz!.includes(p) && s > 0);
  const gun = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - 6 + i);
      const g = i === 6 ? ekranV!.today : dayStr(d);
      return {
        g,
        ad: d.toLocaleDateString(LOC, { weekday: 'short' }),
        uzun: d.toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' }),
        t: say(g).reduce((t, x) => t + x[1], 0),
      };
    }),
    enG = Math.max(...gun.map((g) => g.t), 1);
  // total daily limit (minutes): orange from 75%, red from 90%, a red card edge once passed; counts what the card counts, so hidden programs stay out of it
  const ts = +setting('ekranToplam')! > 0 ? +setting('ekranToplam')! * 60 : 0,
    bt = gun[6].t,
    durum = !ts ? '' : bt >= ts * 0.9 ? 'asti' : bt >= ts * 0.75 ? 'yakin' : '',
    doldu = ts && bt >= ts;
  ekranUyar(ekranTopla(ekranV!.today), sinir, ts && bt);
  $('[data-kart=ekran]')!.classList.toggle('ekAsti', !!doldu);
  // a clicked bar shows that day; today when nothing is picked or the picked day left the last 7
  const sec = gun.find((x) => x.g === ekranGun) || gun[6];
  if (sec === gun[6]) ekranGun = null;
  const l = say(sec.g).sort((a, b) => b[1] - a[1]),
    top = sec.t,
    en = l[0]?.[1] || 1;
  // daily average of the 6 days before today that have any time
  const once = gun.slice(0, 6).filter((g) => g.t > 0),
    ort = once.length ? once.reduce((t, g) => t + g.t, 0) / once.length : 0,
    fark = top - ort;
  setHtml(
    '#ekran',
    `<div class="ekTop${doldu && !ekranGun ? ' asti' : ''}"><b>${ekranSure(top)}</b><small>${ekranGun ? esc(sec.uzun) : L('today')}</small></div>` +
      (ts && !ekranGun
        ? `<div class="ekSn ${durum}" title="${L('Daily total limit')}"><div class="cizgi"><i style="width:${Math.min(100, (100 * bt) / ts)}%"></i></div><small>${ekranSure(bt)} / ${durationText(ts * 1e3)}${doldu ? L(' · limit reached') : ''}</small></div>`
        : '') +
      (l.length
        ? l
            .slice(0, 6)
            .map(([p, s]) => {
              const dk = +sinir[p] > 0 ? +sinir[p] : 0;
              return `<div data-e="${esc(p)}" tabindex="0"><div class="sisS"><span>${esc(p)}</span><small>${ekranSure(s)}${dk ? ' / ' + durationText(dk * 6e4) : ''}</small></div><div class="cizgi${dk && s >= dk * 60 ? ' dolu' : ''}"><i style="width:${(100 * s) / en}%"></i></div></div>`;
            })
            .join('')
        : ekranGun
          ? L('<p class="m">Nothing measured that day.</p>')
          : L('<p class="m">Nothing measured yet. Time spent in programs adds up here while this card is open.</p>')) +
      `<div class="ekHaftaK"><div class="ekHafta" role="group" aria-label="${L('Last 7 days')}">${gun.map((g) => `<button type="button" data-g="${g.g}" class="${g === sec ? 'bu' : ''}" aria-pressed="${g === sec}" style="height:${Math.max(6, (100 * g.t) / enG)}%" title="${g.ad}: ${durationText(g.t * 1e3)}" aria-label="${esc(g.uzun)}: ${durationText(g.t * 1e3)}"></button>`).join('')}</div>` +
      (ort
        ? `<small class="ekOrt">${L('Daily avg. ') + ekranSure(ort)}${top && Math.abs(fark) >= 60 ? ' · ' + (fark > 0 ? Lf('{0} above average', ekranSure(fark)) : Lf('{0} below average', ekranSure(-fark))) : ''}</small>`
        : '') +
      '</div>',
  );
  $('#ekran .ekHafta')!.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-g]');
    if (b) {
      ekranGun = b.dataset.g === ekranGun || b.dataset.g === ekranV!.today ? null : b.dataset.g;
      ekranCiz();
      playTransition('#ekran :is(.ekTop,[data-e],p.m)');
    }
  };
}
// a daily limit: one notification 10 minutes before it (limits over 10 minutes) and one when it is passed, per program per day,
// remembered across restarts (in memory if storage fails). ekranU: {g: day, p: passed, o: warned before}
export function ekranUyar(bugun: Record<string, number>, sinir: Record<string, number>, top: number) {
  if (!ekranU)
    try {
      ekranU = JSON.parse(localStorage.ekranUyar || 'null');
    } catch {}
  if (ekranU?.g !== ekranV!.today || !Array.isArray(ekranU!.p))
    ekranU = { g: ekranV!.today, p: [] } as unknown as NonNullable<typeof ekranU>;
  if (!Array.isArray(ekranU!.o)) ekranU!.o = [];
  let yeni = false;
  for (const [p, dk] of Object.entries(sinir)) {
    const s = bugun[p] || 0;
    if (!(+dk > 0)) continue;
    if (s >= dk * 60 && !ekranU!.p.includes(p)) {
      ekranU!.p.push(p);
      yeni = true;
      notify(L('Screen time limit'), p + L(": today's ") + durationText(dk * 6e4) + L(' limit is reached.'));
    } else if (dk > 10 && s < dk * 60 && s >= (dk - 10) * 60 && !ekranU!.o.includes(p)) {
      ekranU!.o.push(p);
      yeni = true;
      notify(L('Screen time limit'), p + L(": 10 min left of today's limit."));
    }
  }
  const dk = +setting('ekranToplam')!;
  if (top && dk > 0) {
    if (top >= dk * 60 && !ekranU!.tp) {
      ekranU!.tp = yeni = true;
      notify(
        L('Screen time limit'),
        Lf("Today's total {0} limit is reached. Time for a break?", durationText(dk * 6e4)),
      );
    } else if (dk > 10 && top < dk * 60 && top >= (dk - 10) * 60 && !ekranU!.to) {
      ekranU!.to = yeni = true;
      notify(L('Screen time limit'), L("10 min left of today's total limit."));
    }
  }
  if (yeni)
    try {
      localStorage.ekranUyar = JSON.stringify(ekranU);
    } catch {}
}
// total daily limit in minutes, 0 removes it; a changed limit may warn again today
export function ekranToplamYaz(dk: number) {
  if (dk === (+setting('ekranToplam')! || 0)) return;
  if (dk) S.ayar.ekranToplam = dk;
  else delete S.ayar.ekranToplam;
  if (ekranU) ekranU.tp = ekranU.to = false;
  save();
  ekranCiz();
}
export async function ekranToplamSor() {
  const dk = +setting('ekranToplam')! || 360,
    v = await sor(L('Daily total screen time limit'), [
      { ad: L('Hours'), tip: 'number', v: Math.floor(dk / 60) },
      { ad: L('Minutes'), tip: 'number', v: dk % 60 },
    ]);
  if (!v) return;
  const m = Math.round(Math.max(0, +v[0] || 0) * 60 + Math.max(0, +v[1] || 0));
  if (m > 0) ekranToplamYaz(Math.min(1440, m));
}
export function ekranSinirYaz(p: string, dk: number) {
  const o = { ...setting('ekranSinir') };
  if (dk) o[p] = dk;
  else delete o[p];
  S.ayar.ekranSinir = o;
  if (ekranU) {
    ekranU.p = ekranU.p.filter((x) => x !== p);
    ekranU.o = (ekranU.o || []).filter((x) => x !== p);
  }
  save();
  ekranCiz();
}
// hidden programs: bring one back, or all
export function ekranGizliOgeler() {
  const gz = setting('ekranGizli') || [],
    yaz = (l: string[]) => {
      if (l.length) S.ayar.ekranGizli = l;
      else delete S.ayar.ekranGizli;
      save();
      ekranCiz();
    };
  return [
    ...gz.map((p) => [L('Show: ') + p, () => yaz(gz.filter((z) => z !== p))]),
    null,
    [L('Show all'), () => yaz([])],
  ];
}
export function ekranMenu(x: number, y: number, p: string) {
  const s = setting('ekranSinir') || {};
  showMenu(x, y, [
    ...grup(
      L('Limit'),
      [
        s[p] ? L('Change daily limit…') : L('Set a daily limit…'),
        async () => {
          const v = await sor(esc(p) + L(': daily limit'), [
              { ad: L('Minutes'), tip: 'number', v: s[p] || 60, zorunlu: true },
            ]),
            dk = Math.round(+v?.[0]!);
          if (v && dk > 0) ekranSinirYaz(p, Math.min(1440, dk));
        },
      ],
      s[p] && [L('Remove limit'), () => ekranSinirYaz(p, 0)],
    ),
    ...grup(
      L('List'),
      [
        L('Rename…'),
        async () => {
          const v = await sor(L('Program name'), [{ ad: L('Name'), v: p }]);
          if (v) ekranAdYaz(p, v[0]);
        },
      ],
      Object.values(setting('ekranAd') || {}).includes(p) && [L('Back to its own name'), () => ekranAdYaz(p, '')],
      [
        L('Hide from the list'),
        () => {
          S.ayar.ekranGizli = [...(setting('ekranGizli') || []), p];
          save();
          ekranCiz();
        },
      ],
    ),
    null,
    kartAltMenu('ekran'),
  ]);
}
