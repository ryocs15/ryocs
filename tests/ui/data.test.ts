// lang: en
// data.json format: saves from 0.2–0.4 open through normal() with defaults and migrations; the format number is set
const { equal, truthy } = RT;
const copy = (x: any) => JSON.parse(JSON.stringify(x));
equal('format number', R.DATA_VERSION, 1);

// 0.2: a single note string, no cards list, old focus days
const a = R.normal(R.fromStored(RT.FIX['data-0.2']));
equal(
  '0.2: note migrated',
  [a.noteList, 'notes' in a],
  [[{ name: 'Note', text: 'single old note\n- [ ] item' }], false],
);
equal('0.2: second clock kept as before', a.settings.secondClock, 'Europe/Warsaw');
equal(
  '0.2: later cards start closed',
  [a.settings.closedCards, a.settings.knownCards],
  [
    ['kur', 'sistem', 'pano', 'mail', 'ekran', 'plan'],
    ['kur', 'sistem', 'pano', 'mail', 'ekran', 'plan'],
  ],
);
equal('0.2: days older than 90 removed', [a.focusDays, a.doneDays], [{}, {}]);
equal('0.2: defaults', [a.apps, a.habits, a.activeNote, a.version, a.todos.length], [[], [], 0, 1, 2]);

// 0.3: several notes, a card added later (mail), an unknown field
const b = R.normal(R.fromStored(RT.FIX['data-0.3']));
equal('0.3: note index clamped', b.activeNote, 1);
equal('0.3: second clock off stays off', b.settings.secondClock, '');
equal(
  '0.3: only the new card closes',
  [b.settings.closedCards, b.settings.knownCards],
  [
    ['pano', 'mail', 'ekran', 'plan'],
    ['kur', 'sistem', 'pano', 'mail', 'ekran', 'plan'],
  ],
);
equal('0.3: unknown fields kept', b.gelecekAlan, 'kept as is');
equal('0.3: layout untouched', b.settings.layout.middle, ['gorevler', 'notlar']);

// 0.4: extra weather cities as names and as places, plus broken entries
const c = R.normal(R.fromStored(RT.FIX['data-0.4']));
equal(
  '0.4: nothing reopened, only the screen time and My day cards close',
  [c.settings.closedCards, c.settings.secondClock],
  [['ekran', 'plan'], 'Asia/Tokyo'],
);
const before = R.S;
R.set({ S: c });
equal('0.4: city list read safely', R.extraCities(), [
  { name: 'Ankara' },
  { name: 'Yeşilova', region: 'Burdur', lat: 37.5, lon: 29.75 },
]);
R.set({ S: before });

// a fresh install and a save from a newer RYOCS
const d = R.normal({});
equal(
  'fresh install: second clock off, format set',
  [d.settings.secondClock, d.version, d.noteList.length],
  [undefined, 1, 1],
);
equal('newer save keeps its number', R.normal(R.fromStored({ surum: 7, ayar: { x: 1 } })).version, 7);
truthy('normal() is repeatable', JSON.stringify(R.normal(copy(a))) === JSON.stringify(a));
