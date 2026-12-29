import { useState } from 'react';
import {
  Bookmark,
  Clock,
  ListChecks,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { NOTE_SUBJECTS } from '../data/seedData';
import type { NoteSubject, PaperRuling, StudyNote } from '../types';
import {
  countWords,
  filterNotes,
  formatReadableDate,
  toLocalDateKey,
} from '../utils/deskLogic';

interface NotesPageProps {
  notes: StudyNote[];
  selectedNoteId: string | null;
  activeTaskTitle: string | null;
  onSelectNote: (id: string) => void;
  onCreateNote: () => void;
  onUpdateNote: (id: string, patch: Partial<StudyNote>) => void;
  onDeleteNote: (id: string) => void;
}

const NOTEBOOK_IMAGE = '/src/assets/images/stationery_notebook_1798527280602.jpg';

export function NotesPage({
  notes,
  selectedNoteId,
  activeTaskTitle,
  onSelectNote,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
}: NotesPageProps) {
  const [subjectFilter, setSubjectFilter] = useState<NoteSubject | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  const todayKey = toLocalDateKey(new Date().toISOString());
  const visibleNotes = filterNotes(notes, subjectFilter, searchQuery, bookmarkedOnly);
  const selectedNote =
    notes.find((n) => n.id === selectedNoteId) ?? visibleNotes[0] ?? null;

  const insertSnippet = (snippet: string) => {
    if (!selectedNote) return;
    const prefix = selectedNote.body && !selectedNote.body.endsWith('\n') ? '\n' : '';
    onUpdateNote(selectedNote.id, { body: `${selectedNote.body}${prefix}${snippet}` });
  };

  const paperClass =
    selectedNote?.ruling === 'ruled'
      ? 'paper-ruled'
      : selectedNote?.ruling === 'dotgrid'
        ? 'paper-dotgrid leading-7'
        : 'leading-7';

  return (
    <main className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:py-10">
      {/* Page heading */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-4">
        <div>
          <h1 className="font-serif text-2xl font-medium tracking-tight text-ink sm:text-3xl headline-balance">
            Study notebook
          </h1>
          <p className="mt-1 text-sm text-ink-muted tabular-figures">
            {notes.length} {notes.length === 1 ? 'page' : 'pages'} saved locally
            <span aria-hidden="true" className="mx-2">·</span>
            <span>Auto-saves as you write</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNote}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-accent px-4 py-2 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New page</span>
        </button>
      </div>

      {/* Open two-page notebook spread with stitched center binding */}
      <div className="paper-sheet overflow-hidden rounded-lg grid grid-cols-1 lg:grid-cols-[340px_28px_1fr]">
        {/* Left page: Index / Table of Contents */}
        <aside aria-label="Notebook index" className="flex flex-col bg-paper-muted/40 p-5 sm:p-6">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
              aria-hidden="true"
            />
            <label htmlFor="notebook-search" className="sr-only">
              Search study notes
            </label>
            <input
              id="notebook-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search titles or text..."
              className="w-full rounded-md border border-rule bg-paper py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
            />
          </div>

          {/* Subject filters + bookmark toggle */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {(['All', ...NOTE_SUBJECTS] as Array<NoteSubject | 'All'>).map((sub) => {
              const active = subjectFilter === sub;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSubjectFilter(sub)}
                  className={`cursor-pointer rounded px-2 py-1 text-xs whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    active
                      ? 'bg-accent text-accent-ink font-medium'
                      : 'text-ink-muted hover:bg-desk hover:text-ink'
                  }`}
                >
                  {sub}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-b border-rule pb-2.5 text-xs">
            <span className="text-ink-subtle tabular-figures">
              Showing {visibleNotes.length} {visibleNotes.length === 1 ? 'entry' : 'entries'}
            </span>
            <button
              type="button"
              onClick={() => setBookmarkedOnly((prev) => !prev)}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-sm py-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                bookmarkedOnly ? 'font-semibold text-brass' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Bookmark
                className="h-3.5 w-3.5"
                fill={bookmarkedOnly ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span>Bookmarked</span>
            </button>
          </div>

          {/* Note list */}
          <ul className="mt-2 flex-1 divide-y divide-rule-soft overflow-y-auto max-h-[540px]">
            {visibleNotes.length === 0 ? (
              <li className="py-10 text-center text-sm text-ink-muted">
                No pages match this filter.
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSubjectFilter('All');
                      setSearchQuery('');
                      setBookmarkedOnly(false);
                    }}
                    className="cursor-pointer text-xs font-medium text-accent underline underline-offset-4 hover:text-accent-hover"
                  >
                    Clear filters
                  </button>
                </div>
              </li>
            ) : (
              visibleNotes.map((note, idx) => {
                const active = selectedNote?.id === note.id;
                const words = countWords(note.body);
                return (
                  <li key={note.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectNote(note.id);
                        setConfirmDeleteId(null);
                      }}
                      className={`w-full cursor-pointer px-3 py-3.5 text-left transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                        active ? 'bg-paper shadow-xs' : 'hover:bg-paper/70'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-medium text-ink line-clamp-1">
                          {String(idx + 1).padStart(2, '0')}. {note.title || 'Untitled page'}
                        </span>
                        {note.bookmarked && (
                          <Bookmark
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brass"
                            fill="currentColor"
                            aria-label="Bookmarked"
                          />
                        )}
                      </div>
                      <p className="mt-1 text-xs text-ink-subtle tabular-figures">
                        {note.subject}
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        {formatReadableDate(note.updatedAt, todayKey)}
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        {words} {words === 1 ? 'word' : 'words'}
                      </p>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </aside>

        {/* Thread-stitched binding gutter (desktop visual stationery motif) */}
        <div
          aria-hidden="true"
          className="hidden lg:flex flex-col items-center justify-evenly border-x border-rule-soft bg-desk-deep/55"
        >
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <span className="h-1 w-1 rounded-full bg-ink-subtle/40" />
              <span className="h-5 w-[1.5px] bg-brass/45" />
              <span className="h-1 w-1 rounded-full bg-ink-subtle/40" />
            </div>
          ))}
        </div>

        {/* Right page: Active Writing Sheet */}
        <section aria-label="Note editor" className="flex min-h-[600px] flex-col bg-paper p-5 sm:p-8">
          {selectedNote ? (
            <>
              {/* Sheet top metadata & controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4">
                <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                  <label htmlFor="note-subject-select" className="sr-only">
                    Note subject
                  </label>
                  <select
                    id="note-subject-select"
                    value={selectedNote.subject}
                    onChange={(e) =>
                      onUpdateNote(selectedNote.id, { subject: e.target.value as NoteSubject })
                    }
                    className="cursor-pointer rounded border border-rule bg-paper-muted/60 px-2.5 py-1 text-xs font-medium text-ink focus:border-accent focus:outline-none"
                  >
                    {NOTE_SUBJECTS.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>

                  <span aria-hidden="true">·</span>

                  <div
                    role="group"
                    aria-label="Paper ruling"
                    className="inline-flex items-center gap-1"
                  >
                    {(
                      [
                        { id: 'ruled', label: 'Ruled' },
                        { id: 'dotgrid', label: 'Dot grid' },
                        { id: 'blank', label: 'Blank' },
                      ] as Array<{ id: PaperRuling; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateNote(selectedNote.id, { ruling: opt.id })}
                        className={`cursor-pointer rounded px-2 py-1 text-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                          selectedNote.ruling === opt.id
                            ? 'bg-desk-deep font-semibold text-ink'
                            : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateNote(selectedNote.id, { bookmarked: !selectedNote.bookmarked })
                    }
                    aria-pressed={selectedNote.bookmarked}
                    aria-label={selectedNote.bookmarked ? 'Remove bookmark' : 'Bookmark page'}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap shrink-0 ${
                      selectedNote.bookmarked
                        ? 'border-brass/50 bg-brass-wash text-brass font-medium'
                        : 'border-rule text-ink-muted hover:text-ink'
                    }`}
                  >
                    <Bookmark
                      className="h-3.5 w-3.5"
                      fill={selectedNote.bookmarked ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                    <span>{selectedNote.bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
                  </button>

                  {confirmDeleteId === selectedNote.id ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteNote(selectedNote.id);
                          setConfirmDeleteId(null);
                        }}
                        className="cursor-pointer rounded bg-danger px-2.5 py-1 text-xs font-medium text-white hover:opacity-90 whitespace-nowrap shrink-0"
                      >
                        Confirm delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="cursor-pointer rounded border border-rule px-2 py-1 text-xs text-ink-muted hover:text-ink whitespace-nowrap shrink-0"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedNote.id)}
                      aria-label="Delete note"
                      className="cursor-pointer rounded border border-rule p-1.5 text-ink-muted transition-colors hover:border-danger/40 hover:bg-danger-wash hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {/* Editable Title */}
              <label htmlFor="note-title-input" className="sr-only">
                Page title
              </label>
              <input
                id="note-title-input"
                type="text"
                value={selectedNote.title}
                onChange={(e) => onUpdateNote(selectedNote.id, { title: e.target.value })}
                placeholder="Page title..."
                className="mt-5 w-full bg-transparent font-serif text-2xl font-medium tracking-tight text-ink placeholder:text-ink-subtle focus:outline-none sm:text-3xl"
              />

              {/* Subtle writing utility strip */}
              <div className="mt-3 mb-4 flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                <button
                  type="button"
                  onClick={() => {
                    const stamp = new Date().toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    });
                    insertSnippet(`[${stamp}] `);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm whitespace-nowrap shrink-0"
                >
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Insert time</span>
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => insertSnippet('- [ ] ')}
                  className="inline-flex cursor-pointer items-center gap-1 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm whitespace-nowrap shrink-0"
                >
                  <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add checklist item</span>
                </button>
                {activeTaskTitle && (
                  <>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => insertSnippet(`Focus task: ${activeTaskTitle}\n`)}
                      className="cursor-pointer hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm whitespace-nowrap shrink-0"
                    >
                      Reference active task
                    </button>
                  </>
                )}
              </div>

              {/* Writing surface */}
              <label htmlFor="note-body-textarea" className="sr-only">
                Note contents
              </label>
              <textarea
                id="note-body-textarea"
                value={selectedNote.body}
                onChange={(e) => onUpdateNote(selectedNote.id, { body: e.target.value })}
                placeholder="Begin writing your lecture notes, summaries, or reading reflections..."
                className={`min-h-[380px] flex-1 w-full resize-none rounded-md border border-transparent bg-paper px-3 py-1 text-[15px] text-ink placeholder:text-ink-subtle focus:border-rule focus:outline-none ${paperClass}`}
              />

              {/* Footer hairline metadata */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-rule-soft pt-3 text-xs text-ink-subtle tabular-figures">
                <span>
                  Updated {formatReadableDate(selectedNote.updatedAt, todayKey)}
                </span>
                <span>
                  {countWords(selectedNote.body)} words
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  {selectedNote.body.length} characters
                </span>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
              <div className="mb-6 w-full max-w-sm overflow-hidden rounded-lg border border-rule bg-paper-muted aspect-[4/3]">
                {!imageFailed ? (
                  <img
                    src={NOTEBOOK_IMAGE}
                    alt="Open thread-stitched study notebook and brass fountain pen"
                    referrerPolicy="no-referrer"
                    onError={() => setImageFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-serif text-sm text-ink-muted">
                    Open notebook sheet
                  </div>
                )}
              </div>
              <h2 className="font-serif text-xl font-medium text-ink">
                No notebook page selected
              </h2>
              <p className="mt-1.5 max-w-sm text-sm text-ink-muted">
                Choose a page from the index on the left, or start a fresh ruled sheet.
              </p>
              <button
                type="button"
                onClick={onCreateNote}
                className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-accent px-4 py-2 text-xs font-semibold text-accent-ink hover:bg-accent-hover"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Create first page</span>
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
