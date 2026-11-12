import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/router";
import { useSession } from "../../lib/session";
import { useAppData } from "../../lib/data";
import { ScreenError, ScreenLoader } from "./Loaders";

/** Renders children only for a signed-in user; otherwise goes to the login page. */
export default function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useSession();
  const { loadError, retry } = useAppData();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/");
  }, [status, router]);

  // Couldn't load (offline): try again by itself as soon as the connection is back
  useEffect(() => {
    if (!loadError) return;
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, [loadError, retry]);

  if (status !== "authenticated") return <ScreenLoader />;
  if (loadError) return <ScreenError onRetry={retry} />;
  return <>{children}</>;
}
