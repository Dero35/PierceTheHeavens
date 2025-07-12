import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { useEffect } from "react";
import { registerServiceWorker } from "@/lib/serviceWorker";

export default function App({ Component, pageProps }: AppProps) {
  useEffect(() => {
    // Register service worker with auto-update functionality
    registerServiceWorker();
  }, []);

  return <Component {...pageProps} />;
}
