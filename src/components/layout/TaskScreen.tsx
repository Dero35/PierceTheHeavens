import { useCallback, type ReactNode } from "react";
import { useRouter } from "next/router";
import RequireAuth from "./RequireAuth";
import { ChevronLeftIcon, CloseIcon } from "../ui/icons";

interface TaskScreenProps {
  title: string;
  onClose: () => void;
  closeLabel?: string;
  /** Element on the right side of the top bar (e.g. a date chip). */
  headerRight?: ReactNode;
  /** Sticky area at the bottom, above the home indicator (the main action). */
  footer?: ReactNode;
  /** Show "‹ label" (back to a list) instead of the × close button. */
  backLabel?: string;
  children: ReactNode;
}

/** Full-screen task without the tab bar (new / edit workout, live workout…). */
export default function TaskScreen({ title, onClose, closeLabel = "Close", headerRight, footer, backLabel, children }: TaskScreenProps) {
  return (
    <RequireAuth>
      <div className="fixed inset-0 flex flex-col bg-bg text-fg">
        <header className="z-10 shrink-0 border-b border-line bg-bar pt-safe pl-safe pr-safe backdrop-blur-xl">
          <div className="mx-auto flex h-14 max-w-2xl items-center gap-1 pl-2 pr-4">
            {backLabel ? (
              <button
                type="button"
                onClick={onClose}
                className="flex h-11 shrink-0 items-center gap-0.5 rounded-field pl-1 pr-3 text-[15px] font-semibold text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <ChevronLeftIcon className="h-[22px] w-[22px]" />
                {backLabel}
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                aria-label={closeLabel}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-field text-fg-2 transition hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <CloseIcon className="h-[22px] w-[22px]" />
              </button>
            )}
            {title ? (
              <h1 className="min-w-0 flex-1 truncate font-display text-lg font-bold">{title}</h1>
            ) : (
              <span className="flex-1" />
            )}
            {headerRight}
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto max-w-2xl px-5 py-5">{children}</div>
        </main>

        {footer && (
          <div
            className="shrink-0 border-t border-line bg-bar px-5 pt-3 backdrop-blur-xl"
            style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)" }}
          >
            <div className="mx-auto max-w-2xl">{footer}</div>
          </div>
        )}
      </div>
    </RequireAuth>
  );
}

/** Close a task screen: back to where it was opened from, or to the calendar. */
export function useCloseTask(fallback = "/calendar") {
  const router = useRouter();
  return useCallback(() => {
    if (typeof window !== "undefined" && window.history.length > 1) router.back();
    else router.replace(fallback);
  }, [router, fallback]);
}
