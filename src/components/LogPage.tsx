import { useState } from 'react';
import { Download, Plus, Trash2, X } from 'lucide-react';
import { NOTE_SUBJECTS } from '../data/seedData';
import type { NoteSubject, SessionStats, StudySession } from '../types';
import {
  buildCsvExport,
  filterSessions,
  formatMinutesHuman,
  formatReadableDate,
  toLocalDateKey,
} from '../utils/deskLogic';

interface LogPageProps {
  sessions: StudySession[];
  stats: SessionStats;
  onAddManualSession: (entry: {
    taskTitle: string;
    subject: NoteSubject;
    durationMinutes: number;
    reflection: string;
    dateKey: string;
  }) => void;
  onDeleteSession: (id: string) => void;
}

export function LogPage({
  sessions,
  stats,
  onAddManualSession,
  onDeleteSession,
}: LogPageProps) {
  const todayKey = toLocalDateKey(new Date().toISOString());
  const [period, setPeriod] = useState<'all' | 'today' | 'week'>('week');
  const [subjectFilter, setSubjectFilter] = useState<NoteSubject | 'All'>('All');
  const [showManualForm, setShowManualForm] = useState(false);
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  const [manualTitle, setManualTitle] = useState('');
  const [manualSubject, setManualSubject] = useState<NoteSubject>('Reading');
  const [manualMinutes, setManualMinutes] = useState(25);
  const [manualDate, setManualDate] = useState(todayKey);
  const [manualReflection, setManualReflection] = useState('');
  const [manualError, setManualError] = useState('');

  const filtered = filterSessions(sessions, period, subjectFilter, todayKey);
  const filteredTotalMinutes = filtered
    .filter((s) => s.mode === 'focus')
    .reduce((sum, s) => sum + s.durationMinutes, 0);

  const maxDayMinutes = Math.max(
    60,
    ...stats.dailyTotals.map((d) => d.minutes)
  );

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTitle.trim()) {
      setManualError('Enter what you studied to record this entry.');
      return;
    }
    onAddManualSession({
      taskTitle: manualTitle.trim(),
      subject: manualSubject,
      durationMinutes: Math.max(1, Math.min(360, Number(manualMinutes) || 25)),
      reflection: manualReflection.trim(),
      dateKey: manualDate || todayKey,
    });
    setManualTitle('');
    setManualMinutes(25);
    setManualReflection('');
    setManualError('');
    setShowManualForm(false);
  };

  const handleExportCsv = () => {
    const csv = buildCsvExport(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `stilldesk-session-log-${todayKey}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const activeHoverDay = hoveredDay
    ? stats.dailyTotals.find((d) => d.dateIso === hoveredDay)
    : stats.dailyTotals[stats.dailyTotals.length - 1];

  return (
    <main className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:py-10">
      {/* Editorial summary header paired with 7-day journal chart */}
      <section className="grid grid-cols-1 items-stretch gap-8 border-b border-rule pb-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <p className="text-xs text-ink-muted">Study ledger · Past 7 days</p>
            <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl headline-balance">
              {stats.weekSessions} {stats.weekSessions === 1 ? 'session' : 'sessions'} logged across {stats.activeDaysThisWeek} {stats.activeDaysThisWeek === 1 ? 'day' : 'days'}.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              A quiet record of where your hours went — including offline textbook reading and seminar prep added by hand.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-8 border-t border-rule-soft pt-5 tabular-figures">
            <div>
              <p className="text-xs text-ink-subtle">Weekly total</p>
              <p className="mt-0.5 font-serif text-2xl font-medium text-ink">
                {formatMinutesHuman(stats.weekMinutes)}
              </p>
            </div>
            <div>
              <p className="text-xs text-ink-subtle">Daily streak</p>
              <p className="mt-0.5 font-serif text-2xl font-medium text-ink">
                {stats.streakDays} {stats.streakDays === 1 ? 'day' : 'days'}
              </p>
            </div>
            <div>
              <p className="text-xs text-ink-subtle">Today</p>
              <p className="mt-0.5 font-serif text-2xl font-medium text-ink">
                {formatMinutesHuman(stats.todayMinutes)}
              </p>
            </div>
          </div>
        </div>

        {/* Clean SVG 7-day ledger bar chart */}
        <div className="paper-sheet flex flex-col justify-between rounded-lg p-6 lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4">
            <h2 className="font-serif text-lg font-medium text-ink">
              Daily focus rhythm
            </h2>
            {activeHoverDay && (
              <p className="text-xs text-ink-muted tabular-figures">
                {activeHoverDay.label}: {formatMinutesHuman(activeHoverDay.minutes)}
                <span aria-hidden="true" className="mx-1.5">·</span>
                {activeHoverDay.sessions} {activeHoverDay.sessions === 1 ? 'session' : 'sessions'}
              </p>
            )}
          </div>

          <div className="relative h-48 w-full">
            <svg
              viewBox="0 0 560 180"
              className="h-full w-full"
              role="img"
              aria-label="Bar chart of focus minutes over the past 7 days"
            >
              {/* Horizontal hairline grid */}
              {[0, 0.5, 1].map((frac) => {
                const y = 140 - frac * 116;
                return (
                  <g key={frac}>
                    <line
                      x1={44}
                      x2={548}
                      y1={y}
                      y2={y}
                      stroke="var(--color-rule-soft)"
                      strokeDasharray={frac === 0 ? undefined : '3 3'}
                      strokeWidth={1}
                    />
                    <text
                      x={36}
                      y={y + 4}
                      textAnchor="end"
                      fill="var(--color-ink-subtle)"
                      fontSize={10}
                      className="tabular-figures"
                    >
                      {Math.round(maxDayMinutes * frac)}m
                    </text>
                  </g>
                );
              })}

              {stats.dailyTotals.map((day, idx) => {
                const slotWidth = 70;
                const barWidth = 34;
                const xCenter = 86 + idx * slotWidth;
                const barHeight = Math.max(
                  day.minutes > 0 ? 6 : 2,
                  (day.minutes / maxDayMinutes) * 116
                );
                const y = 140 - barHeight;
                const isToday = day.dateIso === todayKey;
                const isHovered = hoveredDay === day.dateIso;

                return (
                  <g
                    key={day.dateIso}
                    onMouseEnter={() => setHoveredDay(day.dateIso)}
                    onMouseLeave={() => setHoveredDay(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={xCenter - slotWidth / 2}
                      y={16}
                      width={slotWidth}
                      height={148}
                      fill="transparent"
                    />
                    <rect
                      x={xCenter - barWidth / 2}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      rx={3}
                      fill={
                        day.minutes === 0
                          ? 'var(--color-rule)'
                          : isToday || isHovered
                            ? 'var(--color-accent)'
                            : 'color-mix(in srgb, var(--color-accent) 62%, var(--color-paper))'
                      }
                    />
                    {day.minutes > 0 && (
                      <text
                        x={xCenter}
                        y={y - 6}
                        textAnchor="middle"
                        fill="var(--color-ink-muted)"
                        fontSize={10}
                        className="tabular-figures"
                      >
                        {day.minutes}
                      </text>
                    )}
                    <text
                      x={xCenter}
                      y={162}
                      textAnchor="middle"
                      fill={isToday ? 'var(--color-ink)' : 'var(--color-ink-subtle)'}
                      fontSize={11}
                      fontWeight={isToday ? 600 : 400}
                    >
                      {day.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </section>

      {/* Filter & action toolbar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Filter period"
            className="inline-flex items-center gap-1 rounded-md border border-rule-soft bg-paper-muted p-1"
          >
            {(
              [
                { id: 'today', label: 'Today' },
                { id: 'week', label: 'Past 7 days' },
                { id: 'all', label: 'All entries' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={period === tab.id}
                onClick={() => setPeriod(tab.id)}
                className={`cursor-pointer rounded px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  period === tab.id
                    ? 'bg-paper text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <label htmlFor="log-subject-filter" className="sr-only">
            Filter by subject
          </label>
          <select
            id="log-subject-filter"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value as NoteSubject | 'All')}
            className="cursor-pointer rounded-md border border-rule bg-paper px-3 py-2 text-xs font-medium text-ink focus:border-accent focus:outline-none"
          >
            <option value="All">All subjects</option>
            {NOTE_SUBJECTS.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-rule bg-paper px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-paper-muted disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setShowManualForm((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-accent px-4 py-2 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap shrink-0"
          >
            {showManualForm ? (
              <>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Close form</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log past session</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Expandable manual entry sheet */}
      {showManualForm && (
        <form
          onSubmit={handleManualSubmit}
          noValidate
          className="paper-sheet mt-5 rounded-lg p-6"
        >
          <h2 className="font-serif text-lg font-medium text-ink">
            Record an offline study session
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label htmlFor="manual-title" className="mb-1 block text-xs font-medium text-ink-muted">
                What did you study?
              </label>
              <input
                id="manual-title"
                type="text"
                value={manualTitle}
                onChange={(e) => {
                  setManualTitle(e.target.value);
                  if (manualError) setManualError('');
                }}
                placeholder="e.g. Library reading — Chapter 6"
                className="w-full rounded-md border border-rule bg-desk/40 px-3 py-2 text-sm text-ink focus:border-accent focus:bg-paper focus:outline-none"
              />
              {manualError && (
                <p role="alert" className="mt-1 text-xs text-danger">
                  {manualError}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="manual-subject" className="mb-1 block text-xs font-medium text-ink-muted">
                Subject
              </label>
              <select
                id="manual-subject"
                value={manualSubject}
                onChange={(e) => setManualSubject(e.target.value as NoteSubject)}
                className="w-full cursor-pointer rounded-md border border-rule bg-paper px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
              >
                {NOTE_SUBJECTS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="manual-minutes" className="mb-1 block text-xs font-medium text-ink-muted">
                  Minutes
                </label>
                <input
                  id="manual-minutes"
                  type="number"
                  min={1}
                  max={360}
                  value={manualMinutes}
                  onChange={(e) => setManualMinutes(Number(e.target.value))}
                  className="w-full rounded-md border border-rule bg-paper px-2.5 py-2 text-sm text-ink tabular-figures focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="manual-date" className="mb-1 block text-xs font-medium text-ink-muted">
                  Date
                </label>
                <input
                  id="manual-date"
                  type="date"
                  value={manualDate}
                  max={todayKey}
                  onChange={(e) => setManualDate(e.target.value)}
                  className="w-full rounded-md border border-rule bg-paper px-2 py-2 text-xs text-ink tabular-figures focus:border-accent focus:outline-none"
                />
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label htmlFor="manual-reflection" className="mb-1 block text-xs font-medium text-ink-muted">
                Brief note (optional)
              </label>
              <input
                id="manual-reflection"
                type="text"
                value={manualReflection}
                onChange={(e) => setManualReflection(e.target.value)}
                placeholder="One sentence on what felt clear or still needs review..."
                className="w-full rounded-md border border-rule bg-desk/40 px-3 py-2 text-sm text-ink focus:border-accent focus:bg-paper focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="cursor-pointer rounded-md bg-accent px-5 py-2 text-sm font-semibold text-accent-ink hover:bg-accent-hover whitespace-nowrap shrink-0"
            >
              Save entry
            </button>
          </div>
        </form>
      )}

      {/* Chronological Ledger Table */}
      <section aria-label="Session ledger" className="paper-sheet mt-6 overflow-hidden rounded-lg">
        <div className="flex items-baseline justify-between border-b border-rule px-6 py-4">
          <h2 className="font-serif text-lg font-medium text-ink">
            Session ledger
          </h2>
          <p className="text-xs text-ink-muted tabular-figures">
            {filtered.length} {filtered.length === 1 ? 'row' : 'rows'}
            <span aria-hidden="true" className="mx-1.5">·</span>
            {formatMinutesHuman(filteredTotalMinutes)} focused
          </p>
        </div>

        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="font-serif text-lg text-ink">No sessions match this view</p>
            <p className="mt-1 text-sm text-ink-muted">
              Complete a focus block on your Desk or add an offline study session above.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-rule bg-paper-muted/60 text-xs font-medium text-ink-muted">
                  <th className="py-3 pl-6 pr-3">Date</th>
                  <th className="py-3 px-3">Task</th>
                  <th className="py-3 px-3">Subject</th>
                  <th className="py-3 px-3">Note</th>
                  <th className="py-3 px-3 text-right">Duration</th>
                  <th className="py-3 pl-3 pr-6 text-right">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule-soft">
                {filtered.map((session) => (
                  <tr
                    key={session.id}
                    className="transition-colors hover:bg-paper-muted/40"
                  >
                    <td className="py-3.5 pl-6 pr-3 text-xs text-ink-muted whitespace-nowrap tabular-figures">
                      {formatReadableDate(session.completedAt, todayKey)}
                    </td>
                    <td className="py-3.5 px-3 font-medium text-ink">
                      {session.taskTitle}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-ink-muted whitespace-nowrap">
                      {session.subject}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-ink-subtle max-w-[280px] truncate">
                      {session.reflection || '—'}
                    </td>
                    <td className="py-3.5 px-3 text-right text-sm font-medium text-ink whitespace-nowrap tabular-figures">
                      {session.durationMinutes} min
                    </td>
                    <td className="py-3.5 pl-3 pr-6 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteSession(session.id)}
                        aria-label={`Delete ledger entry "${session.taskTitle}"`}
                        className="cursor-pointer rounded-sm p-1 text-ink-subtle transition-colors hover:bg-danger-wash hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
