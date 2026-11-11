import Image from "next/image";
import type { ReactNode } from "react";

export interface NavItem<T extends string> {
  id: T;
  label: string;
  icon: ReactNode;
}

interface AppShellProps<T extends string> {
  nav: NavItem<T>[];
  active: T;
  onNavigate: (id: T) => void;
  /** Buttons on the right side of the header. */
  actions?: ReactNode;
  /** Fills the area between header and tab bar. Children handle their own scrolling. */
  children: ReactNode;
}

/**
 * App frame for the installed PWA (iPhone first):
 * header under the translucent status bar, content in the middle,
 * tab bar above the home indicator. From `sm` up the tabs move into the header.
 */
export default function AppShell<T extends string>({ nav, active, onNavigate, actions, children }: AppShellProps<T>) {
  return (
    <div className="fixed inset-0 flex flex-col bg-bg text-text">
      <header className="shrink-0 border-b border-border bg-surface pt-safe pl-safe pr-safe">
        <div className="mx-auto flex h-12 max-w-5xl items-center gap-6 px-4 sm:h-14 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <Image src="/logo.png" alt="" width={28} height={28} priority className="h-7 w-7 shrink-0" />
            <span className="truncate text-lg font-bold text-heading">Pierce The Heavens</span>
          </div>
          <nav className="hidden items-center gap-1 sm:flex" aria-label="Main navigation">
            {nav.map((item) => {
              const isActive = item.id === active;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive ? "bg-accent-soft text-accent" : "text-muted hover:bg-panel-hover hover:text-heading"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-1">{actions}</div>
        </div>
      </header>

      <main className="relative min-h-0 flex-1">{children}</main>

      <nav className="shrink-0 border-t border-border bg-surface pb-safe pl-safe pr-safe sm:hidden" aria-label="Main navigation">
        <ul className="grid" style={{ gridTemplateColumns: `repeat(${nav.length}, minmax(0, 1fr))` }}>
          {nav.map((item) => {
            const isActive = item.id === active;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex h-[3.25rem] w-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                    isActive ? "text-accent" : "text-muted active:text-heading"
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
