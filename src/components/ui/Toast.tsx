import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { AlertCircleIcon, CheckCircleIcon, CloseIcon, InfoCircleIcon } from "./icons";

export type ToastKind = "success" | "error" | "info";

export interface ToastOptions {
  message: string;
  kind?: ToastKind;
  /** Time on screen in ms. 0 = stays until dismissed. Default: 3.5 s (errors: 6 s). */
  duration?: number;
  action?: { label: string; onClick: () => void };
}

type ToastShortcut = (message: string, options?: Omit<ToastOptions, "message" | "kind">) => number;

export interface ToastApi {
  show: (options: ToastOptions) => number;
  dismiss: (id: number) => void;
  success: ToastShortcut;
  error: ToastShortcut;
  info: ToastShortcut;
}

interface ToastItem extends ToastOptions {
  id: number;
  leaving: boolean;
}

const ToastContext = createContext<ToastApi | null>(null);

const MAX_VISIBLE = 3;
const LEAVE_ANIMATION_MS = 160;

/** Non-blocking notifications (replaces alert()). Shown at the top, under the status bar. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((all) => all.map((toast) => (toast.id === id ? { ...toast, leaving: true } : toast)));
    window.setTimeout(() => {
      setToasts((all) => all.filter((toast) => toast.id !== id));
    }, LEAVE_ANIMATION_MS);
  }, []);

  const show = useCallback(
    (options: ToastOptions) => {
      nextId.current += 1;
      const id = nextId.current;
      setToasts((all) => [...all.slice(-(MAX_VISIBLE - 1)), { ...options, id, leaving: false }]);
      const duration = options.duration ?? (options.kind === "error" ? 6000 : 3500);
      if (duration > 0) window.setTimeout(() => dismiss(id), duration);
      return id;
    },
    [dismiss],
  );

  const api = useMemo<ToastApi>(
    () => ({
      show,
      dismiss,
      success: (message, options) => show({ ...options, message, kind: "success" }),
      error: (message, options) => show({ ...options, message, kind: "error" }),
      info: (message, options) => show({ ...options, message, kind: "info" }),
    }),
    [show, dismiss],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] flex flex-col items-center gap-2 px-3"
        style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 0.5rem)" }}
      >
        {toasts.map((toast) => (
          <ToastView key={toast.id} toast={toast} onDismiss={() => dismiss(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside <ToastProvider>");
  return context;
}

const KIND_ICON: Record<ToastKind, ReactNode> = {
  success: <CheckCircleIcon className="h-5 w-5 text-accent" />,
  error: <AlertCircleIcon className="h-5 w-5 text-danger" />,
  info: <InfoCircleIcon className="h-5 w-5 text-fg-2" />,
};

function ToastView({ toast, onDismiss }: { toast: ToastItem; onDismiss: () => void }) {
  const kind = toast.kind ?? "info";
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={`pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl border border-line-strong bg-surface-2 py-3 pl-4 pr-2 text-sm text-fg shadow-xl ${
        toast.leaving ? "animate-toast-out" : "animate-toast-in"
      }`}
    >
      <span className="shrink-0">{KIND_ICON[kind]}</span>
      <p className="min-w-0 flex-1 leading-snug">{toast.message}</p>
      {toast.action && (
        <button
          type="button"
          onClick={() => {
            toast.action?.onClick();
            onDismiss();
          }}
          className="shrink-0 rounded-lg px-2.5 py-1.5 font-semibold text-accent-text transition-colors hover:bg-accent-soft"
        >
          {toast.action.label}
        </button>
      )}
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-fg-3 transition-colors hover:text-fg"
      >
        <CloseIcon className="h-4 w-4" />
      </button>
    </div>
  );
}
