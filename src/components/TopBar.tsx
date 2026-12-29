import type { PageRoute, TimerMode } from '../types';

interface TopBarProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  isRunning: boolean;
  mode: TimerMode;
  onToggleTimerAction: () => void;
}

const NAV_ITEMS: Array<{ id: PageRoute; label: string }> = [
  { id: 'desk', label: 'Desk' },
  { id: 'notes', label: 'Notes' },
  { id: 'log', label: 'Log' },
  { id: 'rituals', label: 'Rituals' },
];

export function TopBar({
  activePage,
  onNavigate,
  isRunning,
  mode,
  onToggleTimerAction,
}: TopBarProps) {
  const actionLabel = isRunning
    ? 'Pause timer'
    : mode === 'focus'
      ? 'Start focus'
      : 'Start break';

  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-desk">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('desk')}
          className="cursor-pointer font-serif text-xl font-semibold tracking-tight text-ink whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-desk rounded-sm"
        >
          Stilldesk
        </button>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative cursor-pointer py-1 text-sm whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-desk rounded-sm ${
                  active
                    ? 'font-semibold text-ink'
                    : 'font-normal text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-accent transition-opacity duration-150 ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onToggleTimerAction}
          className="cursor-pointer rounded-md bg-accent px-4 py-2 text-xs font-semibold text-accent-ink whitespace-nowrap shrink-0 transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-desk"
        >
          {actionLabel}
        </button>
      </div>

      {/* Compact single-row mobile navigation (keeps total sticky height < 15% of 844px) */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center justify-around border-t border-rule-soft px-2 py-2"
      >
        {NAV_ITEMS.map((item) => {
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`cursor-pointer px-3 py-1.5 text-xs whitespace-nowrap shrink-0 transition-colors rounded-sm ${
                active
                  ? 'font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
