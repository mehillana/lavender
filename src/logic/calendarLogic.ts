export interface CalendarEventLike {
  id: string;
  title: string;
  type: 'event' | 'celebration' | 'task' | 'other' | string;
  cal?: string;
  start: string;
  end: string;
  time?: string;
  et?: string;
  rep?: string;
  star?: number;
  done?: number;
  b?: Array<{ t: string; x: string; d: number }>;
}

export interface WorldDayDef {
  month: number; // 1..12
  day: number;   // 1..31
  name: string;
}

export interface MonthlyQuestDef {
  id: string;
  t: string;
  d: string;
  p: number;
  rule: 'events_in_month' | 'celebration_or_task' | 'diary_entries_in_month' | 'habit_ticks_in_month';
  target: number;
}

export interface MonthlyQuestPack {
  theme: string;
  quests: MonthlyQuestDef[];
}

export interface MonthlySuggestion {
  title: string;
  type: 'event' | 'celebration' | 'task' | 'other';
  tag: string;
  note: string;
  dayOffset?: number;
}

export const pad2 = (n: number): string => String(n).padStart(2, '0');

export const toIsoDate = (d: Date): string =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

export const parseIsoDate = (s: string): Date => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

export const addDays = (d: Date, n: number): Date => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

export const weekStart = (d: Date): Date => addDays(d, -((d.getDay() + 6) % 7));

