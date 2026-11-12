import { useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { useSession } from "../lib/session";
import { useAppData } from "../lib/data";
import { DEMO_MODE } from "../lib/demo";
import TabScreen from "../components/layout/TabScreen";
import PageHeader from "../components/layout/PageHeader";
import Button from "../components/ui/Button";
import { LogoutIcon } from "../components/ui/icons";
import { useDialogs } from "../components/ui/Dialogs";

interface ViewportInfo {
  standalone: boolean;
  innerHeight: number;
  clientHeight: number;
  screenHeight: number;
  visualHeight: number;
  appHeight: number;
  safeTop: number;
  safeBottom: number;
  ios: string;
}

/** Measure the viewport (for debugging the iOS home-screen layout). Called from a tap, not during render. */
function measureViewport(): ViewportInfo {
  const probe = document.createElement("div");
  probe.style.cssText =
    "position:fixed;top:0;left:0;width:0;visibility:hidden;box-sizing:content-box;height:var(--app-height);padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)";
  document.body.appendChild(probe);
  const style = getComputedStyle(probe);
  const info: ViewportInfo = {
    standalone: document.documentElement.classList.contains("standalone"),
    innerHeight: window.innerHeight,
    clientHeight: document.documentElement.clientHeight,
    screenHeight: window.screen.height,
    visualHeight: Math.round(window.visualViewport?.height ?? 0),
    appHeight: Math.round(parseFloat(style.height)),
    safeTop: Math.round(parseFloat(style.paddingTop)),
    safeBottom: Math.round(parseFloat(style.paddingBottom)),
    ios: /OS (\d+[_\d]*)/.exec(navigator.userAgent)?.[1]?.replace(/_/g, ".") ?? "–",
  };
  probe.remove();
  return info;
}

const currentMonthPrefix = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

export default function ProfilePage() {
  const router = useRouter();
  const { user, signOut } = useSession();
  const { loaded, workouts } = useAppData();
  const { confirm } = useDialogs();
  // Hidden display check: tap the avatar 5 times
  const [avatarTaps, setAvatarTaps] = useState(0);
  const [viewport, setViewport] = useState<ViewportInfo | null>(null);

  const tapAvatar = () => {
    const taps = avatarTaps + 1;
    setAvatarTaps(taps);
    if (taps >= 5) setViewport(measureViewport());
  };

  const initial = (user?.name || user?.email || "?").charAt(0).toUpperCase();
  const monthPrefix = currentMonthPrefix();
  const stats = [
    { label: "Workouts", value: workouts.length },
    { label: "Completed", value: workouts.filter((workout) => workout.isCompleted).length },
    { label: "This month", value: workouts.filter((workout) => workout.date.startsWith(monthPrefix)).length },
  ];

  const handleLogout = async () => {
    const confirmed = await confirm({
      title: "Log out?",
      message: "You'll need to sign in again to see your workouts.",
      confirmLabel: "Log out",
      destructive: true,
    });
    if (!confirmed) return;
    await signOut();
    router.replace("/");
  };

  return (
    <>
      <Head>
        <title>Profile · Pierce The Heavens</title>
      </Head>
      <TabScreen active="profile">
        <PageHeader title="Profile" />

        <section className="flex items-center gap-4 rounded-card border border-line bg-surface p-5">
          <button
            type="button"
            onClick={tapAvatar}
            aria-label="Profile picture"
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-line-input bg-surface-2 font-display text-xl font-bold text-accent"
          >
            {initial}
          </button>
          <div className="min-w-0">
            <p className="type-title truncate">{user?.name}</p>
            <p className="type-meta truncate text-fg-3">{user?.email}</p>
          </div>
        </section>

        <section aria-label="Stats" className="mt-3 grid grid-cols-3 gap-3">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col gap-1 rounded-tile border border-line bg-surface p-4">
              <span className="font-display text-2xl font-extrabold tabular-nums">{loaded ? stat.value : "–"}</span>
              <span className="text-xs font-medium text-fg-3">{stat.label}</span>
            </div>
          ))}
        </section>

        <div className="mt-8">
          <Button variant="danger" block onClick={handleLogout}>
            <LogoutIcon className="h-5 w-5" />
            Log out
          </Button>
          {DEMO_MODE && <p className="mt-4 text-center text-xs text-fg-3">Demo mode: changes are not saved.</p>}
        </div>

        {viewport && (
          <section aria-label="Display check" className="mt-6 rounded-tile border border-line bg-surface p-4 font-mono text-xs leading-5 text-fg-2">
            <p className="mb-1 font-sans text-sm font-semibold text-fg">Display check</p>
            <p>iOS {viewport.ios} · {viewport.standalone ? "home-screen app" : "browser"}</p>
            <p>
              screen {viewport.screenHeight} · window {viewport.innerHeight} · html {viewport.clientHeight} · visual {viewport.visualHeight}
            </p>
            <p>
              app height {viewport.appHeight} · safe top {viewport.safeTop} · safe bottom {viewport.safeBottom}
            </p>
            <button type="button" onClick={() => setViewport(measureViewport())} className="mt-2 font-sans text-sm font-semibold text-accent">
              Measure again
            </button>
          </section>
        )}
      </TabScreen>
    </>
  );
}
