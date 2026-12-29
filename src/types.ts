export type PageRoute = 'desk' | 'notes' | 'log' | 'rituals';

export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

export type PaperRuling = 'ruled' | 'dotgrid' | 'blank';

export type NoteSubject = 'Lectures' | 'Reading' | 'Summaries' | 'Ideas' | 'General';

export type ThemeMode = 'daylight' | 'lamp';

export interface StudyTask {
  id: string;
  title: string;
  subject: NoteSubject;
  targetSessions: number;
  completedSessions: number;
  done: boolean;
  createdAt: string;
}

export interface StudyNote {
  id: string;
  title: string;
  subject: NoteSubject;
  body: string;
  ruling: PaperRuling;
  bookmarked: boolean;
  updatedAt: string;
  createdAt: string;
}

export interface StudySession {
  id: string;
  taskTitle: string;
  subject: NoteSubject;
  durationMinutes: number;
  mode: TimerMode;
  completedAt: string;
  reflection: string;
}

export interface TimerPreferences {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
  dailyGoalMinutes: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  soundChime: boolean;
  theme: ThemeMode;
}

export interface SoundLevels {
  rain: number;
  brownNoise: number;
  clockTick: number;
  wind: number;
  muted: boolean;
}

export interface StudyRhythmPreset {
  id: string;
  name: string;
  subtitle: string;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
  bestFor: string;
}

export interface DailyTotal {
  dateIso: string;
  label: string;
  minutes: number;
  sessions: number;
}

export interface SessionStats {
  todaySessions: number;
  todayMinutes: number;
  streakDays: number;
  weekMinutes: number;
  weekSessions: number;
  activeDaysThisWeek: number;
  dailyTotals: DailyTotal[];
}

export interface DeskStore {
  tasks: StudyTask[];
  activeTaskId: string | null;
  scratchpad: string;
  notes: StudyNote[];
  sessions: StudySession[];
  preferences: TimerPreferences;
  soundLevels: SoundLevels;
}
