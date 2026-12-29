import { useState } from 'react';
import {
  Bell,
  Download,
  Moon,
  RotateCcw,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { RHYTHM_PRESETS } from '../data/seedData';
import type {
  SoundLevels,
  StudyRhythmPreset,
  TimerPreferences,
} from '../types';
import { clampDurationMinutes } from '../utils/deskLogic';

interface RitualsPageProps {
  preferences: TimerPreferences;
  soundLevels: SoundLevels;
  onApplyPreset: (preset: StudyRhythmPreset) => void;
  onUpdatePreferences: (patch: Partial<TimerPreferences>) => void;
  onUpdateSoundLevels: (patch: Partial<SoundLevels>) => void;
  onPreviewChime: () => void;
  onExportBackup: () => void;
  onResetAllData: () => void;
}

const HERO_IMG = '/src/assets/images/desk_hero_still_1798527277979.jpg';
const LAMP_IMG = '/src/assets/images/desk_evening_lamp_1798527280905.jpg';

export function RitualsPage({
  preferences,
  soundLevels,
  onApplyPreset,
  onUpdatePreferences,
  onUpdateSoundLevels,
  onPreviewChime,
  onExportBackup,
  onResetAllData,
}: RitualsPageProps) {
  const [heroErr, setHeroErr] = useState(false);
  const [lampErr, setLampErr] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [appliedMessage, setAppliedMessage] = useState('');

  const handleApply = (preset: StudyRhythmPreset) => {
    onApplyPreset(preset);
    setAppliedMessage(`Applied ${preset.name} (${preset.focusMinutes}/${preset.shortBreakMinutes} min).`);
    window.setTimeout(() => setAppliedMessage(''), 3200);
  };

  return (
    <main className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:py-10">
      {/* Editorial opening split with desk photography */}
      <section className="grid grid-cols-1 items-stretch gap-8 border-b border-rule pb-10 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <p className="text-xs text-ink-muted">Study setup & rituals</p>
            <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl headline-balance">
              Arrange the desk before the clock begins.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Choose a steady interval rhythm, dial in subtle background sound synthesized inside your browser, and switch lighting between daylight linen and an evening desk lamp.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onUpdatePreferences({ theme: 'daylight' })}
              aria-pressed={preferences.theme === 'daylight'}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-md border px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                preferences.theme === 'daylight'
                  ? 'border-accent bg-accent text-accent-ink'
                  : 'border-rule bg-paper text-ink hover:bg-paper-muted'
              }`}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Daylight paper</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdatePreferences({ theme: 'lamp' })}
              aria-pressed={preferences.theme === 'lamp'}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-md border px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                preferences.theme === 'lamp'
                  ? 'border-accent bg-accent text-accent-ink'
                  : 'border-rule bg-paper text-ink hover:bg-paper-muted'
              }`}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Evening lamp</span>
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-rule bg-paper-muted lg:col-span-7 aspect-[16/9] lg:aspect-auto">
          {!heroErr ? (
            <img
              src={HERO_IMG}
              alt="Overhead minimal ash wood study desk with open linen notebook, brass pencil, and ceramic teacup"
              referrerPolicy="no-referrer"
              onError={() => setHeroErr(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center p-8 font-serif text-sm text-ink-muted">
              Minimal Focus Desk
            </div>
          )}
        </div>
      </section>

      {/* Study Rhythm Presets */}
      <section aria-label="Study rhythm presets" className="border-b border-rule py-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-6">
          <div>
            <h2 className="font-serif text-2xl font-medium text-ink">
              Study rhythms
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Select a pacing template for focus, short rest, and long recovery breaks.
            </p>
          </div>
          {appliedMessage && (
            <p role="status" className="text-xs font-medium text-accent">
              {appliedMessage}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {RHYTHM_PRESETS.map((preset) => {
            const isCurrent =
              preferences.focusMinutes === preset.focusMinutes &&
              preferences.shortBreakMinutes === preset.shortBreakMinutes &&
              preferences.longBreakMinutes === preset.longBreakMinutes;

            return (
              <article
                key={preset.id}
                className={`flex flex-col justify-between rounded-lg border p-5 transition-colors ${
                  isCurrent
                    ? 'border-accent bg-accent-wash/45'
                    : 'border-rule bg-paper'
                }`}
              >
                <div>
                  <p className="text-xs font-medium text-ink-subtle tabular-figures">
                    {preset.subtitle} min
                  </p>
                  <h3 className="mt-1.5 font-serif text-lg font-medium text-ink">
                    {preset.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                    {preset.bestFor}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleApply(preset)}
                  className={`mt-5 w-full cursor-pointer rounded-md border px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap ${
                    isCurrent
                      ? 'border-accent bg-accent text-accent-ink hover:bg-accent-hover'
                      : 'border-rule bg-paper-muted/70 text-ink hover:border-accent hover:bg-paper'
                  }`}
                >
                  {isCurrent ? 'Active rhythm' : 'Apply rhythm'}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Two-column preferences & ambient sound desk */}
      <section className="grid grid-cols-1 gap-8 border-b border-rule py-10 lg:grid-cols-12">
        {/* Custom Timer Preferences */}
        <div className="lg:col-span-6">
          <h2 className="font-serif text-2xl font-medium text-ink">
            Clock preferences
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Fine-tune individual block durations and session transitions.
          </p>

          <div className="mt-6 divide-y divide-rule-soft border-t border-b border-rule">
            {(
              [
                {
                  key: 'focusMinutes',
                  label: 'Focus duration',
                  hint: 'Minutes per study block',
                  min: 5,
                  max: 120,
                },
                {
                  key: 'shortBreakMinutes',
                  label: 'Short break',
                  hint: 'Brief rest between blocks',
                  min: 1,
                  max: 30,
                },
                {
                  key: 'longBreakMinutes',
                  label: 'Long break',
                  hint: 'Reset after a full cycle',
                  min: 5,
                  max: 60,
                },
                {
                  key: 'longBreakInterval',
                  label: 'Sessions before long break',
                  hint: 'Number of focus intervals',
                  min: 2,
                  max: 8,
                },
                {
                  key: 'dailyGoalMinutes',
                  label: 'Daily study goal',
                  hint: 'Target focus minutes per day',
                  min: 15,
                  max: 480,
                },
              ] as const
            ).map((field) => (
              <div key={field.key} className="flex items-center justify-between gap-4 py-4">
                <div>
                  <label htmlFor={`pref-${field.key}`} className="text-sm font-medium text-ink">
                    {field.label}
                  </label>
                  <p className="text-xs text-ink-subtle">{field.hint}</p>
                </div>
                <input
                  id={`pref-${field.key}`}
                  type="number"
                  min={field.min}
                  max={field.max}
                  value={preferences[field.key]}
                  onChange={(e) =>
                    onUpdatePreferences({
                      [field.key]: clampDurationMinutes(
                        Number(e.target.value),
                        field.min,
                        field.max
                      ),
                    })
                  }
                  className="w-20 rounded-md border border-rule bg-paper px-3 py-1.5 text-right text-sm text-ink tabular-figures focus:border-accent focus:outline-none"
                />
              </div>
            ))}

            <div className="flex items-center justify-between gap-4 py-4">
              <div>
                <p id="toggle-autobreak-label" className="text-sm font-medium text-ink">Auto-start breaks</p>
                <p className="text-xs text-ink-subtle">Begin rest timer as soon as focus ends</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.autoStartBreaks}
                aria-labelledby="toggle-autobreak-label"
                onClick={() => onUpdatePreferences({ autoStartBreaks: !preferences.autoStartBreaks })}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  preferences.autoStartBreaks
                    ? 'border-accent bg-accent'
                    : 'border-rule bg-paper-muted'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block h-4 w-4 rounded-full bg-paper transition-transform ${
                    preferences.autoStartBreaks ? 'translate-x-5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-4">
              <div>
                <p id="toggle-autofocus-label" className="text-sm font-medium text-ink">Auto-start next focus</p>
                <p className="text-xs text-ink-subtle">Start focusing immediately after break</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.autoStartFocus}
                aria-labelledby="toggle-autofocus-label"
                onClick={() => onUpdatePreferences({ autoStartFocus: !preferences.autoStartFocus })}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  preferences.autoStartFocus
                    ? 'border-accent bg-accent'
                    : 'border-rule bg-paper-muted'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block h-4 w-4 rounded-full bg-paper transition-transform ${
                    preferences.autoStartFocus ? 'translate-x-5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-4">
              <div>
                <p id="toggle-chime-label" className="text-sm font-medium text-ink">Desk bell chime</p>
                <p className="text-xs text-ink-subtle">Play a soft dual-tone bell when time ends</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onPreviewChime}
                  className="inline-flex cursor-pointer items-center gap-1 rounded border border-rule bg-paper px-2.5 py-1 text-xs font-medium text-ink hover:bg-paper-muted whitespace-nowrap shrink-0"
                >
                  <Bell className="h-3 w-3" aria-hidden="true" />
                  <span>Preview</span>
                </button>
                <button
                  type="button"
                  role="switch"
                  aria-checked={preferences.soundChime}
                  aria-labelledby="toggle-chime-label"
                  onClick={() => onUpdatePreferences({ soundChime: !preferences.soundChime })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    preferences.soundChime
                      ? 'border-accent bg-accent'
                      : 'border-rule bg-paper-muted'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-block h-4 w-4 rounded-full bg-paper transition-transform ${
                      preferences.soundChime ? 'translate-x-5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Ambient Sound Mixer + Evening Study Image */}
        <div className="flex flex-col gap-6 lg:col-span-6">
          <div className="paper-sheet rounded-lg p-6">
            <div className="flex items-center justify-between gap-4 border-b border-rule pb-4">
              <div>
                <h2 className="font-serif text-2xl font-medium text-ink">
                  Ambient sound desk
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  Synthesized locally in your browser — no streaming required.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onUpdateSoundLevels({ muted: !soundLevels.muted })}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  soundLevels.muted
                    ? 'border-rule bg-paper text-ink-muted hover:text-ink'
                    : 'border-accent bg-accent text-accent-ink'
                }`}
              >
                {soundLevels.muted ? (
                  <>
                    <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Enable audio</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Playing</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-5 space-y-5">
              {(
                [
                  { key: 'rain', label: 'Soft window rain', desc: 'Filtered pink noise texture' },
                  { key: 'brownNoise', label: 'Warm library hum', desc: 'Low-pass brown noise bed' },
                  { key: 'wind', label: 'Distant breeze', desc: 'Slowly drifting air current' },
                  { key: 'clockTick', label: 'Mechanical desk tick', desc: 'Gentle 1-second pulse' },
                ] as const
              ).map((channel) => {
                const value = soundLevels[channel.key];
                return (
                  <div key={channel.key}>
                    <div className="mb-1.5 flex items-baseline justify-between text-sm">
                      <div>
                        <label htmlFor={`sound-${channel.key}`} className="font-medium text-ink">
                          {channel.label}
                        </label>
                        <span className="ml-2 text-xs text-ink-subtle">{channel.desc}</span>
                      </div>
                      <span className="text-xs text-ink-muted tabular-figures">
                        {Math.round(value * 100)}%
                      </span>
                    </div>
                    <input
                      id={`sound-${channel.key}`}
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={value}
                      onChange={(e) =>
                        onUpdateSoundLevels({
                          [channel.key]: Number(e.target.value),
                          muted: false,
                        })
                      }
                      className="w-full cursor-pointer accent-accent"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-rule bg-paper-muted aspect-[4/3]">
            {!lampErr ? (
              <img
                src={LAMP_IMG}
                alt="Evening study desk lit by a green glass banker lamp with a brass clock and cloth notebook"
                referrerPolicy="no-referrer"
                onError={() => setLampErr(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-6 font-serif text-sm text-ink-muted">
                Evening study atmosphere
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Local archive & backup section */}
      <section className="flex flex-wrap items-center justify-between gap-4 pt-8">
        <div>
          <h2 className="font-serif text-lg font-medium text-ink">
            Desk archive & backup
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Everything stays in your browser storage. Export a JSON copy anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-rule bg-paper px-4 py-2 text-xs font-medium text-ink hover:bg-paper-muted whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export JSON backup</span>
          </button>

          {confirmReset ? (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetAllData();
                  setConfirmReset(false);
                }}
                className="cursor-pointer rounded-md bg-danger px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 whitespace-nowrap shrink-0"
              >
                Confirm restore defaults
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="cursor-pointer rounded-md border border-rule px-3 py-2 text-xs text-ink-muted hover:text-ink whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-rule bg-paper px-4 py-2 text-xs font-medium text-ink-muted hover:border-danger/40 hover:bg-danger-wash hover:text-danger whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restore sample desk</span>
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
