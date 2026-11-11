import { useEffect } from "react";
import { useToast } from "./ui/Toast";
import { SW_UPDATE_EVENT, type SwUpdateDetail } from "../lib/serviceWorker";

/** Shows a toast with an "Update" button when a new app version has been installed. */
export default function ServiceWorkerUpdates() {
  const toast = useToast();

  useEffect(() => {
    const onUpdate = (event: Event) => {
      const { apply } = (event as CustomEvent<SwUpdateDetail>).detail;
      toast.show({
        kind: "info",
        message: "A new version of the app is available.",
        duration: 0,
        action: { label: "Update", onClick: apply },
      });
    };
    window.addEventListener(SW_UPDATE_EVENT, onUpdate);
    return () => window.removeEventListener(SW_UPDATE_EVENT, onUpdate);
  }, [toast]);

  return null;
}
