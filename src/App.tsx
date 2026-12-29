/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DeskPage } from './components/DeskPage';
import { LogPage } from './components/LogPage';
import { NotesPage } from './components/NotesPage';
import { RitualsPage } from './components/RitualsPage';
import { TopBar } from './components/TopBar';
import { createSeedDeskStore } from './data/seedData';
import type {
  DeskStore,
  NoteSubject,
  PageRoute,
  SoundLevels,
  StudyNote,
  StudyRhythmPreset,
  TimerMode,
  TimerPreferences,
} from './types';
import {
  calculateSessionStats,
  createId,
  formatClock,
  getModeDurationSeconds,
  getNextTimerMode,
  toLocalDateKey,
} from './utils/deskLogic';
import { soundDesk } from './utils/soundDesk';

const STORAGE_KEY = 'stilldesk.state.v1';

function loadInitialStore(): DeskStore {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedDeskStore();
    const parsed = JSON.parse(raw) as Partial<DeskStore>;
    const seed = createSeedDeskStore();
    return {
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : seed.tasks,
      activeTaskId: parsed.activeTaskId ?? seed.activeTaskId,
      scratchpad: typeof parsed.scratchpad === 'string' ? parsed.scratchpad : seed.scratchpad,
      notes: Array.isArray(parsed.notes) ? parsed.notes : seed.notes,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : seed.sessions,
      preferences: { ...seed.preferences, ...(parsed.preferences ?? {}) },
      soundLevels: { ...seed.soundLevels, ...(parsed.soundLevels ?? {}) },
    };
  } catch {
    return createSeedDeskStore();
  }
}

