import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "../types";
import { authService } from "./auth";
import { DEMO_MODE, DEMO_USER } from "./demo";

export type SessionStatus = "loading" | "authenticated" | "unauthenticated";

interface SessionValue {
  status: SessionStatus;
  user: User | null;
  /** Signs in and updates the session right away (no wait for the auth event). */
  signIn: (email: string, password: string) => Promise<User | null>;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionValue | null>(null);

const SUPABASE_CONFIGURED = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

/**
 * Who is signed in, shared by every page.
 * The initial state comes from the session stored on the device (no network),
 * so an offline gym doesn't kick you back to the login screen.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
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

  const value = useMemo<SessionValue>(() => ({ status, user, signIn, signOut }), [status, user, signIn, signOut]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const context = useContext(SessionContext);
  if (!context) throw new Error("useSession must be used inside <SessionProvider>");
  return context;
}
