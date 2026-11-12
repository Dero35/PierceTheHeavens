import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { CloseIcon } from "./icons";

interface SheetContextValue {
  /** Closes the sheet with its exit animation. onClose runs once it has finished. */
  close: () => void;
}

const SheetContext = createContext<SheetContextValue | null>(null);

/** Access the surrounding <Sheet> from its content, e.g. to close it from a button. */
export function useSheet(): SheetContextValue {
  const context = useContext(SheetContext);
  if (!context) throw new Error("useSheet must be used inside <Sheet>");
  return context;
}

export interface SheetProps {
  open: boolean;
  /** Runs after the sheet has finished closing (overlay tap, Esc, swipe down, × button or useSheet().close()). */
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Sticky area under the scrollable content, e.g. the main action buttons. */
  footer?: ReactNode;
  /** false = can only be closed from code (no overlay tap, Esc or swipe). */
  dismissible?: boolean;
  /** "dialog" stacks above other sheets and the legacy modals (used for confirmations). */
  layer?: "sheet" | "dialog";
  /** Hides the × button in the header. */
  hideClose?: boolean;
  /** Non-scrolling area under the title (search field, filter chips). */
  toolbar?: ReactNode;
  /** Almost the full screen height (long pickers), instead of fitting the content. */
  fullHeight?: boolean;
}

/**
 * Bottom sheet on phones (slides up, swipe the top edge down to close).
 * Centered dialog from the `sm` breakpoint up.
 */
export default function Sheet({ open, ...props }: SheetProps) {
  if (!open || typeof document === "undefined") return null;
  return createPortal(<SheetPanel {...props} />, document.body);
}

type ClosingMode = "animate" | "swipe" | null;

const SWIPE_CLOSE_DISTANCE = 96; // px dragged down before releasing closes the sheet
const CLOSE_FALLBACK_MS = 400; // in case animationend / transitionend never fires

function SheetPanel({
  onClose,
  title,
  description,
  children,
  footer,
  dismissible = true,
  layer = "sheet",
  hideClose = false,
  toolbar,
  fullHeight = false,
}: Omit<SheetProps, "open">) {
  const [closing, setClosing] = useState<ClosingMode>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ pointerId: number; startY: number; dy: number } | null>(null);
  const finishedRef = useRef(false);
  const dismissRef = useRef<() => void>(() => {});
  const titleId = useId();

  const finish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onClose();
  };

  const startClosing = (mode: Exclude<ClosingMode, null>) => {
    if (closing) return;
    setClosing(mode);
    window.setTimeout(finish, CLOSE_FALLBACK_MS);
  };

  const close = () => startClosing("animate");
  const requestDismiss = () => {
    if (dismissible) close();
  };

  // Keep the Esc handler pointing at the latest props without re-subscribing.
  useEffect(() => {
    dismissRef.current = requestDismiss;
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismissRef.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Move focus into the sheet, give it back when the sheet closes.
  useEffect(() => {
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    panelRef.current?.focus({ preventScroll: true });
    return () => previouslyFocused?.focus({ preventScroll: true });
  }, []);

  // Swipe down on the handle/header area (touch only).
  const handleDragStart = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dismissible || closing || event.pointerType !== "touch") return;
    if ((event.target as HTMLElement).closest("button, a, input, textarea, select")) return;
    dragRef.current = { pointerId: event.pointerId, startY: event.clientY, dy: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (panelRef.current) panelRef.current.style.transition = "none";
  };

  const handleDragMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    drag.dy = Math.max(0, event.clientY - drag.startY);
    if (panelRef.current) panelRef.current.style.transform = `translateY(${drag.dy}px)`;
  };

  const handleDragEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    const panel = panelRef.current;
    if (!panel) return;
    panel.style.transition = "transform 200ms cubic-bezier(0.32, 0.72, 0, 1)";
    if (drag.dy > SWIPE_CLOSE_DISTANCE) {
      panel.style.transform = "translateY(100%)";
      startClosing("swipe");
    } else {
      panel.style.transform = "";
    }
  };

  const z = layer === "dialog" ? "z-[65]" : "z-50";
  const panelAnimation =
    closing === "animate"
      ? "animate-sheet-out sm:animate-dialog-out"
      : closing === null
        ? "animate-sheet-in sm:animate-dialog-in"
        : "";

  return (
    <SheetContext.Provider value={{ close }}>
      <div
        aria-hidden="true"
        onClick={requestDismiss}
        className={`app-frame ${z} bg-black/60 ${closing ? "animate-fade-out" : "animate-fade-in"}`}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget && closing === "animate") finish();
        }}
        onTransitionEnd={(event) => {
          if (event.target === event.currentTarget && event.propertyName === "transform" && closing === "swipe") finish();
        }}
        className={[
          `fixed ${z} flex ${fullHeight ? "h-[92dvh] sm:h-[80dvh]" : "max-h-[92dvh]"} flex-col bg-surface pb-safe text-fg shadow-2xl outline-none`,
          "inset-x-0 bottom-frame rounded-t-sheet border-t border-line",
          "sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-full sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-sheet sm:border sm:pb-0",
          panelAnimation,
        ].join(" ")}
      >
        <div
          className="shrink-0 touch-none select-none px-5 pb-2 pt-2.5"
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragEnd}
        >
          <div className="mx-auto h-1.5 w-10 rounded-full bg-line-dashed sm:hidden" aria-hidden="true" />
          {(title || !hideClose) && (
            <div className="flex items-start gap-3 pt-2">
              <div className="min-w-0 flex-1 pt-1">
                {title && (
                  <h2 id={titleId} className="font-display text-lg font-bold leading-tight text-fg">
                    {title}
                  </h2>
                )}
                {description && <p className="mt-1 text-sm text-fg-3">{description}</p>}
              </div>
              {!hideClose && (
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  className="-mr-2 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-fg-2 transition-colors hover:bg-surface-2 hover:text-fg"
                >
                  <CloseIcon className="h-5 w-5" />
                </button>
              )}
            </div>
          )}
        </div>
        {toolbar && <div className="shrink-0 px-5 pb-3">{toolbar}</div>}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">{children}</div>
        {footer && <div className="shrink-0 border-t border-line px-5 py-3">{footer}</div>}
      </div>
    </SheetContext.Provider>
  );
}
