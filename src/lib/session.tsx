import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import type { User } from "../types";
import { authService } from "./auth";
import { isSupabaseConfigured } from "./supabase";
import { DEMO_MODE, DEMO_USER } from "./demo";

export type SessionStatus = "loading" | "authenticated" | "unauthenticated";

interface SessionValue {
  status: SessionStatus;
  user: User | null;
  /** Signs in and updates the session right away (no wait for the auth event). */
  signIn: (email: string, password: string) => Promise<User | null>;
  signOut: () => Promise<void>;
  /** False when Supabase isn't set up on this machine (and it's not demo mode): login can't work. */
  configured: boolean;
}

const SessionContext = createContext<SessionValue | null>(null);

const SUPABASE_CONFIGURED = isSupabaseConfigured;

const subscribeNothing = () => () => {};
/** False while rendering on the server and during hydration, true afterwards. */
const useHydrated = () => useSyncExternalStore(subscribeNothing, () => true, () => false);

/**
 * Who is signed in, shared by every page.
 * The initial state comes from the session stored on the device (no network),
 * so an offline gym doesn't kick you back to the login screen.
 *
 * The server can't know who is signed in, so the server render and the first
 * client render (hydration) always say "loading"; the real status follows right after.
 * That keeps the server HTML and the first client render identical (no hydration errors).
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const [user, setUser] = useState<User | null>(DEMO_MODE ? DEMO_USER : null);
  const [status, setStatus] = useState<SessionStatus>(
    DEMO_MODE ? "authenticated" : SUPABASE_CONFIGURED ? "loading" : "unauthenticated",
  );

  useEffect(() => {
    if (DEMO_MODE || !SUPABASE_CONFIGURED) return;
    // Fires once with the stored session (INITIAL_SESSION), then on every sign in / out.
    const { data } = authService.onAuthStateChange((changed) => {
      setUser(changed);
      setStatus(changed ? "authenticated" : "unauthenticated");
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!DEMO_MODE && !SUPABASE_CONFIGURED) return null;
    const signedIn = DEMO_MODE ? DEMO_USER : await authService.login(email, password);
    if (signedIn) {
      setUser(signedIn);
      setStatus("authenticated");
    }
    return signedIn;
  }, []);

  const signOut = useCallback(async () => {
    if (!DEMO_MODE) await authService.logout();
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  const value = useMemo<SessionValue>(
    () => ({
      status: hydrated ? status : "loading",
      user: hydrated ? user : null,
      signIn,
      signOut,
      configured: DEMO_MODE || SUPABASE_CONFIGURED,
    }),
    [hydrated, status, user, signIn, signOut],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const context = useContext(SessionContext);
  if (!context) throw new Error("useSession must be used inside <SessionProvider>");
  return context;
}
