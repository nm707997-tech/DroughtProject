import type {
  DailyTotal,
  NoteSubject,
  SessionStats,
  StudyNote,
  StudySession,
  TimerMode,
  TimerPreferences,
} from '../types';

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

export function getModeDurationSeconds(mode: TimerMode, preferences: TimerPreferences): number {
  if (mode === 'focus') return Math.max(1, preferences.focusMinutes) * 60;
  if (mode === 'shortBreak') return Math.max(1, preferences.shortBreakMinutes) * 60;
  return Math.max(1, preferences.longBreakMinutes) * 60;
}

export function getProgressFraction(remainingSeconds: number, totalSeconds: number): number {
  if (totalSeconds <= 0) return 0;
  const clamped = Math.min(totalSeconds, Math.max(0, remainingSeconds));
  return (totalSeconds - clamped) / totalSeconds;
}

export function getNextTimerMode(
  currentMode: TimerMode,
  completedFocusCount: number,
  longBreakInterval: number
): TimerMode {
  if (currentMode === 'focus') {
    const safeInterval = Math.max(2, longBreakInterval);
    if (completedFocusCount > 0 && completedFocusCount % safeInterval === 0) {
      return 'longBreak';
    }
    return 'shortBreak';
  }
  return 'focus';
}

export function clampDurationMinutes(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function toLocalDateKey(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString.slice(0, 10);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWeekdayShort(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export function addDaysToKey(dateKey: string, delta: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, (d || 1) + delta);
  const ny = date.getFullYear();
  const nm = String(date.getMonth() + 1).padStart(2, '0');
  const nd = String(date.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function formatMinutesHuman(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function calculateSessionStats(sessions: StudySession[], todayKey: string): SessionStats {
  const focusSessions = sessions.filter((s) => s.mode === 'focus');
  const byDay = new Map<string, { minutes: number; sessions: number }>();

  for (const session of focusSessions) {
    const key = toLocalDateKey(session.completedAt);
    const existing = byDay.get(key) ?? { minutes: 0, sessions: 0 };
    existing.minutes += session.durationMinutes;
    existing.sessions += 1;
    byDay.set(key, existing);
  }

  const todayEntry = byDay.get(todayKey) ?? { minutes: 0, sessions: 0 };

  const dailyTotals: DailyTotal[] = [];
  let weekMinutes = 0;
  let weekSessions = 0;
  let activeDaysThisWeek = 0;

  for (let offset = -6; offset <= 0; offset += 1) {
    const key = addDaysToKey(todayKey, offset);
    const entry = byDay.get(key) ?? { minutes: 0, sessions: 0 };
    weekMinutes += entry.minutes;
    weekSessions += entry.sessions;
    if (entry.sessions > 0) activeDaysThisWeek += 1;
    dailyTotals.push({
      dateIso: key,
      label: offset === 0 ? 'Today' : getWeekdayShort(key),
      minutes: entry.minutes,
      sessions: entry.sessions,
    });
  }

  // Calculate consecutive study day streak ending today or yesterday
  let streakDays = 0;
  let cursor = byDay.has(todayKey) ? todayKey : addDaysToKey(todayKey, -1);
  while (byDay.has(cursor)) {
    streakDays += 1;
    cursor = addDaysToKey(cursor, -1);
  }

  return {
    todaySessions: todayEntry.sessions,
    todayMinutes: todayEntry.minutes,
    streakDays,
    weekMinutes,
    weekSessions,
    activeDaysThisWeek,
    dailyTotals,
  };
}

export function filterNotes(
  notes: StudyNote[],
  subject: NoteSubject | 'All',
  query: string,
  bookmarkedOnly: boolean
): StudyNote[] {
  const normalized = query.trim().toLowerCase();
  return [...notes]
    .filter((note) => {
      if (subject !== 'All' && note.subject !== subject) return false;
      if (bookmarkedOnly && !note.bookmarked) return false;
      if (!normalized) return true;
      return (
        note.title.toLowerCase().includes(normalized) ||
        note.body.toLowerCase().includes(normalized) ||
        note.subject.toLowerCase().includes(normalized)
      );
    })
    .sort((a, b) => {
      if (a.bookmarked !== b.bookmarked) return a.bookmarked ? -1 : 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
}

export function filterSessions(
  sessions: StudySession[],
  period: 'all' | 'today' | 'week',
  subject: NoteSubject | 'All',
  todayKey: string
): StudySession[] {
  const weekCutoff = addDaysToKey(todayKey, -6);
  return [...sessions]
    .filter((session) => {
      if (subject !== 'All' && session.subject !== subject) return false;
      const dayKey = toLocalDateKey(session.completedAt);
      if (period === 'today') return dayKey === todayKey;
      if (period === 'week') return dayKey >= weekCutoff && dayKey <= todayKey;
      return true;
    })
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
}

function escapeCsvCell(value: string | number): string {
  const raw = String(value);
  const formulaSafe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  const escaped = formulaSafe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildCsvExport(sessions: StudySession[]): string {
  const header = ['Date', 'Task', 'Subject', 'Mode', 'Duration (min)', 'Reflection'].join(',');
  const rows = sessions.map((s) =>
    [
      escapeCsvCell(toLocalDateKey(s.completedAt)),
      escapeCsvCell(s.taskTitle),
      escapeCsvCell(s.subject),
      escapeCsvCell(s.mode === 'focus' ? 'Focus' : s.mode === 'shortBreak' ? 'Short break' : 'Long break'),
      escapeCsvCell(s.durationMinutes),
      escapeCsvCell(s.reflection),
    ].join(',')
  );
  return [header, ...rows].join('\n');
}

export function formatReadableDate(isoString: string, todayKey?: string): string {
  const key = toLocalDateKey(isoString);
  if (todayKey) {
    if (key === todayKey) return 'Today';
    if (key === addDaysToKey(todayKey, -1)) return 'Yesterday';
  }
  const [y, m, d] = key.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
