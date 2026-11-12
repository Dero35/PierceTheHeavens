import Button from "../ui/Button";

function Spinner() {
  return <span className="h-8 w-8 animate-spin rounded-full border-2 border-line-strong border-t-accent" aria-hidden="true" />;
}

/** Full-screen loader (session check, redirects). */
export function ScreenLoader({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" className="fixed inset-0 flex items-center justify-center gap-3 bg-bg text-fg-2">
      <Spinner />
      <span className="text-sm">{label}</span>
    </div>
  );
}

/** Loader inside a page while its data arrives. */
export function InlineLoader({ label = "Loading workouts…" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-24 text-fg-2">
      <Spinner />
      <span className="text-sm">{label}</span>
    </div>
  );
}

/** The first data load failed: explain and offer a retry (also retried automatically when back online). */
export function ScreenError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="fixed inset-0 flex flex-col items-center justify-center gap-3 bg-bg px-8 text-center text-fg">
      <p className="type-section">Couldn&apos;t load your workouts</p>
      <p className="max-w-xs text-sm text-fg-2">You seem to be offline or the server isn&apos;t responding. Check your connection and try again.</p>
      <Button className="mt-3" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