export default function App() {
  const [store, setStore] = useState<DeskStore>(loadInitialStore);
  const [activePage, setActivePage] = useState<PageRoute>('desk');
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(() => {
    const initial = loadInitialStore();
    return initial.notes[0]?.id ?? null;
  });

  const [mode, setMode] = useState<TimerMode>('focus');
  const [isRunning, setIsRunning] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    getModeDurationSeconds('focus', loadInitialStore().preferences)
  );
  const [sessionNotice, setSessionNotice] = useState('');

  const endTimestampRef = useRef<number | null>(null);
  const totalSeconds = getModeDurationSeconds(mode, store.preferences);
  const todayKey = toLocalDateKey(new Date().toISOString());

  const stats = useMemo(
    () => calculateSessionStats(store.sessions, todayKey),
    [store.sessions, todayKey]
  );

  // Persist desk state to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors
    }
  }, [store]);

  // Sync Evening Lamp / Daylight Paper theme on documentElement
  useEffect(() => {
    const root = document.documentElement;
    if (store.preferences.theme === 'lamp') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [store.preferences.theme]);

  // Keep ambient audio synced when user adjusts levels
  useEffect(() => {
    soundDesk.applyLevels(store.soundLevels, false);
  }, [store.soundLevels]);

  // Update browser tab title while timer runs
  useEffect(() => {
    if (isRunning) {
      const label = mode === 'focus' ? 'Focus' : 'Break';
      document.title = `${formatClock(remainingSeconds)} · ${label} — Stilldesk`;
    } else {
      document.title = 'Stilldesk — Minimal Focus Desk & Study Timer';
    }
  }, [isRunning, remainingSeconds, mode]);

  const showNotice = useCallback((message: string) => {
    setSessionNotice(message);
    window.setTimeout(() => {
      setSessionNotice((curr) => (curr === message ? '' : curr));
    }, 3500);
  }, []);

  const completeCurrentBlock = useCallback(
    (endedNaturally: boolean) => {
      setIsRunning(false);
      endTimestampRef.current = null;

      if (store.preferences.soundChime && endedNaturally) {
        soundDesk.playChime();
      }

      if (mode === 'focus') {
        const activeTask = store.tasks.find((t) => t.id === store.activeTaskId) ?? null;
        const durationMinutes = store.preferences.focusMinutes;
        const nextFocusCount = stats.todaySessions + 1;
        const nextMode = getNextTimerMode(
          'focus',
          nextFocusCount,
          store.preferences.longBreakInterval
        );

        setStore((prev) => ({
          ...prev,
          tasks: prev.tasks.map((task) =>
            task.id === prev.activeTaskId
              ? { ...task, completedSessions: task.completedSessions + 1 }
              : task
          ),
          sessions: [
            {
              id: createId('sess'),
              taskTitle: activeTask ? activeTask.title : 'Open focus session',
              subject: activeTask ? activeTask.subject : 'General',
              durationMinutes,
              mode: 'focus',
              completedAt: new Date().toISOString(),
              reflection: endedNaturally ? 'Completed full block.' : 'Logged from desk timer.',
            },
            ...prev.sessions,
          ],
        }));

        setMode(nextMode);
        const nextSecs = getModeDurationSeconds(nextMode, store.preferences);
        setRemainingSeconds(nextSecs);
        showNotice(
          `Logged ${durationMinutes} min focus session. Ready for ${nextMode === 'longBreak' ? 'a long break' : 'a short break'}.`
        );

        if (store.preferences.autoStartBreaks) {
          endTimestampRef.current = Date.now() + nextSecs * 1000;
          setIsRunning(true);
        }
      } else {
        setMode('focus');
        const nextSecs = getModeDurationSeconds('focus', store.preferences);
        setRemainingSeconds(nextSecs);
        showNotice('Break complete. Ready to return to your desk.');
        if (store.preferences.autoStartFocus) {
          endTimestampRef.current = Date.now() + nextSecs * 1000;
          setIsRunning(true);
        }
      }
    },
    [mode, store.activeTaskId, store.preferences, store.tasks, stats.todaySessions, showNotice]
  );

  // Drift-free timer interval
  useEffect(() => {
    if (!isRunning) return undefined;
    if (endTimestampRef.current === null) {
      endTimestampRef.current = Date.now() + remainingSeconds * 1000;
    }

    const timerId = window.setInterval(() => {
      if (endTimestampRef.current === null) return;
      const diff = Math.ceil((endTimestampRef.current - Date.now()) / 1000);
      if (diff <= 0) {
        setRemainingSeconds(0);
        completeCurrentBlock(true);
      } else {
        setRemainingSeconds(diff);
      }
    }, 250);

    return () => window.clearInterval(timerId);
  }, [isRunning, remainingSeconds, completeCurrentBlock]);

  const handleToggleRun = useCallback(() => {
    if (isRunning) {
      setIsRunning(false);
      endTimestampRef.current = null;
    } else {
      const startSecs = remainingSeconds > 0 ? remainingSeconds : totalSeconds;
      setRemainingSeconds(startSecs);
      endTimestampRef.current = Date.now() + startSecs * 1000;
      setIsRunning(true);
    }
  }, [isRunning, remainingSeconds, totalSeconds]);

  const handleModeChange = (nextMode: TimerMode) => {
    setIsRunning(false);
    endTimestampRef.current = null;
    setMode(nextMode);
    setRemainingSeconds(getModeDurationSeconds(nextMode, store.preferences));
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    endTimestampRef.current = null;
    setRemainingSeconds(getModeDurationSeconds(mode, store.preferences));
  };

  const handleNavigate = useCallback((page: PageRoute) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleTopBarAction = () => {
    if (activePage !== 'desk') {
      handleNavigate('desk');
      if (!isRunning) {
        const startSecs = remainingSeconds > 0 ? remainingSeconds : totalSeconds;
        setRemainingSeconds(startSecs);
        endTimestampRef.current = Date.now() + startSecs * 1000;
        setIsRunning(true);
      }
      return;
    }
    handleToggleRun();
  };

  const handleAddTask = (title: string, subject: NoteSubject, targetSessions: number) => {
    const newTask = {
      id: createId('task'),
      title,
      subject,
      targetSessions,
      completedSessions: 0,
      done: false,
      createdAt: new Date().toISOString(),
    };
    setStore((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
      activeTaskId: prev.activeTaskId ?? newTask.id,
    }));
  };

  const handleToggleTaskDone = (id: string) => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }));
  };

  const handleDeleteTask = (id: string) => {
    setStore((prev) => {
      const nextTasks = prev.tasks.filter((t) => t.id !== id);
      return {
        ...prev,
        tasks: nextTasks,
        activeTaskId:
          prev.activeTaskId === id ? (nextTasks.find((t) => !t.done)?.id ?? null) : prev.activeTaskId,
      };
    });
  };

  const handlePromoteScratchpadToNote = () => {
    const content = store.scratchpad.trim();
    if (!content) return;
    const firstLine = content.split('\n')[0].slice(0, 60);
    const now = new Date().toISOString();
    const note: StudyNote = {
      id: createId('note'),
      title: firstLine || 'Desk scratchpad note',
      subject: 'General',
      body: content,
      ruling: 'ruled',
      bookmarked: false,
      createdAt: now,
      updatedAt: now,
    };
    setStore((prev) => ({
      ...prev,
      scratchpad: '',
      notes: [note, ...prev.notes],
    }));
    setSelectedNoteId(note.id);
    handleNavigate('notes');
    showNotice('Scratchpad moved to your Study notebook.');
  };

  const handleCreateNote = () => {
    const now = new Date().toISOString();
    const note: StudyNote = {
      id: createId('note'),
      title: 'Untitled study page',
      subject: 'Lectures',
      body: '',
      ruling: 'ruled',
      bookmarked: false,
      createdAt: now,
      updatedAt: now,
    };
    setStore((prev) => ({
      ...prev,
      notes: [note, ...prev.notes],
    }));
    setSelectedNoteId(note.id);
  };

  const handleUpdateNote = (id: string, patch: Partial<StudyNote>) => {
    setStore((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n
      ),
    }));
  };

  const handleDeleteNote = (id: string) => {
    setStore((prev) => {
      const next = prev.notes.filter((n) => n.id !== id);
      if (selectedNoteId === id) {
        setSelectedNoteId(next[0]?.id ?? null);
      }
      return { ...prev, notes: next };
    });
  };

  const handleAddManualSession = (entry: {
    taskTitle: string;
    subject: NoteSubject;
    durationMinutes: number;
    reflection: string;
    dateKey: string;
  }) => {
    const newSession = {
      id: createId('sess'),
      taskTitle: entry.taskTitle,
      subject: entry.subject,
      durationMinutes: entry.durationMinutes,
      mode: 'focus' as const,
      completedAt: `${entry.dateKey}T12:00:00`,
      reflection: entry.reflection,
    };
    setStore((prev) => ({
      ...prev,
      sessions: [newSession, ...prev.sessions],
    }));
    showNotice(`Added ${entry.durationMinutes} min session to ledger.`);
  };

  const handleDeleteSession = (id: string) => {
    setStore((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== id),
    }));
  };

  const handleUpdatePreferences = (patch: Partial<TimerPreferences>) => {
    setStore((prev) => {
      const nextPrefs = { ...prev.preferences, ...patch };
      if (!isRunning) {
        if (
          (mode === 'focus' && patch.focusMinutes !== undefined) ||
          (mode === 'shortBreak' && patch.shortBreakMinutes !== undefined) ||
          (mode === 'longBreak' && patch.longBreakMinutes !== undefined)
        ) {
          setRemainingSeconds(getModeDurationSeconds(mode, nextPrefs));
        }
      }
      return { ...prev, preferences: nextPrefs };
    });
  };

  const handleApplyPreset = (preset: StudyRhythmPreset) => {
    setIsRunning(false);
    endTimestampRef.current = null;
    setStore((prev) => {
      const nextPrefs: TimerPreferences = {
        ...prev.preferences,
        focusMinutes: preset.focusMinutes,
        shortBreakMinutes: preset.shortBreakMinutes,
        longBreakMinutes: preset.longBreakMinutes,
        longBreakInterval: preset.longBreakInterval,
      };
      setRemainingSeconds(getModeDurationSeconds(mode, nextPrefs));
      return { ...prev, preferences: nextPrefs };
    });
  };

  const handleUpdateSoundLevels = (patch: Partial<SoundLevels>) => {
    setStore((prev) => {
      const nextLevels = { ...prev.soundLevels, ...patch };
      soundDesk.applyLevels(nextLevels, true);
      return { ...prev, soundLevels: nextLevels };
    });
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stilldesk-backup-${todayKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetAllData = () => {
    const seed = createSeedDeskStore();
    setIsRunning(false);
    endTimestampRef.current = null;
    setMode('focus');
    setStore(seed);
    setSelectedNoteId(seed.notes[0]?.id ?? null);
    setRemainingSeconds(getModeDurationSeconds('focus', seed.preferences));
    showNotice('Sample desk restored.');
  };

  const activeTask = store.tasks.find((t) => t.id === store.activeTaskId) ?? null;

  return (
    <div className="flex min-h-screen flex-col bg-desk text-ink transition-colors duration-200">
      <TopBar
        activePage={activePage}
        onNavigate={handleNavigate}
        isRunning={isRunning}
        mode={mode}
        onToggleTimerAction={handleTopBarAction}
      />

      {sessionNotice && (
        <div
          role="status"
          aria-live="polite"
          className="border-b border-rule bg-accent-wash px-4 py-2 text-center text-xs font-medium text-ink"
        >
          {sessionNotice}
        </div>
      )}

      <div className="flex-1">
        {activePage === 'desk' && (
          <DeskPage
            mode={mode}
            remainingSeconds={remainingSeconds}
            totalSeconds={totalSeconds}
            isRunning={isRunning}
            preferences={store.preferences}
            stats={stats}
            tasks={store.tasks}
            activeTaskId={store.activeTaskId}
            scratchpad={store.scratchpad}
            soundLevels={store.soundLevels}
            onModeChange={handleModeChange}
            onToggleRun={handleToggleRun}
            onReset={handleResetTimer}
            onCompleteEarly={() => completeCurrentBlock(false)}
            onAddTask={handleAddTask}
            onToggleTaskDone={handleToggleTaskDone}
            onSelectActiveTask={(id) => setStore((prev) => ({ ...prev, activeTaskId: id }))}
            onDeleteTask={handleDeleteTask}
            onScratchpadChange={(val) => setStore((prev) => ({ ...prev, scratchpad: val }))}
            onPromoteScratchpadToNote={handlePromoteScratchpadToNote}
            onToggleMute={() =>
              handleUpdateSoundLevels({ muted: !store.soundLevels.muted })
            }
            onOpenRituals={() => handleNavigate('rituals')}
          />
        )}

        {activePage === 'notes' && (
          <NotesPage
            notes={store.notes}
            selectedNoteId={selectedNoteId}
            activeTaskTitle={activeTask?.title ?? null}
            onSelectNote={setSelectedNoteId}
            onCreateNote={handleCreateNote}
            onUpdateNote={handleUpdateNote}
            onDeleteNote={handleDeleteNote}
          />
        )}

        {activePage === 'log' && (
          <LogPage
            sessions={store.sessions}
            stats={stats}
            onAddManualSession={handleAddManualSession}
            onDeleteSession={handleDeleteSession}
          />
        )}

        {activePage === 'rituals' && (
          <RitualsPage
            preferences={store.preferences}
            soundLevels={store.soundLevels}
            onApplyPreset={handleApplyPreset}
            onUpdatePreferences={handleUpdatePreferences}
            onUpdateSoundLevels={handleUpdateSoundLevels}
            onPreviewChime={() => soundDesk.playChime()}
            onExportBackup={handleExportBackup}
            onResetAllData={handleResetAllData}
          />
        )}
      </div>

      {/* Quiet minimal footer */}
      <footer className="mt-12 border-t border-rule bg-desk-deep/40">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-ink-subtle sm:px-6">
          <span className="font-serif text-sm text-ink-muted">Stilldesk</span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() =>
                handleUpdatePreferences({
                  theme: store.preferences.theme === 'daylight' ? 'lamp' : 'daylight',
                })
              }
              className="cursor-pointer hover:text-ink transition-colors"
            >
              {store.preferences.theme === 'daylight' ? 'Switch to evening lamp' : 'Switch to daylight paper'}
            </button>
            <span aria-hidden="true">·</span>
            <span>Saved locally on this device</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
