import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { NOTE_SUBJECTS } from '../data/seedData';
import type {
  NoteSubject,
  SessionStats,
  SoundLevels,
  StudyTask,
  TimerMode,
  TimerPreferences,
} from '../types';
import { formatMinutesHuman } from '../utils/deskLogic';
import { DeskClockDial } from './DeskClockDial';

interface DeskPageProps {
  mode: TimerMode;
  remainingSeconds: number;
  totalSeconds: number;
  isRunning: boolean;
  preferences: TimerPreferences;
  stats: SessionStats;
  tasks: StudyTask[];
  activeTaskId: string | null;
  scratchpad: string;
  soundLevels: SoundLevels;
  onModeChange: (mode: TimerMode) => void;
  onToggleRun: () => void;
  onReset: () => void;
  onCompleteEarly: () => void;
  onAddTask: (title: string, subject: NoteSubject, targetSessions: number) => void;
  onToggleTaskDone: (id: string) => void;
  onSelectActiveTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onScratchpadChange: (value: string) => void;
  onPromoteScratchpadToNote: () => void;
  onToggleMute: () => void;
  onOpenRituals: () => void;
}

export function DeskPage({
  mode,
  remainingSeconds,
  totalSeconds,
  isRunning,
  preferences,
  stats,
  tasks,
  activeTaskId,
  scratchpad,
  soundLevels,
  onModeChange,
  onToggleRun,
  onReset,
  onCompleteEarly,
  onAddTask,
  onToggleTaskDone,
  onSelectActiveTask,
  onDeleteTask,
  onScratchpadChange,
  onPromoteScratchpadToNote,
  onToggleMute,
  onOpenRituals,
}: DeskPageProps) {
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState<NoteSubject>('Reading');
  const [newTarget, setNewTarget] = useState(2);
  const [formError, setFormError] = useState('');

  const activeTask = tasks.find((t) => t.id === activeTaskId) ?? null;
  const openTasks = tasks.filter((t) => !t.done);
  const doneTasks = tasks.filter((t) => t.done);
  const goalFraction = Math.min(
    1,
    preferences.dailyGoalMinutes > 0 ? stats.todayMinutes / preferences.dailyGoalMinutes : 0
  );

  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTitle.trim();
    if (!cleaned) {
      setFormError('Write a brief task title before adding it to your desk.');
      return;
    }
    onAddTask(cleaned, newSubject, newTarget);
    setNewTitle('');
    setNewTarget(2);
    setFormError('');
  };

  const todayDisplay = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <main className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-6 lg:py-7">
      {/* Quiet desk dateline */}
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-rule pb-3.5">
        <div>
          <h1 className="font-serif text-2xl font-medium tracking-tight text-ink sm:text-3xl headline-balance">
            Focus desk
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {todayDisplay}
            <span aria-hidden="true" className="mx-2">·</span>
            <span>One task at a time</span>
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-ink-muted">
          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm py-1 text-ink-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap shrink-0"
            aria-label={soundLevels.muted ? 'Unmute ambient sound' : 'Mute ambient sound'}
          >
            {soundLevels.muted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4 text-accent" aria-hidden="true" />
            )}
            <span>{soundLevels.muted ? 'Sound off' : 'Sound on'}</span>
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onOpenRituals}
            className="cursor-pointer rounded-sm py-1 text-ink-muted underline decoration-rule underline-offset-4 transition-colors hover:text-ink hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap shrink-0"
          >
            Adjust rhythm
          </button>
        </div>
      </div>

      {/* Main asymmetric two-column desk workspace */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Dominant focal anchor: Desk Clock Sheet */}
        <section
          aria-label="Study timer"
          className="paper-sheet flex flex-col justify-between rounded-lg p-5 sm:p-7 lg:col-span-7"
        >
          {/* Mode segmented selector */}
          <div className="flex justify-center">
            <div
              role="tablist"
              aria-label="Timer mode"
              className="inline-flex flex-wrap items-center justify-center gap-1 rounded-md border border-rule-soft bg-paper-muted p-1"
            >
              {[
                { id: 'focus' as TimerMode, label: `Focus ${preferences.focusMinutes}` },
                { id: 'shortBreak' as TimerMode, label: `Short break ${preferences.shortBreakMinutes}` },
                { id: 'longBreak' as TimerMode, label: `Long break ${preferences.longBreakMinutes}` },
              ].map((tab) => {
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onModeChange(tab.id)}
                    className={`cursor-pointer rounded px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      active
                        ? 'bg-paper text-ink shadow-xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Clock dial */}
          <div className="my-5">
            <DeskClockDial
              mode={mode}
              remainingSeconds={remainingSeconds}
              totalSeconds={totalSeconds}
              isRunning={isRunning}
              cycleIndex={stats.todaySessions}
              longBreakInterval={preferences.longBreakInterval}
            />
          </div>

          {/* Currently studying anchor */}
          <div className="border-t border-rule-soft pt-5 text-center">
            <p className="text-xs text-ink-subtle">Currently studying</p>
            <p className="mt-1 font-serif text-lg font-medium text-ink">
              {activeTask ? activeTask.title : 'Open focus session (select a task card)'}
            </p>
            {activeTask && (
              <p className="mt-0.5 text-xs text-ink-muted tabular-figures">
                {activeTask.subject}
                <span aria-hidden="true" className="mx-1.5">·</span>
                {activeTask.completedSessions} of {activeTask.targetSessions} sessions done
              </p>
            )}

            {/* Primary controls */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onToggleRun}
                className="inline-flex min-w-[138px] cursor-pointer items-center justify-center gap-2 rounded-md bg-accent px-6 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper whitespace-nowrap shrink-0"
              >
                {isRunning ? (
                  <>
                    <Pause className="h-4 w-4" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>Start</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onReset}
                aria-label="Reset timer"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-rule bg-paper px-4 py-2.5 text-sm font-medium text-ink-muted transition-colors hover:bg-paper-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={onCompleteEarly}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-rule bg-paper px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-accent-wash hover:border-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap shrink-0"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>{mode === 'focus' ? 'Complete session' : 'End break'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Right companion column: Index Card Queue + Margin Scratchpad */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* Index card stack: Today's Study Queue */}
          <section
            aria-label="Study task queue"
            className="paper-stack flex flex-1 flex-col rounded-lg p-6"
          >
            <div className="flex items-baseline justify-between border-b border-rule pb-3">
              <h2 className="font-serif text-lg font-medium text-ink">
                Index queue
              </h2>
              <span className="text-xs text-ink-muted tabular-figures">
                {openTasks.length} remaining
                <span aria-hidden="true" className="mx-1.5">·</span>
                {doneTasks.length} done
              </span>
            </div>

            <ul className="mt-2 divide-y divide-rule-soft">
              {tasks.length === 0 ? (
                <li className="py-6 text-center text-sm text-ink-muted">
                  Your desk is clear. Add a study task below to begin.
                </li>
              ) : (
                tasks.map((task) => {
                  const isActive = task.id === activeTaskId;
                  return (
                    <li
                      key={task.id}
                      className={`group flex items-start gap-3 py-3 transition-colors ${
                        isActive ? 'bg-accent-wash/50 -mx-3 px-3 rounded-md' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleTaskDone(task.id)}
                        aria-label={task.done ? `Mark "${task.title}" incomplete` : `Mark "${task.title}" done`}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-sm border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                          task.done
                            ? 'border-accent bg-accent text-accent-ink'
                            : 'border-ink-subtle/60 bg-paper hover:border-accent'
                        }`}
                      >
                        {task.done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectActiveTask(task.id)}
                        className="min-w-0 flex-1 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
                      >
                        <p
                          className={`text-sm leading-snug ${
                            task.done
                              ? 'text-ink-subtle line-through'
                              : isActive
                                ? 'font-semibold text-ink'
                                : 'text-ink'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-subtle tabular-figures">
                          {task.subject}
                          <span aria-hidden="true" className="mx-1.5">·</span>
                          {task.completedSessions}/{task.targetSessions} sessions
                          {isActive && !task.done && (
                            <>
                              <span aria-hidden="true" className="mx-1.5">·</span>
                              <span className="font-medium text-accent">Active</span>
                            </>
                          )}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteTask(task.id)}
                        aria-label={`Delete task "${task.title}"`}
                        className="cursor-pointer rounded-sm p-1 text-ink-subtle opacity-70 transition-colors hover:bg-danger-wash hover:text-danger hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })
              )}
            </ul>

            {/* Add task form */}
            <form onSubmit={handleTaskSubmit} className="mt-auto border-t border-rule pt-4" noValidate>
              <label htmlFor="new-task-title" className="sr-only">
                New study task title
              </label>
              <input
                id="new-task-title"
                type="text"
                value={newTitle}
                onChange={(e) => {
                  setNewTitle(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder="Add a task to your desk..."
                className="w-full rounded-md border border-rule bg-desk/50 px-3 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:bg-paper focus:outline-none"
              />
              {formError && (
                <p role="alert" className="mt-1.5 text-xs text-danger">
                  {formError}
                </p>
              )}
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <label htmlFor="new-task-subject" className="sr-only">
                    Task subject
                  </label>
                  <select
                    id="new-task-subject"
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value as NoteSubject)}
                    className="cursor-pointer rounded-md border border-rule bg-paper px-2 py-1.5 text-xs text-ink focus:border-accent focus:outline-none"
                  >
                    {NOTE_SUBJECTS.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>

                  <label htmlFor="new-task-sessions" className="flex items-center gap-1 text-xs text-ink-muted">
                    <span>Est.</span>
                    <input
                      id="new-task-sessions"
                      type="number"
                      min={1}
                      max={12}
                      value={newTarget}
                      onChange={(e) => setNewTarget(Math.max(1, Math.min(12, Number(e.target.value) || 1)))}
                      className="w-12 rounded-md border border-rule bg-paper px-1.5 py-1 text-center text-xs text-ink tabular-figures focus:border-accent focus:outline-none"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rule bg-paper-muted px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-accent hover:bg-accent-wash focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add task</span>
                </button>
              </div>
            </form>
          </section>

          {/* Margin Scratchpad */}
          <section aria-label="Margin scratchpad" className="paper-sheet rounded-lg p-6">
            <div className="flex items-baseline justify-between gap-2 pb-2">
              <h2 className="font-serif text-lg font-medium text-ink">
                Margin scratchpad
              </h2>
              <button
                type="button"
                disabled={!scratchpad.trim()}
                onClick={onPromoteScratchpadToNote}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-accent transition-opacity hover:underline disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm whitespace-nowrap shrink-0"
              >
                <span>Move to Notes</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
            <p className="mb-3 text-xs text-ink-subtle">
              Set aside passing thoughts without leaving your session.
            </p>
            <label htmlFor="margin-scratchpad" className="sr-only">
              Margin scratchpad notes
            </label>
            <textarea
              id="margin-scratchpad"
              value={scratchpad}
              onChange={(e) => onScratchpadChange(e.target.value)}
              rows={4}
              placeholder="Write a quick reminder or page reference..."
              className="paper-ruled w-full resize-none rounded-md border border-rule-soft bg-paper px-3 py-1 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
            />
          </section>
        </div>
      </div>

      {/* Quiet horizontal ledger strip below the split */}
      <section
        aria-label="Daily study summary"
        className="mt-8 grid grid-cols-2 gap-6 border-t border-b border-rule py-6 sm:grid-cols-4"
      >
        <div>
          <p className="text-xs text-ink-muted">Sessions today</p>
          <p data-testid="stat-today-sessions" className="mt-1 font-serif text-2xl font-medium text-ink tabular-figures">
            {stats.todaySessions}
          </p>
        </div>
        <div>
          <p className="text-xs text-ink-muted">Focus time today</p>
          <p data-testid="stat-today-minutes" className="mt-1 font-serif text-2xl font-medium text-ink tabular-figures">
            {formatMinutesHuman(stats.todayMinutes)}
          </p>
        </div>
        <div>
          <p className="text-xs text-ink-muted">Current streak</p>
          <p className="mt-1 font-serif text-2xl font-medium text-ink tabular-figures">
            {stats.streakDays} {stats.streakDays === 1 ? 'day' : 'days'}
          </p>
        </div>
        <div>
          <div className="flex items-baseline justify-between gap-2 text-xs text-ink-muted">
            <span>Daily goal</span>
            <span className="tabular-figures">{Math.round(goalFraction * 100)}%</span>
          </div>
          <p className="mt-1 font-serif text-2xl font-medium text-ink tabular-figures">
            {formatMinutesHuman(preferences.dailyGoalMinutes)}
          </p>
          <div
            className="mt-2 h-1 w-full overflow-hidden rounded-full bg-rule-soft"
            role="progressbar"
            aria-valuenow={stats.todayMinutes}
            aria-valuemin={0}
            aria-valuemax={preferences.dailyGoalMinutes}
            aria-label="Daily study goal progress"
          >
            <div
              className="h-full bg-accent transition-transform duration-300 origin-left"
              style={{ transform: `scaleX(${goalFraction})` }}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
