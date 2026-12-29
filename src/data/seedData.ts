import type { DeskStore, NoteSubject, StudyRhythmPreset } from '../types';
import { addDaysToKey, toLocalDateKey } from '../utils/deskLogic';

export const NOTE_SUBJECTS: NoteSubject[] = [
  'Lectures',
  'Reading',
  'Summaries',
  'Ideas',
  'General',
];

export const RHYTHM_PRESETS: StudyRhythmPreset[] = [
  {
    id: 'classic',
    name: 'Classic Pomodoro',
    subtitle: '25 / 5 / 15',
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    longBreakInterval: 4,
    bestFor: 'Problem sets, flashcards, and getting started without resistance.',
  },
  {
    id: 'deep-reading',
    name: 'Deep Reading',
    subtitle: '50 / 10 / 20',
    focusMinutes: 50,
    shortBreakMinutes: 10,
    longBreakMinutes: 20,
    longBreakInterval: 3,
    bestFor: 'Dense textbooks, research papers, and uninterrupted essay drafting.',
  },
  {
    id: 'exam-block',
    name: 'Exam Block',
    subtitle: '45 / 15 / 25',
    focusMinutes: 45,
    shortBreakMinutes: 15,
    longBreakMinutes: 25,
    longBreakInterval: 3,
    bestFor: 'Timed practice questions paired with generous review intervals.',
  },
  {
    id: 'gentle-sprint',
    name: 'Gentle Sprint',
    subtitle: '15 / 3 / 10',
    focusMinutes: 15,
    shortBreakMinutes: 3,
    longBreakMinutes: 10,
    longBreakInterval: 4,
    bestFor: 'Low-energy evenings or clearing small administrative study tasks.',
  },
];

function makeIso(daysOffset: number, timeStr: string): string {
  const todayKey = toLocalDateKey(new Date().toISOString());
  const dateKey = addDaysToKey(todayKey, daysOffset);
  return `${dateKey}T${timeStr}`;
}

