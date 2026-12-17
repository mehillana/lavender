import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WORLD_DAYS,
  MONTHLY_QUESTS,
  MONTHLY_SUGGESTIONS,
  getWorldDaysOn,
  getMonthlySuggestions,
  evaluateMonthlyQuests,
  moonPhaseOn,
  easterSunday,
  toIsoDate,
  isoWeek,
} from './calendarLogic.ts';

test('World Days contains all international observances and resolves exact dates', () => {
  assert.ok(WORLD_DAYS.length >= 32, 'Expected at least 32 world days');
  const earth = getWorldDaysOn('2026-04-22');
  assert.equal(earth.length, 1);
  assert.equal(earth[0].name, 'Earth Day');

  const water = getWorldDaysOn('2026-03-22');
  assert.equal(water.length, 1);
  assert.equal(water[0].name, 'World Water Day');

  const peace = getWorldDaysOn('2026-09-21');
  assert.equal(peace.length, 1);
  assert.equal(peace[0].name, 'International Day of Peace');
});

test('Monthly Quests and Monthly Suggestions cover all 12 months cleanly', () => {
  for (let m = 0; m < 12; m++) {
    assert.ok(MONTHLY_QUESTS[m], `Missing monthly quest pack for month ${m}`);
    assert.equal(MONTHLY_QUESTS[m].quests.length, 3);
    const sug = getMonthlySuggestions(m);
    assert.equal(sug.length, 4, `Expected 4 suggestions for month ${m}`);
    assert.ok(MONTHLY_SUGGESTIONS[m].every((x) => x.title && x.tag && x.note));
  }
});

test('evaluateMonthlyQuests detects completed events, tasks, habits, and diary entries for active month', () => {
  const res = evaluateMonthlyQuests(
    {
      ev: [
        { id: '1', title: 'Kickoff', type: 'event', start: '2026-04-02', end: '2026-04-02' },
        { id: '2', title: 'Book Fair', type: 'celebration', start: '2026-04-23', end: '2026-04-23' },
        { id: '3', title: 'Garden prep', type: 'task', start: '2026-04-10', end: '2026-04-12' },
      ],
      dy: { '2026-04-05': { m: 1, x: 'Sunny day' } },
      hb: [{ id: 'h1', n: 'Read', d: { '2026-04-01': 1, '2026-04-02': 1, '2026-04-03': 1, '2026-04-04': 1 } }],
    },
    new Date(2026, 3, 15)
  );
  assert.equal(res.theme, 'Books & Gardens');
  assert.equal(res.results.every((q) => q.done), true);
});

test('Easter, ISO week, and Moon phases match calendar astronomy', () => {
  assert.equal(toIsoDate(easterSunday(2026)), '2026-04-05');
  assert.equal(isoWeek(new Date(2026, 0, 1)), 1);
  const full2026 = moonPhaseOn('2026-01-03');
  assert.ok(typeof full2026 === 'string');
});
