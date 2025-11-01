import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { useEffect } from "react";
import { Montserrat } from "next/font/google";
import { registerServiceWorker } from "@/lib/serviceWorker";

const montserrat = Montserrat({
  subsets: ["latin"],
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
    <main className={`${montserrat.className} ${montserrat.variable}`}>
      <Component {...pageProps} />
    </main>
  );
}
