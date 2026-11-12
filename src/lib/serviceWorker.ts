// Service Worker registration and update handling.
// When a new version has been installed, SW_UPDATE_EVENT is dispatched on window;
// <ServiceWorkerUpdates /> turns it into a toast with an "Update" button.

export const SW_UPDATE_EVENT = "pth:sw-update";
export type SwUpdateDetail = { apply: () => void };

const announceUpdate = (newWorker: ServiceWorker) => {
  const apply = () => {
    newWorker.postMessage({ type: "SKIP_WAITING" });
    // sw.js calls skipWaiting() on install, so the new worker usually controls the page already.
    if (newWorker.state === "activated") {
      window.location.reload();
      return;
    }
    navigator.serviceWorker.addEventListener("controllerchange", () => window.location.reload(), { once: true });
    window.setTimeout(() => window.location.reload(), 3000);
  };
  window.dispatchEvent(new CustomEvent<SwUpdateDetail>(SW_UPDATE_EVENT, { detail: { apply } }));
};

export const registerServiceWorker = () => {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

  // In development the worker would serve cached JS from an earlier run (e.g. demo mode)
  // while the server renders the current code: stale screens and hydration errors.
  // So it never runs there, and a worker left over from before is removed with its caches.
  if (process.env.NODE_ENV !== "production") {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      registrations.forEach((registration) => registration.unregister());
    });
    if ("caches" in window) {
      caches.keys().then((names) => names.filter((name) => name.startsWith("pierce-")).forEach((name) => caches.delete(name)));
    }
    return;
  }

  const register = async () => {
    try {
      const registration = await navigator.serviceWorker.register("/sw.js");
      console.log("SW: Registration successful:", registration.scope);

      registration.addEventListener("updatefound", () => {
        const newWorker = registration.installing;
        if (!newWorker) return;
        console.log("SW: New service worker found");
        newWorker.addEventListener("statechange", () => {
          if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
            console.log("SW: New content available");
            announceUpdate(newWorker);
          }
        });
      });

      const checkForUpdate = () => registration.update().catch(() => {});
      // Check for updates every 5 minutes and whenever the app comes back to the foreground
      window.setInterval(checkForUpdate, 5 * 60 * 1000);
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) checkForUpdate();
      });
    } catch (error) {
      console.error("SW: Registration failed:", error);
    }
  };

  // The load event may already have fired by the time React effects run.
  if (document.readyState === "complete") {
    register();
  } else {
    window.addEventListener("load", register, { once: true });
  }
};

// Force update function (can be called manually)
export const forceUpdate = async () => {
  if ("serviceWorker" in navigator) {
    const registration = await navigator.serviceWorker.getRegistration();
    if (registration) {
      await registration.update();
      console.log("SW: Manual update check completed");
    }
  }
};

// Clear all caches (for troubleshooting)
export const clearAllCaches = async () => {
  if ("caches" in window) {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map((cacheName) => caches.delete(cacheName)));
    console.log("SW: All caches cleared");
  }
};
