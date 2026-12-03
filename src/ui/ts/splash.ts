// The title bar is on screen before the main script runs: translated here, before its first paint
translateStatic(document.getElementById('titlebar')!);
// Greeting follows the sun: Good morning from 1 h before sunrise, Good afternoon after 12, Good evening from 30 min before sunset, Good night from 3 h after sunset.
// d: the daily part of the weather data (sunrise/sunset); if missing or for another day, fixed hours are used.
const greetName = (s: string, a: string | undefined) => (a ? s + ', ' + a : s); // the user's name is added to the greeting if set
function greeting(n: Date, d?: { sunrise?: string[]; sunset?: string[] } | null) {
  const g = (x: string) =>
    n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0') ===
    x.slice(0, 10);
  const i = d?.sunrise ? d.sunrise.findIndex(g) : -1;
  if (i < 0) {
    const hour = n.getHours();
    return hour < 5
      ? L('Good night')
      : hour < 12
        ? L('Good morning')
        : hour < 17
          ? L('Good afternoon')
          : hour < 22
            ? L('Good evening')
            : L('Good night');
  }
  const minute = 60e3,
    sunrise = new Date(d!.sunrise![i]) as unknown as number,
    sunset = new Date(d!.sunset![i]),
    noon = new Date(n).setHours(12, 0, 0, 0);
  return (n as unknown as number) < sunrise - 60 * minute
    ? L('Good night')
    : (n as unknown as number) < Math.max(noon, sunrise)
      ? L('Good morning')
      : (n as unknown as number) < (sunset as unknown as number) - 30 * minute
        ? L('Good afternoon')
        : (n as unknown as number) < +sunset + 180 * minute
          ? L('Good evening')
          : L('Good night');
}
// splash screen: last known sunrise/sunset (only these times stay in plain localStorage; the name arrives from the encrypted cache a moment later)
const savedSun = () => {
  try {
    return JSON.parse(localStorage[STORAGE.sunTimes] || 'null');
  } catch {
    return null;
  }
};
{
  const n = new Date();
  document.getElementById('splashHello')!.textContent = greetName(greeting(n, savedSun()), '');
  document.getElementById('splashDate')!.textContent = n.toLocaleDateString(LOC, {
    day: 'numeric',
    month: 'long',
    weekday: 'long',
  });
}
