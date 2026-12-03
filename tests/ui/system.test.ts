// lang: tr
// System card: all fixed drives, a full disk in the warning colour, battery time left, uptime, the CPU line of the last minute
const { equal, truthy, q, wait } = RT;
let reply: any = null;
const f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) =>
  p === '/api/system' ? { json: async () => ({ status: 'ok', data: reply }) } : f0(p, a);
R.setCardOpen('sistem', true);
await wait(100);
const G = 2 ** 30;
reply = {
  cpu: 12,
  memory: { total: 16 * G, free: 6 * G },
  disks: [
    { name: 'C:', total: 500 * G, free: 20 * G },
    { name: 'D:', total: 1000 * G, free: 600 * G },
  ],
  battery: { percent: 64, charging: false, remaining: 8100 },
  uptime: 3 * 86400 + 5 * 3600,
};
R.set({ cpuHistory: [] });
R.set({ cpuLastTime: 0 });
await R.drawSystem();
const rows = () => [...q('#system').querySelectorAll('.sysRow')].map((s) => s.textContent);
equal('rows', rows(), [
  'İşlemci%12',
  'Bellek10 / 16 GB',
  'Disk C:20 GB boş / 500 GB',
  'Disk D:600 GB boş / 1.000 GB',
  'Pil%64 · 2 sa 15 dk kaldı',
]);
equal(
  'full disk in the warning colour',
  [...q('#system').querySelectorAll('.meter')].map((c) => c.classList.contains('full')),
  [false, false, true, false, false],
);
equal('uptime', q('#system .sysOpen').textContent, 'Açık kalma süresi: 3 gün 5 sa');
truthy('one reading: no line yet', !q('#system .sysCurve'));
reply = { ...reply, cpu: 40 };
await R.drawSystem();
equal(
  'two readings: a line with two points',
  q('#system .sysCurve polyline')?.getAttribute('points').split(' ').length,
  2,
);
// a pause (window hidden) clears the line
R.set({ cpuLastTime: Date.now() - 6e4 });
reply = { ...reply, cpu: 5 };
await R.drawSystem();
truthy('after a pause: the line starts again', !q('#system .sysCurve'));
// charging: no time left; an older answer with one disk still works
reply = {
  cpu: null,
  memory: null,
  disk: { total: 100 * G, free: 50 * G },
  battery: { percent: 80, charging: true, remaining: null },
};
await R.drawSystem();
equal('older answer, charging', rows(), ['İşlemciölçülüyor…', 'Disk50 GB boş / 100 GB', 'Pil%80 · şarjda']);