export const isoWeek = (d: Date): number => {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const n = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - n);
  return Math.ceil(((t.getTime() - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7);
};

export const doesOccurOn = (e: CalendarEventLike, ds: string): boolean => {
  if (!e.rep || ds <= e.start) return false;
  const a = parseIsoDate(e.start);
  const b = parseIsoDate(ds);
  const diffDays = Math.round((b.getTime() - a.getTime()) / 864e5);
  return (
    e.rep === 'd' ||
    (e.rep === 'w' && diffDays % 7 === 0) ||
    (e.rep === 'm' && a.getDate() === b.getDate()) ||
    (e.rep === 'y' && a.getDate() === b.getDate() && a.getMonth() === b.getMonth())
  );
};

export const easterSunday = (y: number): Date => {
  const a = y % 19;
  const b = Math.floor(y / 100);
  const c = y % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  return new Date(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
};

const SYNODIC_MONTH = 29.530588853;

export const moonPhaseOn = (ds: string): string => {
  const t = parseIsoDate(ds).getTime() / 864e5;
  const k0 = Math.floor((t - 10962.76) / SYNODIC_MONTH);
  const R = Math.PI / 180;
  const names = ['New Moon', 'First Quarter', 'Full Moon', 'Last Quarter'];
  const coeff: Array<[number, number]> = [
    [-0.4072, 0.17241],
    [-0.62801, 0.17172],
    [-0.40614, 0.17302],
    [-0.62801, 0.17172],
  ];
  for (let n = k0 - 1; n <= k0 + 1; n++) {
    for (let i = 0; i < 4; i++) {
      const k = n + i / 4;
      const M = (2.5534 + 29.1053567 * k) * R;
      const Q = (201.5643 + 385.81693528 * k) * R;
      const j =
        2451550.09766 +
        29.530588861 * k +
        coeff[i][0] * Math.sin(Q) +
        coeff[i][1] * Math.sin(M) +
        (i === 1 ? 0.003 : i === 3 ? -0.003 : 0);
      if (toIsoDate(new Date((j - 2440587.5) * 864e5)) === ds) return names[i];
    }
  }
  return '';
};

export const WORLD_DAYS: WorldDayDef[] = [
  { month: 1, day: 24, name: 'World Education Day' },
  { month: 2, day: 4, name: 'World Cancer Day' },
  { month: 2, day: 11, name: 'Women in Science Day' },
  { month: 2, day: 13, name: 'World Radio Day' },
  { month: 2, day: 21, name: 'Mother Language Day' },
  { month: 3, day: 3, name: 'World Wildlife Day' },
  { month: 3, day: 20, name: 'World Happiness Day' },
  { month: 3, day: 21, name: 'World Poetry Day' },
  { month: 3, day: 22, name: 'World Water Day' },
  { month: 3, day: 27, name: 'World Theatre Day' },
  { month: 4, day: 7, name: 'World Health Day' },
  { month: 4, day: 22, name: 'Earth Day' },
  { month: 4, day: 23, name: 'World Book Day' },
  { month: 4, day: 29, name: 'International Dance Day' },
  { month: 5, day: 3, name: 'World Press Freedom Day' },
  { month: 5, day: 15, name: 'International Day of Families' },
  { month: 5, day: 18, name: 'International Museum Day' },
  { month: 5, day: 20, name: 'World Bee Day' },
  { month: 5, day: 22, name: 'Biodiversity Day' },
  { month: 6, day: 3, name: 'World Bicycle Day' },
  { month: 6, day: 5, name: 'World Environment Day' },
  { month: 6, day: 8, name: 'World Oceans Day' },
  { month: 6, day: 21, name: 'World Music Day' },
  { month: 7, day: 30, name: 'International Friendship Day' },
  { month: 8, day: 12, name: 'International Youth Day' },
  { month: 8, day: 19, name: 'World Photography Day' },
  { month: 9, day: 8, name: 'International Literacy Day' },
  { month: 9, day: 21, name: 'International Day of Peace' },
  { month: 10, day: 1, name: 'International Coffee Day' },
  { month: 10, day: 4, name: 'World Animal Day' },
  { month: 10, day: 10, name: 'World Mental Health Day' },
  { month: 10, day: 16, name: 'World Food Day' },
  { month: 11, day: 16, name: 'Tolerance Day' },
  { month: 11, day: 20, name: "World Children's Day" },
  { month: 12, day: 5, name: 'World Volunteer Day' },
  { month: 12, day: 10, name: 'Human Rights Day' },
  { month: 12, day: 11, name: 'International Mountain Day' },
];

export const getWorldDaysOn = (ds: string): WorldDayDef[] => {
  const d = parseIsoDate(ds);
  const m = d.getMonth() + 1;
  const dd = d.getDate();
  return WORLD_DAYS.filter((w) => w.month === m && w.day === dd);
};

export const MONTHLY_QUESTS: Record<number, MonthlyQuestPack> = {
  0: {
    theme: 'Fresh Intentions',
    quests: [
      { id: 'mq_0_1', t: 'First spark of the year', d: 'Plan at least 3 events in January.', p: 15, rule: 'events_in_month', target: 3 },
      { id: 'mq_0_2', t: 'Winter focus', d: 'Check off 4 habit days this month.', p: 15, rule: 'habit_ticks_in_month', target: 4 },
      { id: 'mq_0_3', t: 'January pages', d: 'Write 2 diary entries in January.', p: 15, rule: 'diary_entries_in_month', target: 2 },
    ],
  },
  1: {
    theme: 'Quiet Momentum',
    quests: [
      { id: 'mq_1_1', t: 'Midwinter rhythm', d: 'Log 3 habit days in February.', p: 15, rule: 'habit_ticks_in_month', target: 3 },
      { id: 'mq_1_2', t: 'Warm milestone', d: 'Add a February celebration or task.', p: 15, rule: 'celebration_or_task', target: 1 },
      { id: 'mq_1_3', t: 'February reflections', d: 'Write 2 diary entries in February.', p: 15, rule: 'diary_entries_in_month', target: 2 },
    ],
  },
  2: {
    theme: 'Spring Awakening',
    quests: [
      { id: 'mq_2_1', t: 'Equinox planner', d: 'Plan 4 items across March.', p: 15, rule: 'events_in_month', target: 4 },
      { id: 'mq_2_2', t: 'Sprouting habits', d: 'Tick 5 habit days in March.', p: 15, rule: 'habit_ticks_in_month', target: 5 },
      { id: 'mq_2_3', t: 'Spring journal', d: 'Write 2 diary entries in March.', p: 15, rule: 'diary_entries_in_month', target: 2 },
    ],
  },
  3: {
    theme: 'Books & Gardens',
    quests: [
      { id: 'mq_3_1', t: 'Spring blossoms', d: 'Add an April celebration or multi-day task.', p: 15, rule: 'celebration_or_task', target: 1 },
      { id: 'mq_3_2', t: 'Steady April', d: 'Log 4 habit days in April.', p: 15, rule: 'habit_ticks_in_month', target: 4 },
      { id: 'mq_3_3', t: 'Full notebook', d: 'Plan 3 items in April.', p: 15, rule: 'events_in_month', target: 3 },
    ],
  },
  4: {
    theme: 'Bright Days Ahead',
    quests: [
      { id: 'mq_4_1', t: 'Outdoor calendar', d: 'Plan 4 events or plans in May.', p: 15, rule: 'events_in_month', target: 4 },
      { id: 'mq_4_2', t: 'May streak', d: 'Log 5 habit days in May.', p: 15, rule: 'habit_ticks_in_month', target: 5 },
      { id: 'mq_4_3', t: 'May memories', d: 'Write 2 diary entries in May.', p: 15, rule: 'diary_entries_in_month', target: 2 },
    ],
  },
  5: {
    theme: 'Solstice Energy',
    quests: [
      { id: 'mq_5_1', t: 'Longest days', d: 'Plan 4 items for June.', p: 15, rule: 'events_in_month', target: 4 },
      { id: 'mq_5_2', t: 'Midsummer milestone', d: 'Create a June celebration or task.', p: 15, rule: 'celebration_or_task', target: 1 },
      { id: 'mq_5_3', t: 'Summer stillness', d: 'Write 2 diary entries in June.', p: 15, rule: 'diary_entries_in_month', target: 2 },
    ],
  },
  6: {
    theme: 'Slow Summer',
    quests: [
      { id: 'mq_6_1', t: 'Unplugged cadence', d: 'Log 4 habit days in July.', p: 15, rule: 'habit_ticks_in_month', target: 4 },
      { id: 'mq_6_2', t: 'Summer plans', d: 'Schedule 3 items in July.', p: 15, rule: 'events_in_month', target: 3 },
      { id: 'mq_6_3', t: 'Travel log', d: 'Write 2 diary entries in July.', p: 15, rule: 'diary_entries_in_month', target: 2 },
    ],
  },
  7: {
    theme: 'Warm Nights & Reset',
    quests: [
      { id: 'mq_7_1', t: 'Stargazer', d: 'Schedule 3 plans in August.', p: 15, rule: 'events_in_month', target: 3 },
      { id: 'mq_7_2', t: 'Late summer care', d: 'Tick 4 habit days in August.', p: 15, rule: 'habit_ticks_in_month', target: 4 },
      { id: 'mq_7_3', t: 'Reset list', d: 'Add an August celebration or task.', p: 15, rule: 'celebration_or_task', target: 1 },
    ],
  },
  8: {
    theme: 'Back in Stride',
    quests: [
      { id: 'mq_8_1', t: 'Autumn kickoff', d: 'Plan 4 items for September.', p: 15, rule: 'events_in_month', target: 4 },
      { id: 'mq_8_2', t: 'Routine builder', d: 'Tick 5 habit days in September.', p: 15, rule: 'habit_ticks_in_month', target: 5 },
      { id: 'mq_8_3', t: 'Equinox journal', d: 'Write 2 diary entries in September.', p: 15, rule: 'diary_entries_in_month', target: 2 },
    ],
  },
  9: {
    theme: 'Deep Focus Season',
    quests: [
      { id: 'mq_9_1', t: 'Harvest schedule', d: 'Plan 4 items in October.', p: 15, rule: 'events_in_month', target: 4 },
      { id: 'mq_9_2', t: 'October project', d: 'Add an October celebration or task.', p: 15, rule: 'celebration_or_task', target: 1 },
      { id: 'mq_9_3', t: 'Crisp notes', d: 'Write 2 diary entries in October.', p: 15, rule: 'diary_entries_in_month', target: 2 },
    ],
  },
  10: {
    theme: 'Cozy Discipline',
    quests: [
      { id: 'mq_10_1', t: 'Gratitude month', d: 'Write 3 diary entries in November.', p: 15, rule: 'diary_entries_in_month', target: 3 },
      { id: 'mq_10_2', t: 'Cozy streaks', d: 'Tick 5 habit days in November.', p: 15, rule: 'habit_ticks_in_month', target: 5 },
      { id: 'mq_10_3', t: 'Quiet focus', d: 'Plan 3 events in November.', p: 15, rule: 'events_in_month', target: 3 },
    ],
  },
  11: {
    theme: 'Year-End Bloom',
    quests: [
      { id: 'mq_11_1', t: 'December magic', d: 'Add a December celebration or task.', p: 15, rule: 'celebration_or_task', target: 1 },
      { id: 'mq_11_2', t: 'Year-end planner', d: 'Plan 4 items in December.', p: 15, rule: 'events_in_month', target: 4 },
      { id: 'mq_11_3', t: 'Season of gratitude', d: 'Write 2 diary entries in December.', p: 15, rule: 'diary_entries_in_month', target: 2 },
    ],
  },
};

export interface QuestEvalState {
  ev: CalendarEventLike[];
  dy: Record<string, { m?: number; x?: string; g?: string; w?: number; s?: string | number; p?: unknown[] }>;
  hb: Array<{ id: string; n: string; d?: Record<string, number> }>;
}

export const evaluateMonthlyQuests = (
  state: QuestEvalState,
  refDate: Date = new Date()
): { theme: string; results: Array<MonthlyQuestDef & { done: boolean }> } => {
  const ym = `${refDate.getFullYear()}-${pad2(refDate.getMonth() + 1)}`;
  const pack = MONTHLY_QUESTS[refDate.getMonth()] || MONTHLY_QUESTS[0];

  const eventsInMonth = (state.ev || []).filter((e) => e.start?.startsWith(ym) || e.end?.startsWith(ym));
  const diaryInMonth = Object.entries(state.dy || {}).filter(([k, d]) => {
    if (!k.startsWith(ym) || !d) return false;
    return (d.m ?? -1) >= 0 || Boolean(d.x) || Boolean(d.g) || Boolean(d.w) || Boolean(d.s) || (d.p && d.p.length > 0);
  }).length;
  const habitTicksInMonth = (state.hb || []).reduce((sum, h) => {
    const keys = Object.keys(h.d || {}).filter((k) => k.startsWith(ym) && h.d && h.d[k]);
    return sum + keys.length;
  }, 0);

  const results = pack.quests.map((q) => {
    let done = false;
    if (q.rule === 'events_in_month') done = eventsInMonth.length >= q.target;
    else if (q.rule === 'celebration_or_task') {
      done = eventsInMonth.filter((e) => e.type === 'celebration' || e.type === 'task').length >= q.target;
    } else if (q.rule === 'diary_entries_in_month') done = diaryInMonth >= q.target;
    else if (q.rule === 'habit_ticks_in_month') done = habitTicksInMonth >= q.target;
    return { ...q, done };
  });

  return { theme: pack.theme, results };
};

export const MONTHLY_SUGGESTIONS: Record<number, MonthlySuggestion[]> = {
  0: [
    { title: 'Set 3 calm goals for the year', type: 'other', tag: 'Intentions', note: 'Keep one focus area per quarter so nothing feels rushed.', dayOffset: 1 },
    { title: 'Refresh digital folders & backups', type: 'task', tag: 'Tidy up', note: 'Export a .json backup of Lavender and archive last year.', dayOffset: 3 },
    { title: 'Book a winter checkup', type: 'event', tag: 'Health', note: 'Schedule routine health or eye appointments early.', dayOffset: 6 },
    { title: 'Plan a cosy tea or movie night', type: 'celebration', tag: 'Social', note: 'Mid-January needs warmth—invite a friend over.', dayOffset: 10 },
  ],
  1: [
    { title: 'Check in on January goals', type: 'task', tag: 'Review', note: 'Adjust one habit you started last month instead of dropping it.', dayOffset: 1 },
    { title: 'Plan a small gesture for someone', type: 'celebration', tag: 'Care', note: 'Handwritten note, playlist, or homemade dinner.', dayOffset: 5 },
    { title: 'Declutter one drawer or shelf', type: 'task', tag: 'Home', note: '15 minutes is enough to breathe fresh space into a room.', dayOffset: 7 },
    { title: 'Start a weekend reading sprint', type: 'other', tag: 'Culture', note: 'Pick a book ahead of spring book fairs.', dayOffset: 9 },
  ],
  2: [
    { title: 'Spring wardrobe & desk reset', type: 'task', tag: 'Home', note: 'Swap heavy layers and clear paper clutter.', dayOffset: 2 },
    { title: 'First sunny park walk', type: 'event', tag: 'Outdoors', note: 'Block an hour outside during brighter afternoons.', dayOffset: 4 },
    { title: 'Map spring projects', type: 'task', tag: 'Work', note: 'Break one creative idea into a 5-day task.', dayOffset: 6 },
    { title: 'Equinox gratitude entry', type: 'other', tag: 'Diary', note: 'Write down 3 moments that feel ready to bloom.', dayOffset: 8 },
  ],
  3: [
    { title: 'Buy a book or rose for Sant Jordi', type: 'celebration', tag: 'Culture', note: 'Celebrate World Book Day with a quiet reading hour.', dayOffset: 2 },
    { title: 'Plant herbs or repot houseplants', type: 'task', tag: 'Nature', note: 'Basil, mint, or lavender love April light.', dayOffset: 4 },
    { title: 'Spring bike tune-up', type: 'task', tag: 'Mobility', note: 'Check brakes and tyres before warmer weekends.', dayOffset: 6 },
    { title: 'Weekend getaway sketch', type: 'event', tag: 'Travel', note: 'Pick one nearby town or trail to visit this month.', dayOffset: 9 },
  ],
  4: [
    { title: 'Plan a late-spring picnic', type: 'celebration', tag: 'Outdoors', note: 'Bring seasonal fruit and zero screens.', dayOffset: 2 },
    { title: 'Visit a local museum', type: 'event', tag: 'Culture', note: 'Check free open nights around May 18.', dayOffset: 5 },
    { title: 'Mid-year budget & subscriptions audit', type: 'task', tag: 'Finance', note: 'Cancel unused services before summer.', dayOffset: 7 },
    { title: 'Sunset walk with no phone', type: 'other', tag: 'Calm', note: 'Even 30 minutes resets your sleep rhythm.', dayOffset: 8 },
  ],
  5: [
    { title: 'Solstice evening with friends', type: 'celebration', tag: 'Summer', note: 'Mark the longest daylight of the year together.', dayOffset: 2 },
    { title: 'Organize summer travel docs', type: 'task', tag: 'Travel', note: 'Tickets, checklists, and packing notes inside one event.', dayOffset: 4 },
    { title: 'Make a summer music playlist', type: 'other', tag: 'Culture', note: 'Collect songs for long trips and warm evenings.', dayOffset: 6 },
    { title: 'Schedule half-day summer deep work', type: 'event', tag: 'Focus', note: 'Protect mornings when energy is highest.', dayOffset: 8 },
  ],
  6: [
    { title: 'Beach or mountain day trip', type: 'event', tag: 'Outdoors', note: 'Pack water, shade, and a paper map.', dayOffset: 1 },
    { title: 'Screen-free creative afternoon', type: 'other', tag: 'Calm', note: 'Sketch, cook something new, or write longhand.', dayOffset: 3 },
    { title: 'Catch up with someone far away', type: 'event', tag: 'Social', note: 'Schedule a 20-minute voice call you kept postponing.', dayOffset: 6 },
    { title: 'Summer photo diary backup', type: 'task', tag: 'Memories', note: 'Save favourite photos and caption them while fresh.', dayOffset: 8 },
  ],
  7: [
    { title: 'Watch a meteor shower or night sky', type: 'celebration', tag: 'Astronomy', note: 'August clear skies make great slow nights.', dayOffset: 2 },
    { title: 'Restock autumn desk & stationery', type: 'task', tag: 'Prep', note: 'Prepare notebooks and calendars before September rush.', dayOffset: 5 },
    { title: 'Try a fusion recipe at home', type: 'other', tag: 'Kitchen', note: 'Experiment with spices, vegetables, or wok dishes.', dayOffset: 7 },
    { title: 'Slow morning coffee with no meetings', type: 'event', tag: 'Rest', note: 'Protect one quiet morning before autumn starts.', dayOffset: 9 },
  ],
  8: [
    { title: 'Autumn routine reset', type: 'task', tag: 'Habits', note: 'Choose 2 simple daily habits for the new term.', dayOffset: 1 },
    { title: 'Organize study or project milestones', type: 'task', tag: 'Planning', note: 'Map weekly deadlines using multi-day tasks.', dayOffset: 3 },
    { title: 'First library or bookshop visit', type: 'event', tag: 'Reading', note: 'Reserve autumn reads and set a cozy reading slot.', dayOffset: 5 },
    { title: 'Family dinner & calendar sync', type: 'celebration', tag: 'Home', note: 'Align upcoming birthdays and autumn holidays.', dayOffset: 7 },
  ],
  9: [
    { title: 'Long-form focus sprint', type: 'event', tag: 'Focus', note: 'Block 50 minutes in Lavender Focus with calm noise.', dayOffset: 1 },
    { title: 'Mental health check-in walk', type: 'other', tag: 'Wellbeing', note: 'Notice sleep and mood trends in Lavender Diary.', dayOffset: 4 },
    { title: 'Prep winter coat & home textiles', type: 'task', tag: 'Home', note: 'Air warm blankets and check rainy-day gear.', dayOffset: 6 },
    { title: 'Autumn forest or harvest fair trip', type: 'event', tag: 'Outdoors', note: 'Capture peak golden leaves before November rain.', dayOffset: 8 },
  ],
  10: [
    { title: 'Write a 3-line gratitude reflection', type: 'other', tag: 'Diary', note: 'Record one good thing, one lesson, and one hope.', dayOffset: 1 },
    { title: 'Plan thoughtful year-end gifts', type: 'task', tag: 'Care', note: 'Use checklists inside events to keep gift ideas calm.', dayOffset: 3 },
    { title: 'Declutter inbox & browser tabs', type: 'task', tag: 'Digital', note: 'Close the year lighter with one 30-minute cleanup.', dayOffset: 5 },
    { title: 'Bake or cook a comfort meal', type: 'celebration', tag: 'Home', note: 'Share warmth with family or neighbours on cold nights.', dayOffset: 7 },
  ],
  11: [
    { title: 'Year-in-review afternoon', type: 'other', tag: 'Reflection', note: 'Read past diary highlights and celebrate small wins.', dayOffset: 1 },
    { title: 'Export annual .json & .ics backup', type: 'task', tag: 'Archive', note: 'Keep a clean copy of the entire year on your drive.', dayOffset: 3 },
    { title: 'Invite loved ones for year-end dinner', type: 'celebration', tag: 'Social', note: 'Confirm menu, time, and music in one event note.', dayOffset: 5 },
    { title: 'Choose next year’s first quiet week', type: 'event', tag: 'Intentions', note: 'Leave breathing room in January before meetings fill it.', dayOffset: 8 },
  ],
};

export const getMonthlySuggestions = (monthIndex: number): MonthlySuggestion[] =>
  MONTHLY_SUGGESTIONS[((monthIndex % 12) + 12) % 12] || MONTHLY_SUGGESTIONS[0];
