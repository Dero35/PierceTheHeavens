import { useState } from "react";
import Head from "next/head";
import type { VaultEntry } from "../types";
import { useAppData } from "../lib/data";
import TabScreen from "../components/layout/TabScreen";
import { InlineLoader } from "../components/layout/Loaders";
import Vault from "../components/Vault";
import VaultView from "../components/VaultView";

// Step 2 of the redesign: new shell around the existing vault (redesigned in a later step).
export default function VaultPage() {
  const { loaded, vaultEntries } = useAppData();
  const [viewingEntry, setViewingEntry] = useState<VaultEntry | null>(null);

  return (
    <>
      <Head>
        <title>Vault · Pierce The Heavens</title>
      </Head>
      <TabScreen active="vault">
        {loaded ? <Vault vaultEntries={vaultEntries} onEntryView={setViewingEntry} /> : <InlineLoader label="Loading vault…" />}
      </TabScreen>
      {viewingEntry && <VaultView entry={viewingEntry} onClose={() => setViewingEntry(null)} />}
    </>
  );
}
