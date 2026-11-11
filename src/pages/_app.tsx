import "@/styles/globals.css";
import type { AppProps } from "next/app";
import Head from "next/head";
import { useEffect, type ReactNode } from "react";
import { Inter, Montserrat } from "next/font/google";
import { registerServiceWorker } from "@/lib/serviceWorker";
import { SessionProvider, useSession } from "@/lib/session";
import { DataProvider } from "@/lib/data";
import { ToastProvider } from "@/components/ui/Toast";
import { DialogProvider } from "@/components/ui/Dialogs";
import ServiceWorkerUpdates from "@/components/ServiceWorkerUpdates";

// UI kit: Inter for the interface and numbers, Montserrat for headings.
// latin-ext = Polish characters (ą, ę, ł…) in workout and exercise names.
const inter = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700", "800"],
  variable: "--font-montserrat",
  display: "swap",
});

/** Data store scoped to the signed-in user: a new key = a fresh store after logout / login. */
function UserData({ children }: { children: ReactNode }) {
  const { user } = useSession();
  const userId = user?.id ?? null;
  return (
    <DataProvider key={userId ?? "signed-out"} userId={userId}>
      {children}
    </DataProvider>
  );
}

export default function App({ Component, pageProps }: AppProps) {
  useEffect(() => {
    // Register service worker with auto-update functionality
    registerServiceWorker();
  }, []);

  return (
    <ToastProvider>
      <DialogProvider>
        <SessionProvider>
          <UserData>
            <Head>
              <meta
                name="viewport"
                content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"
              />
            </Head>
            {/* Font variables on :root, so sheets and toasts (portals outside the wrapper) get them too */}
            <style jsx global>{`
              :root {
                --font-inter: ${inter.style.fontFamily};
                --font-montserrat: ${montserrat.style.fontFamily};
              }
            `}</style>
            <ServiceWorkerUpdates />
            <div className={`${inter.variable} ${montserrat.variable}`}>
              <Component {...pageProps} />
            </div>
          </UserData>
        </SessionProvider>
      </DialogProvider>
    </ToastProvider>
  );
}
