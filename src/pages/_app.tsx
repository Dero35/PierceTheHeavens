import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { useEffect } from "react";
import { Montserrat } from "next/font/google";
import { registerServiceWorker } from "@/lib/serviceWorker";
import { ToastProvider } from "@/components/ui/Toast";
import { DialogProvider } from "@/components/ui/Dialogs";
import ServiceWorkerUpdates from "@/components/ServiceWorkerUpdates";

const montserrat = Montserrat({
  subsets: ["latin", "latin-ext"], // latin-ext = Polish characters (ą, ę, ł…)
  weight: ["400", "500", "600", "700"],
  variable: "--font-primary",
  display: "swap",
});

export default function App({ Component, pageProps }: AppProps) {
  useEffect(() => {
    // Register service worker with auto-update functionality
    registerServiceWorker();
  }, []);

  return (
    <ToastProvider>
      <DialogProvider>
        {/* Font variable on :root so sheets and toasts (portals outside the wrapper) use Montserrat too */}
        <style jsx global>{`
          :root {
            --font-primary: ${montserrat.style.fontFamily};
          }
        `}</style>
        <ServiceWorkerUpdates />
        <div className={`${montserrat.className} ${montserrat.variable}`}>
          <Component {...pageProps} />
        </div>
      </DialogProvider>
    </ToastProvider>
  );
}
