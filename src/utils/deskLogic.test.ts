import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCsvExport,
  calculateSessionStats,
  clampDurationMinutes,
  countWords,
  filterNotes,
  filterSessions,
  formatClock,
  formatMinutesHuman,
  getNextTimerMode,
  getProgressFraction,
} from './deskLogic';
import type { StudyNote, StudySession } from '../types';

test('formatClock handles standard and hour-long durations', () => {
  assert.equal(formatClock(1500), '25:00');
  assert.equal(formatClock(65), '01:05');
  assert.equal(formatClock(0), '00:00');
  assert.equal(formatClock(-12), '00:00');
  assert.equal(formatClock(3661), '1:01:01');
});

test('getProgressFraction clamps properly and avoids divide by zero', () => {
  assert.equal(getProgressFraction(1500, 1500), 0);
  assert.equal(getProgressFraction(750, 1500), 0.5);
  assert.equal(getProgressFraction(0, 1500), 1);
  assert.equal(getProgressFraction(0, 0), 0);
  assert.equal(getProgressFraction(2000, 1500), 0);
});

test('getNextTimerMode rotates focus -> short break -> long break on interval', () => {
  assert.equal(getNextTimerMode('focus', 1, 4), 'shortBreak');
  assert.equal(getNextTimerMode('focus', 3, 4), 'shortBreak');
  assert.equal(getNextTimerMode('focus', 4, 4), 'longBreak');
  assert.equal(getNextTimerMode('shortBreak', 1, 4), 'focus');
  assert.equal(getNextTimerMode('longBreak', 4, 4), 'focus');
});

test('clampDurationMinutes bounds input cleanly', () => {
  assert.equal(clampDurationMinutes(25.4, 1, 120), 25);
  assert.equal(clampDurationMinutes(0, 1, 120), 1);
  assert.equal(clampDurationMinutes(200, 1, 120), 120);
  assert.equal(clampDurationMinutes(Number.NaN, 5, 60), 5);
});

test('calculateSessionStats computes today totals, weekly window, and streak', () => {
  const sessions: StudySession[] = [
    {
      id: '1',
      taskTitle: 'A',
      subject: 'Reading',
      durationMinutes: 25,
      mode: 'focus',
      completedAt: '2026-12-28T10:00:00',
      reflection: '',
    },
    {
      id: '2',
      taskTitle: 'B',
      subject: 'Reading',
      durationMinutes: 5,
      mode: 'shortBreak',
      completedAt: '2026-12-28T10:30:00',
      reflection: '',
    },
    {
      id: '3',
      taskTitle: 'C',
      subject: 'Lectures',
      durationMinutes: 50,
      mode: 'focus',
      completedAt: '2026-12-27T15:00:00',
      reflection: '',
    },
    {
      id: '4',
      taskTitle: 'D',
      subject: 'Ideas',
      durationMinutes: 25,
      mode: 'focus',
      completedAt: '2026-12-26T09:00:00',
      reflection: '',
    },
    {
      id: '5',
      taskTitle: 'Old',
      subject: 'Ideas',
      durationMinutes: 30,
      mode: 'focus',
      completedAt: '2026-12-10T09:00:00',
      reflection: '',
    },
  ];
  const stats = calculateSessionStats(sessions, '2026-12-28');
  assert.equal(stats.todaySessions, 1);
  assert.equal(stats.todayMinutes, 25);
  assert.equal(stats.streakDays, 3);
  assert.equal(stats.weekSessions, 3);
  assert.equal(stats.weekMinutes, 100);
  assert.equal(stats.activeDaysThisWeek, 3);
  assert.equal(stats.dailyTotals.length, 7);
});

test('filterNotes sorts bookmarks first and filters by subject and query', () => {
  const notes: StudyNote[] = [
    {
      id: 'n1',
      title: 'Thermodynamics Overview',
      subject: 'Lectures',
      body: 'Entropy increases in isolated systems.',
      ruling: 'ruled',
      bookmarked: false,
      createdAt: '2026-12-27T10:00:00',
      updatedAt: '2026-12-28T12:00:00',
    },
    {
      id: 'n2',
      title: 'Reading Outline',
      subject: 'Reading',
      body: 'Notes on chapter three.',
      ruling: 'dotgrid',
      bookmarked: true,
      createdAt: '2026-12-25T10:00:00',
      updatedAt: '2026-12-25T10:00:00',
    },
  ];
  const all = filterNotes(notes, 'All', '', false);
  assert.equal(all[0].id, 'n2');

  const filtered = filterNotes(notes, 'Lectures', 'entropy', false);
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 'n1');

  const pinned = filterNotes(notes, 'All', '', true);
  assert.equal(pinned.length, 1);
  assert.equal(pinned[0].id, 'n2');
});

test('filterSessions respects period and subject filters', () => {
  const sessions: StudySession[] = [
    { id: '1', taskTitle: 'T1', subject: 'Reading', durationMinutes: 25, mode: 'focus', completedAt: '2026-12-28T09:00:00', reflection: '' },
    { id: '2', taskTitle: 'T2', subject: 'Lectures', durationMinutes: 45, mode: 'focus', completedAt: '2026-12-24T09:00:00', reflection: '' },
    { id: '3', taskTitle: 'T3', subject: 'Reading', durationMinutes: 25, mode: 'focus', completedAt: '2026-12-01T09:00:00', reflection: '' },
  ];
  assert.equal(filterSessions(sessions, 'today', 'All', '2026-12-28').length, 1);
  assert.equal(filterSessions(sessions, 'week', 'All', '2026-12-28').length, 2);
  assert.equal(filterSessions(sessions, 'all', 'Reading', '2026-12-28').length, 2);
});

test('buildCsvExport escapes quotes and guards formula injection', () => {
  const csv = buildCsvExport([
    {
      id: '1',
      taskTitle: '=SUM(A1:A2)',
      subject: 'Reading',
      durationMinutes: 25,
      mode: 'focus',
      completedAt: '2026-12-28T09:00:00',
      reflection: 'Said "stay steady"',
    },
  ]);
  const lines = csv.split('\n');
  assert.equal(lines.length, 2);
  assert.ok(lines[1].includes(`"'=SUM(A1:A2)"`));
  assert.ok(lines[1].includes(`"Said ""stay steady"""`));
});

test('formatMinutesHuman and countWords handle edge cases', () => {
  assert.equal(formatMinutesHuman(0), '0m');
  assert.equal(formatMinutesHuman(45), '45m');
  assert.equal(formatMinutesHuman(60), '1h');
  assert.equal(formatMinutesHuman(135), '2h 15m');
  assert.equal(countWords('   '), 0);
  assert.equal(countWords('One   two\nthree'), 3);
});
