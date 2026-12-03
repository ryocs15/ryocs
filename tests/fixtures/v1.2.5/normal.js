// normal() of version 1.2.5 (git show v1.2.5:src/ui/ts/state.ts, types removed): what the released app makes of a saved file
const L = (tr, en) => en, iki = (n) => String(n).padStart(2, "0"), pad = iki;
const gunStr = (d) => d.getFullYear() + "-" + iki(d.getMonth() + 1) + "-" + iki(d.getDate());
const VERI_SURUM = 1;
function normal(v) {
  const o = v && typeof v === "object" && !Array.isArray(v) ? v : {}, dizi = (x) => Array.isArray(x) ? x : [], nesne = (x) => x && typeof x === "object" && !Array.isArray(x) ? x : {};
  const notlar = dizi(o.notlar).filter((x) => x && typeof x === "object").map((x) => ({
    ...x,
    ad: typeof x.ad === "string" && x.ad ? x.ad : L("Not", "Note"),
    metin: typeof x.metin === "string" ? x.metin : ""
  }));
  const n = {
    ...o,
    todos: dizi(o.todos).filter((t) => typeof t?.t === "string").map((t) => {
      if (t.alt === void 0) return t;
      const alt = dizi(t.alt).filter((a) => typeof a?.t === "string").map((a) => ({ t: a.t, d: !!a.d }));
      const { alt: _, ...r } = t;
      return alt.length ? { ...r, alt } : r;
    }),
    links: dizi(o.links).filter((x) => typeof x?.a === "string" && typeof x.u === "string"),
    uygulamalar: dizi(o.uygulamalar).filter((x) => typeof x?.ad === "string" && typeof x.yol === "string"),
    aliskanlik: dizi(o.aliskanlik).filter((x) => typeof x?.ad === "string"),
    haberKayit: dizi(o.haberKayit).filter((x) => typeof x?.l === "string" && typeof x.b === "string"),
    ayar: nesne(o.ayar),
    odak: nesne(o.odak),
    biten: nesne(o.biten),
    notlar: notlar.length ? notlar : [{ ad: L("Not", "Note"), metin: typeof o.notes === "string" ? o.notes : "" }]
  };
  delete n.notes;
  const s = +o.surum || 0;
  if (s < 1) {
    if (n.ayar.saat2 === void 0 && Object.keys(n.ayar).length) n.ayar.saat2 = "Europe/Warsaw";
  }
  n.surum = Math.max(s, VERI_SURUM);
  const bl = dizi(n.ayar.kartBilinen), yk = ["kur", "sistem", "pano", "mail", "ekran"].filter((k) => !bl.includes(k));
  if (yk.length) {
    n.ayar.kartKapali = [.../* @__PURE__ */ new Set([...dizi(n.ayar.kartKapali), ...yk])];
    n.ayar.kartBilinen = [...bl, ...yk];
  }
  n.aktifNot = Math.min(Math.max(0, +o.aktifNot || 0), n.notlar.length - 1);
  const sinir = gunStr(new Date(Date.now() - 90 * 864e5));
  for (const o2 of [n.odak, n.biten]) for (const k in o2) if (k < sinir) delete o2[k];
  n.odakLog = dizi(o.odakLog).filter((x) => x && typeof x.g === "string" && x.g >= sinir && x.dk > 0);
  return n;
}
return normal;
