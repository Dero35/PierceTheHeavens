import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import Button from "./Button";
import Sheet, { useSheet } from "./Sheet";

export interface ChoiceAction<T> {
  label: string;
  value: T;
  variant?: "primary" | "secondary" | "tonal" | "danger";
}

export interface ChooseOptions<T> {
  title: string;
  message?: ReactNode;
  actions: ChoiceAction<T>[];
  cancelLabel?: string;
}

export interface ConfirmOptions {
  title: string;
  message?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Red confirm button (delete, log out…). */
  destructive?: boolean;
}

export interface DialogApi {
  /** Replaces window.confirm(). Resolves to true only when confirmed. */
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  /** Action sheet: resolves to the picked action's value, or null when cancelled. */
  choose: <T>(options: ChooseOptions<T>) => Promise<T | null>;
}

interface PendingRequest {
  /** Unique per dialog, so every dialog gets a freshly mounted sheet. */
  id: number;
  options: ChooseOptions<unknown>;
  resolve: (value: unknown) => void;
}

const DialogContext = createContext<DialogApi | null>(null);

export function DialogProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<PendingRequest | null>(null);
  const requestRef = useRef<PendingRequest | null>(null);
  const resultRef = useRef<unknown>(null);
  const nextId = useRef(0);

  const choose = useCallback(
    <T,>(options: ChooseOptions<T>) =>
      new Promise<T | null>((resolve) => {
        // A newer dialog replaces one that hasn't been answered yet.
        requestRef.current?.resolve(null);
        nextId.current += 1;
        const next: PendingRequest = {
          id: nextId.current,
          options: options as ChooseOptions<unknown>,
          resolve: resolve as (value: unknown) => void,
        };
        requestRef.current = next;
        resultRef.current = null;
        setRequest(next);
      }),
    [],
  );

  const confirm = useCallback(
    async (options: ConfirmOptions) => {
      const result = await choose<boolean>({
        title: options.title,
        message: options.message,
        cancelLabel: options.cancelLabel,
        actions: [
          {
            label: options.confirmLabel ?? "OK",
            value: true,
            variant: options.destructive ? "danger" : "primary",
          },
        ],
      });
      return result === true;
    },
    [choose],
  );

  const handleClosed = useCallback(() => {
    const finished = requestRef.current;
    requestRef.current = null;
    setRequest(null);
    finished?.resolve(resultRef.current);
  }, []);

  const api = useMemo<DialogApi>(() => ({ confirm, choose }), [confirm, choose]);

  return (
    <DialogContext.Provider value={api}>
      {children}
      {/* key: a dialog opened right after another one closes (menu → "Delete…" → confirm) arrives in the
          same render as the close; without a new key the old, already-closing sheet would be reused and stay hidden. */}
      <Sheet
        key={request?.id ?? 0}
        open={request !== null}
        onClose={handleClosed}
        title={request?.options.title}
        layer="dialog"
        hideClose
      >
        {request && (
          <DialogBody
            options={request.options}
            onPick={(value) => {
              resultRef.current = value;
            }}
          />
        )}
      </Sheet>
    </DialogContext.Provider>
  );
}

export function useDialogs(): DialogApi {
  const context = useContext(DialogContext);
  if (!context) throw new Error("useDialogs must be used inside <DialogProvider>");
  return context;
}

function DialogBody({ options, onPick }: { options: ChooseOptions<unknown>; onPick: (value: unknown) => void }) {
  const { close } = useSheet();
  return (
    <div>
      {options.message && <div className="text-[15px] leading-relaxed text-fg-2">{options.message}</div>}
      <div className="mt-5 flex flex-col gap-2">
        {options.actions.map((action) => (
          <Button
            key={action.label}
            block
            size="lg"
            variant={action.variant ?? "primary"}
            onClick={() => {
              onPick(action.value);
              close();
            }}
          >
            {action.label}
          </Button>
        ))}
        <Button block size="lg" variant="ghost" onClick={close}>
          {options.cancelLabel ?? "Cancel"}
        </Button>
      </div>
    </div>
  );
}
