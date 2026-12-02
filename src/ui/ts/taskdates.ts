import { tekGun, yerel } from './core';
// Next time of a repeating task: the first repeat after now (time of day kept). gun: a monthly task's own day of the month
// (t.ayGun), so 31 Jan → 28 Feb → 31 Mar, not 28 Mar: the stored date of a short month is not the task's day.
export function sonraki(due: string | undefined, tek: string, simdi = new Date(), gun?: number) {
  let d = due ? new Date(due) : new Date(NaN);
  if (isNaN(d as unknown as number)) {
    d = new Date(simdi);
    d.setHours(9, 0, 0, 0);
  }
  const g = gun || d.getDate(),
    gl = tekGun(tek);
  do {
    if (gl)
      do d.setDate(d.getDate() + 1);
      while (!gl.includes(d.getDay()));
    else if (tek === 'ay') {
      d.setDate(1);
      d.setMonth(d.getMonth() + 1);
      d.setDate(Math.min(g, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
    } else {
      d.setDate(d.getDate() + (tek === 'hafta' ? 7 : 1));
      if (tek === 'isgunu') while (d.getDay() % 6 === 0) d.setDate(d.getDate() + 1);
    }
  } while (d <= simdi);
  return yerel(d);
}
// Quick add with a date at the end of the text: "Dentist tomorrow 15:00", "Rapor cuma", "Call mom saat 18.30". Only the end is read, so
// "Pazartesi raporu" stays a title. Only a day: 09:00; only a time: today, or tomorrow if it has passed; a weekday already past: next week.
// No short forms that are words: "sat", "sun", "sal" are Turkish verbs ("Arabayı sat"), "per", "cum", "paz", "çar" are too close to words.
export const GUN_AD = [
  ['pazar', 'sunday'],
  ['pazartesi', 'pzt', 'monday', 'mon'],
  ['salı', 'tuesday', 'tue'],
  ['çarşamba', 'wednesday', 'wed'],
  ['perşembe', 'thursday', 'thu'],
  ['cuma', 'friday', 'fri'],
  ['cumartesi', 'cmt', 'saturday'],
];
export const GUN_RE = new RegExp(`\\s(bugün|today|yarın|tomorrow|${GUN_AD.flat().join('|')})$`, 'i');
export function gorevCoz(metin: string, simdi = new Date()) {
  let t = ' ' + metin.trim(),
    gun: number | null = null,
    sa: number[] | null = null,
    hafta = false;
  for (let k = 0; k < 2; k++) {
    // "yarın 15:00" or "15:00 yarın"
    // 18:30 is always a time; 18.30 only after "saat" (else "Fatura öde 12.50" would be a 12:50 reminder)
    const z: RegExpMatchArray | null | false =
      !sa && (t.match(/\s(?:saat\s)?([01]?\d|2[0-3]):([0-5]\d)$/i) || t.match(/\ssaat\s([01]?\d|2[0-3])\.([0-5]\d)$/i));
    if (z) {
      sa = [+z[1], +z[2]];
      t = t.slice(0, -z[0].length);
      continue;
    }
    const m: RegExpMatchArray | null | false = gun === null && t.match(GUN_RE);
    if (m) {
      const w: string = m[1].toLocaleLowerCase('tr');
      t = t.slice(0, -m[0].length);
      if (w === 'bugün' || w === 'today') gun = 0;
      else if (w === 'yarın' || w === 'tomorrow') gun = 1;
      else {
        gun = (GUN_AD.findIndex((a) => a.includes(w)) - simdi.getDay() + 7) % 7;
        hafta = true;
      }
    }
  }
  t = t.trim();
  if ((gun === null && !sa) || !t) return { t: metin };
  const d = new Date(simdi);
  d.setSeconds(0, 0);
  d.setHours(...((sa || [9, 0]) as [number, number]));
  if (gun !== null) d.setDate(d.getDate() + gun);
  else if (d <= simdi) d.setDate(d.getDate() + 1);
  if (hafta && d <= simdi)
    d.setDate(d.getDate() + 7); // "friday 08:00" said on Friday at 10: next week
  else if (gun === 0 && d <= simdi && !sa) d.setHours(Math.max(simdi.getHours() + 1, 9)); // "today" alone late in the day: within the next hour
  return { t, due: yerel(d) };
}
