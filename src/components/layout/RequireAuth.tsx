import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/router";
import { useSession } from "../../lib/session";
import { ScreenLoader } from "./Loaders";

/** Renders children only for a signed-in user; otherwise goes to the login page. */
export default function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/");
  }, [status, router]);

  if (status !== "authenticated") return <ScreenLoader />;
  return <>{children}</>;
}
