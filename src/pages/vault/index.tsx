import { useMemo, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import type { VaultEntry } from "../../types";
import { useAppData } from "../../lib/data";
import { formatDate } from "../../lib/dates";
import { pluralize } from "../../lib/workouts";
import TabScreen from "../../components/layout/TabScreen";
import { InlineLoader } from "../../components/layout/Loaders";
import { stripMarkdown } from "../../components/vault/Markdown";
import { Chip, Tag } from "../../components/ui/Chip";
import { SearchField } from "../../components/ui/TextField";
import { ChevronRightIcon } from "../../components/ui/icons";

/** Warm-ups and cool-downs are shown as quick tiles (handy during a workout). */
const ROUTINE_CATEGORIES = new Set(["warm-up", "warmup", "cool-down", "cooldown"]);
const isRoutine = (entry: VaultEntry) => ROUTINE_CATEGORIES.has((entry.category ?? "").toLowerCase());
const categoryLabel = (category: string) => category.charAt(0).toUpperCase() + category.slice(1);

export default function VaultPage() {
  const { loaded, vaultEntries } = useAppData();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of vaultEntries) {
      if (entry.category) counts.set(entry.category, (counts.get(entry.category) ?? 0) + 1);
    }
    return [...counts.keys()].sort((a, b) => Number(ROUTINE_CATEGORIES.has(b.toLowerCase())) - Number(ROUTINE_CATEGORIES.has(a.toLowerCase())));
  }, [vaultEntries]);

  const search = query.trim().toLowerCase();
  const filtered = vaultEntries.filter(
    (entry) =>
      (!category || entry.category === category) &&
      (!search ||
        entry.title.toLowerCase().includes(search) ||
        entry.content.toLowerCase().includes(search) ||
        entry.creator.toLowerCase().includes(search) ||
        entry.tags?.some((tag) => tag.toLowerCase().includes(search))),
  );
  const routines = filtered.filter(isRoutine);
  const guides = filtered.filter((entry) => !isRoutine(entry));

  return (
    <>
      <Head>
        <title>Vault · Pierce The Heavens</title>
      </Head>
      <TabScreen active="vault">
        <div className="flex flex-col gap-4">
          <header className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-3">
              <h1 className="type-display">Vault</h1>
              {loaded && <span className="text-[13px] font-medium text-fg-3">{pluralize(vaultEntries.length, "entry", "entries")}</span>}
            </div>
            <p className="text-sm text-fg-2">Workout tips, routines and training knowledge.</p>
          </header>

          {!loaded ? (
            <InlineLoader label="Loading vault…" />
          ) : vaultEntries.length === 0 ? (
            <p className="rounded-card border border-line bg-surface px-6 py-12 text-center text-sm text-fg-2">
              The vault is empty. Entries added to the database show up here.
            </p>
          ) : (
            <>
              <SearchField label="Search entries" placeholder="Search entries" value={query} onChange={(event) => setQuery(event.target.value)} />
              {categories.length > 1 && (
                <div className="-mx-5 flex gap-2 overflow-x-auto px-5">
                  <Chip selected={category === null} onClick={() => setCategory(null)}>
                    All
                  </Chip>
                  {categories.map((item) => (
                    <Chip key={item} selected={category === item} onClick={() => setCategory(category === item ? null : item)}>
                      {categoryLabel(item)}
                    </Chip>
                  ))}
                </div>
              )}

              {routines.length > 0 && (
                <section aria-labelledby="routines-heading" className="flex flex-col gap-3 pt-2">
                  <div className="flex items-baseline justify-between">
                    <h2 id="routines-heading" className="type-section">
                      Before &amp; after training
                    </h2>
                    <span className="text-[13px] text-fg-3">{routines.length}</span>
                  </div>
                  <div className="-mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1">
                    {routines.map((entry) => (
                      <Link
                        key={entry.id}
                        href={`/vault/${entry.id}`}
                        className="flex min-h-[152px] w-[172px] shrink-0 flex-col justify-between gap-3 rounded-card border border-line bg-surface p-3.5"
                      >
                        {entry.category && <Tag className="self-start">{entry.category}</Tag>}
                        <span className="line-clamp-3 font-display text-base font-bold leading-[21px]">{entry.title}</span>
                        <span className="flex items-center justify-between text-xs text-fg-3">
                          Routine
                          <ChevronRightIcon className="h-4 w-4" />
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {guides.length > 0 && (
                <section aria-labelledby="guides-heading" className="flex flex-col gap-2.5 pt-2">
                  <div className="flex items-baseline justify-between">
                    <h2 id="guides-heading" className="type-section">
                      Guides
                    </h2>
                    <span className="text-[13px] text-fg-3">{guides.length}</span>
                  </div>
                  {guides.map((entry) => (
                    <Link key={entry.id} href={`/vault/${entry.id}`} className="flex flex-col gap-2 rounded-card border border-line bg-surface p-4">
                      <span className="flex items-center justify-between gap-2">
                        {entry.category ? <Tag>{entry.category}</Tag> : <span />}
                        <span className="text-xs text-fg-3">{formatDate(entry.createdAt)}</span>
                      </span>
                      <span className="font-display text-base font-bold leading-[21px]">{entry.title}</span>
                      <span className="line-clamp-2 text-[13px] leading-[19px] text-fg-2">{stripMarkdown(entry.content)}</span>
                    </Link>
                  ))}
                </section>
              )}

              {filtered.length === 0 && <p className="py-10 text-center text-sm text-fg-3">No entries match your search.</p>}
            </>
          )}
        </div>
      </TabScreen>
    </>
  );
}
