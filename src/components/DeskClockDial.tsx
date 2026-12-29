import type { TimerMode } from '../types';
import { formatClock, getProgressFraction } from '../utils/deskLogic';

interface DeskClockDialProps {
  mode: TimerMode;
  remainingSeconds: number;
  totalSeconds: number;
  isRunning: boolean;
  cycleIndex: number;
  longBreakInterval: number;
}

const MODE_LABELS: Record<TimerMode, string> = {
  focus: 'Focus session',
  shortBreak: 'Short break',
  longBreak: 'Long break',
};

const TICKS = Array.from({ length: 60 }, (_, i) => i);

export function DeskClockDial({
  mode,
  remainingSeconds,
  totalSeconds,
  isRunning,
  cycleIndex,
  longBreakInterval,
}: DeskClockDialProps) {
  const progress = getProgressFraction(remainingSeconds, totalSeconds);
  const size = 300;
  const center = size / 2;
  const radius = 122;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);
  const handAngle = progress * 360;

  const strokeColor = mode === 'focus' ? 'var(--color-accent)' : 'var(--color-rest)';
  const safeInterval = Math.max(2, longBreakInterval);
  const completedInCycle = cycleIndex % safeInterval;

  return (
    <div className="relative mx-auto flex w-full max-w-[320px] flex-col items-center">
      <div className="relative aspect-square w-full">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="h-full w-full"
          role="img"
          aria-label={`${MODE_LABELS[mode]} clock showing ${formatClock(remainingSeconds)} remaining`}
        >
          {/* Outer delicate brass bezel hairlines */}
          <circle
            cx={center}
            cy={center}
            r={142}
            fill="none"
            stroke="var(--color-rule)"
            strokeWidth={1}
          />
          <circle
            cx={center}
            cy={center}
            r={136}
            fill="var(--color-desk)"
            fillOpacity={0.35}
            stroke="var(--color-rule-soft)"
            strokeWidth={0.75}
          />

          {/* 60 precision analog minute ticks */}
          {TICKS.map((tick) => {
            const angleRad = ((tick * 6 - 90) * Math.PI) / 180;
            const isMajor = tick % 5 === 0;
            const inner = isMajor ? 105 : 110;
            const outer = 115;
            const x1 = center + Math.cos(angleRad) * inner;
            const y1 = center + Math.sin(angleRad) * inner;
            const x2 = center + Math.cos(angleRad) * outer;
            const y2 = center + Math.sin(angleRad) * outer;
            return (
              <line
                key={tick}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={isMajor ? 'var(--color-ink-muted)' : 'var(--color-rule)'}
                strokeWidth={isMajor ? 1.5 : 1}
                strokeLinecap="round"
              />
            );
          })}

          {/* Track ring */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="var(--color-rule-soft)"
            strokeWidth={3.5}
          />

          {/* Progress arc */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${center} ${center})`}
            style={{ transition: 'stroke-dashoffset 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />

          {/* Sweeping brass marker needle on the outer progress track */}
          <g transform={`rotate(${handAngle} ${center} ${center})`}>
            <circle
              cx={center}
              cy={center - radius}
              r={4.5}
              fill="var(--color-brass)"
              stroke="var(--color-paper)"
              strokeWidth={1.5}
            />
          </g>
        </svg>

        {/* Centered digital readout over clock face */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xs font-medium tracking-wide text-ink-muted">
            {MODE_LABELS[mode]}
          </span>
          <span
            data-testid="timer-readout"
            className="mt-1 font-serif text-5xl font-medium tracking-tight text-ink tabular-figures sm:text-6xl"
          >
            {formatClock(remainingSeconds)}
          </span>
          <span className="mt-2 text-xs text-ink-subtle">
            {isRunning ? 'Counting down' : progress > 0 && progress < 1 ? 'Paused' : 'Ready when you are'}
          </span>
        </div>
      </div>

      {/* Tactile cycle marks (drawn like pencil tally ticks for long break cadence) */}
      <div
        className="mt-3 flex items-center gap-2 text-xs text-ink-subtle"
        aria-label={`Session ${completedInCycle} of ${safeInterval} before long break`}
      >
        <div className="flex items-center gap-1.5">
          {Array.from({ length: safeInterval }, (_, idx) => {
            const filled = idx < completedInCycle;
            return (
              <span
                key={idx}
                aria-hidden="true"
                className={`block h-1.5 w-5 rounded-[2px] border transition-colors ${
                  filled
                    ? 'border-accent bg-accent'
                    : 'border-rule bg-transparent'
                }`}
              />
            );
          })}
        </div>
        <span aria-hidden="true">·</span>
        <span className="tabular-figures">
          {completedInCycle}/{safeInterval} before long break
        </span>
      </div>
    </div>
  );
}