export function createSeedDeskStore(): DeskStore {
  return {
    activeTaskId: 'task-1',
    scratchpad: 'Look up citation for Miller (1956) working memory paper.\nConfirm Thursday lab partner notes before 18:00.',
    tasks: [
      {
        id: 'task-1',
        title: 'Read Cognitive Load chapter 4',
        subject: 'Reading',
        targetSessions: 3,
        completedSessions: 1,
        done: false,
        createdAt: makeIso(0, '08:15:00'),
      },
      {
        id: 'task-2',
        title: 'Outline seminar literature summary',
        subject: 'Summaries',
        targetSessions: 2,
        completedSessions: 0,
        done: false,
        createdAt: makeIso(0, '08:20:00'),
      },
      {
        id: 'task-3',
        title: 'Practice calculus integration set B',
        subject: 'Lectures',
        targetSessions: 2,
        completedSessions: 2,
        done: true,
        createdAt: makeIso(-1, '14:00:00'),
      },
      {
        id: 'task-4',
        title: 'Review spaced-repetition cards',
        subject: 'General',
        targetSessions: 1,
        completedSessions: 0,
        done: false,
        createdAt: makeIso(-1, '16:10:00'),
      },
    ],
    notes: [
      {
        id: 'note-1',
        title: 'Cognitive Load & Working Memory',
        subject: 'Reading',
        ruling: 'ruled',
        bookmarked: true,
        createdAt: makeIso(-1, '10:30:00'),
        updatedAt: makeIso(0, '09:42:00'),
        body: `Key distinction between intrinsic, extraneous, and germane load:

1. Intrinsic load rises with the natural complexity of the material and how elements interact.
2. Extraneous load comes from poor presentation or split attention — quiet layouts reduce this immediately.
3. Germane load is the productive effort used to build durable mental schemas.

Study takeaway:
- Sketch diagrams on a separate sheet before memorizing definitions.
- Close unrelated browser tabs before opening the timer.`,
      },
      {
        id: 'note-2',
        title: 'Lecture 07 — Attention Restoration',
        subject: 'Lectures',
        ruling: 'dotgrid',
        bookmarked: false,
        createdAt: makeIso(-2, '14:15:00'),
        updatedAt: makeIso(-2, '15:05:00'),
        body: `Directed attention fatigues over sustained problem solving. Short breaks work best when they offer gentle disengagement rather than high-stimulation feeds.

Effective 5-minute break habits:
- Step away from the screen and look out a window.
- Refill water or stretch shoulders.
- Leave one written line on the desk indicating the next action.`,
      },
      {
        id: 'note-3',
        title: 'Paper Margin Summary — Week 12',
        subject: 'Summaries',
        ruling: 'blank',
        bookmarked: false,
        createdAt: makeIso(-4, '19:00:00'),
        updatedAt: makeIso(-3, '11:20:00'),
        body: `Three threads to connect in next week's draft:
- Why handwritten outlines improve recall on synthesis questions.
- Role of predictable study rituals in reducing start friction.
- Comparing 25-minute intervals against 50-minute deep reading blocks.`,
      },
      {
        id: 'note-4',
        title: 'Quiet Reading List for Winter Break',
        subject: 'Ideas',
        ruling: 'ruled',
        bookmarked: false,
        createdAt: makeIso(-5, '20:10:00'),
        updatedAt: makeIso(-5, '20:25:00'),
        body: `- A Field Guide to Getting Lost — chapters 1 to 3
- The Art of Plain Thinking — section on note cards
- Design of Everyday Things — revisit affordances and constraints`,
      },
    ],
    sessions: [
      {
        id: 'sess-1',
        taskTitle: 'Read Cognitive Load chapter 4',
        subject: 'Reading',
        durationMinutes: 25,
        mode: 'focus',
        completedAt: makeIso(0, '09:30:00'),
        reflection: 'Finished first half without switching windows.',
      },
      {
        id: 'sess-2',
        taskTitle: 'Practice calculus integration set B',
        subject: 'Lectures',
        durationMinutes: 50,
        mode: 'focus',
        completedAt: makeIso(-1, '15:10:00'),
        reflection: 'Trigonometric substitutions clicked after example four.',
      },
      {
        id: 'sess-3',
        taskTitle: 'Outline seminar literature summary',
        subject: 'Summaries',
        durationMinutes: 25,
        mode: 'focus',
        completedAt: makeIso(-1, '10:45:00'),
        reflection: 'Grouped six sources into two contrasting arguments.',
      },
      {
        id: 'sess-4',
        taskTitle: 'Lecture 07 reading preparation',
        subject: 'Lectures',
        durationMinutes: 45,
        mode: 'focus',
        completedAt: makeIso(-2, '13:30:00'),
        reflection: 'Marked three passages to revisit during review.',
      },
      {
        id: 'sess-5',
        taskTitle: 'Paper margin synthesis notes',
        subject: 'Summaries',
        durationMinutes: 50,
        mode: 'focus',
        completedAt: makeIso(-3, '11:15:00'),
        reflection: 'Clearer thesis statement drafted on index card.',
      },
      {
        id: 'sess-6',
        taskTitle: 'Evening textbook review',
        subject: 'Reading',
        durationMinutes: 25,
        mode: 'focus',
        completedAt: makeIso(-5, '19:40:00'),
        reflection: 'Short session after dinner; steady pace.',
      },
      {
        id: 'sess-7',
        taskTitle: 'Weekly card deck cleanup',
        subject: 'General',
        durationMinutes: 30,
        mode: 'focus',
        completedAt: makeIso(-6, '16:20:00'),
        reflection: 'Archived mastered terminology cards.',
      },
    ],
    preferences: {
      focusMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      longBreakInterval: 4,
      dailyGoalMinutes: 120,
      autoStartBreaks: false,
      autoStartFocus: false,
      soundChime: true,
      theme: 'daylight',
    },
    soundLevels: {
      rain: 0.25,
      brownNoise: 0.15,
      clockTick: 0,
      wind: 0,
      muted: true,
    },
  };
}
