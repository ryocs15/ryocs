// The title bar is on screen before the main script runs: translated here, before its first paint
translateStatic(document.getElementById('baslik')!);
// Greeting follows the sun: Good morning from 1 h before sunrise, Good afternoon after 12, Good evening from 30 min before sunset, Good night from 3 h after sunset.
// d: the daily part of the weather data (sunrise/sunset); if missing or for another day, fixed hours are used.
const selamAd = (s: string, a: string | undefined) => (a ? s + ', ' + a : s); // the user's name is added to the greeting if set
function selamYazi(n: Date, d?: { sunrise?: string[]; sunset?: string[] } | null) {
  const g = (x: string) =>
    n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0') ===
    x.slice(0, 10);
  const i = d?.sunrise ? d.sunrise.findIndex(g) : -1;
  if (i < 0) {
    const sa = n.getHours();
    return sa < 5
      ? L('Good night')
      : sa < 12
        ? L('Good morning')
        : sa < 17
          ? L('Good afternoon')
          : sa < 22
            ? L('Good evening')
            : L('Good night');
  }
  const dk = 60e3,
    gd = new Date(d!.sunrise![i]) as unknown as number,
    gb = new Date(d!.sunset![i]),
    ogle = new Date(n).setHours(12, 0, 0, 0);
  return (n as unknown as number) < gd - 60 * dk
    ? L('Good night')
    : (n as unknown as number) < Math.max(ogle, gd)
      ? L('Good morning')
      : (n as unknown as number) < (gb as unknown as number) - 30 * dk
        ? L('Good afternoon')
        : (n as unknown as number) < +gb + 180 * dk
          ? L('Good evening')
          : L('Good night');
}
// splash screen: last known sunrise/sunset (only these times stay in plain localStorage; the name arrives from the encrypted cache a moment later)
const gunesO = () => {
  try {
    return JSON.parse(localStorage.gunes || 'null');
  } catch {
    return null;
  }
};
{
  const n = new Date();
  document.getElementById('acSelam')!.textContent = selamAd(selamYazi(n, gunesO()), '');
  document.getElementById('acTarih')!.textContent = n.toLocaleDateString(LOC, {
    day: 'numeric',
    month: 'long',
    weekday: 'long',
  });
}
