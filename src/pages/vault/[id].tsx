import Head from "next/head";
import { useRouter } from "next/router";
import { useAppData } from "../../lib/data";
import { formatDate } from "../../lib/dates";
import TaskScreen, { useCloseTask } from "../../components/layout/TaskScreen";
import { InlineLoader } from "../../components/layout/Loaders";
import Markdown from "../../components/vault/Markdown";
import Button from "../../components/ui/Button";
import { Tag } from "../../components/ui/Chip";

export default function VaultEntryPage() {
  const router = useRouter();
  const back = useCloseTask("/vault");
  const { loaded, vaultEntries } = useAppData();
  const entryId = typeof router.query.id === "string" ? router.query.id : null;
  const entry = entryId ? vaultEntries.find((item) => item.id === entryId) ?? null : null;

  return (
    <>
      <Head>
        <title>{entry ? `${entry.title} · Vault` : "Vault · Pierce The Heavens"}</title>
      </Head>
      <TaskScreen title="" backLabel="Vault" onClose={back}>
        {!loaded || !router.isReady ? (
          <InlineLoader label="Loading entry…" />
        ) : !entry ? (
          <div className="flex flex-col items-center gap-4 py-24 text-center">
            <p className="type-section">Entry not found</p>
            <Button variant="secondary" onClick={() => router.replace("/vault")}>
              Back to vault
            </Button>
          </div>
        ) : (
          <article className="flex flex-col gap-6 pb-8">
            <header className="flex flex-col gap-2.5">
              {entry.category && <Tag className="self-start">{entry.category}</Tag>}
              <h1 className="font-display text-[30px] font-extrabold leading-9 tracking-[-0.02em]">{entry.title}</h1>
              <span className="text-[13px] text-fg-3">
                by {entry.creator} · {formatDate(entry.createdAt)}
              </span>
            </header>

            <Markdown source={entry.content} />

            {entry.tags && entry.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 border-t border-line pt-5">
                {entry.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-surface-2 px-3 py-1 text-[13px] font-medium text-fg-2">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </article>
        )}
      </TaskScreen>
    </>
  );
}
