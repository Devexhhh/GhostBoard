import { useEffect, useState } from "react";
import { FireIcon, ClockIcon, TrophyIcon, ArrowClockwiseIcon } from "@phosphor-icons/react";
import { MOODS } from "../lib/moods";
import { cn } from "../lib/utils";
import NoteCard from "./NoteCard";

const SORTS = [
  { key: "hot", label: "Hot", Icon: FireIcon },
  { key: "new", label: "Newest", Icon: ClockIcon },
  { key: "top", label: "Most votes", Icon: TrophyIcon },
];

function Toolbar({ sort, mood, moodCounts, onSort, onMood }) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div role="radiogroup" aria-label="Sort notes" className="flex w-fit gap-1 rounded-xl bg-dusk p-1">
        {SORTS.map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={sort === key}
            onClick={() => onSort(key)}
            className={cn(
              "flex items-center gap-1.5 rounded-lg border-0 px-3.5 py-2 text-sm font-medium transition-colors",
              sort === key ? "bg-chalk text-ink" : "bg-transparent text-mist hover:text-chalk"
            )}
          >
            <Icon size={16} weight={sort === key ? "fill" : "regular"} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5" aria-label="Filter by mood" role="group">
        {MOODS.map(({ key, label, Icon, paper }) => {
          const active = mood === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => onMood(active ? null : key)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors",
                active ? "border-transparent text-ink" : "border-dusk-2 bg-transparent text-mist hover:text-chalk"
              )}
              style={active ? { backgroundColor: paper } : undefined}
            >
              <Icon size={16} weight="fill" style={active ? undefined : { color: paper }} aria-hidden="true" />
              {label}
              {moodCounts?.[key] > 0 && (
                <span className={cn("tabular-nums", active ? "text-ink-soft" : "text-mist/70")}>
                  {moodCounts[key]}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Deals notes into columns left to right, so reading order stays row by row.
function useColumnCount() {
  const query = () => (window.matchMedia("(min-width: 1024px)").matches ? 3 : window.matchMedia("(min-width: 640px)").matches ? 2 : 1);
  const [count, setCount] = useState(query);
  useEffect(() => {
    const update = () => setCount(query());
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return count;
}

function Masonry({ items, render }) {
  const count = useColumnCount();
  const columns = Array.from({ length: count }, () => []);
  items.forEach((item, i) => columns[i % count].push(item));
  return (
    <div className="grid items-start gap-7 sm:grid-cols-2 lg:grid-cols-3">
      {columns.map((col, i) => (
        <div key={i} className="flex flex-col gap-7">
          {col.map(render)}
        </div>
      ))}
    </div>
  );
}

function SkeletonNotes() {
  return (
    <div aria-hidden="true">
      <Masonry
        items={[180, 240, 150, 210, 260, 170]}
        render={(h, i) => <div key={i} className="animate-pulse rounded-[3px] bg-dusk" style={{ height: h }} />}
      />
    </div>
  );
}

export default function Board({
  notes,
  status,
  sort,
  mood,
  moodCounts,
  hasMore,
  loadingMore,
  onSort,
  onMood,
  onMore,
  onRetry,
  onVote,
  onOpen,
  onWrite,
}) {
  const moodLabel = MOODS.find((m) => m.key === mood)?.label.toLowerCase();

  return (
    <section id="board" aria-labelledby="board-title" className="mx-auto w-full max-w-6xl scroll-mt-6 px-5 pb-20 sm:px-8">
      <h2 id="board-title" className="mt-10 mb-6 text-3xl font-bold tracking-tight">
        The board
      </h2>

      <Toolbar sort={sort} mood={mood} moodCounts={moodCounts} onSort={onSort} onMood={onMood} />

      <div className="mt-10" aria-busy={status === "loading"}>
        {status === "loading" && <SkeletonNotes />}

        {status === "error" && (
          <div className="rounded-2xl bg-dusk p-8 text-center">
            <p className="m-0 text-lg font-semibold">The board didn't load.</p>
            <p className="mt-1 mb-5 text-mist">The server may be down or still starting up.</p>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 rounded-lg border-0 bg-chalk px-4 py-2 font-semibold text-ink"
            >
              <ArrowClockwiseIcon size={18} weight="bold" aria-hidden="true" />
              Try again
            </button>
          </div>
        )}

        {status === "ready" && notes.length === 0 && (
          <div className="rounded-2xl border border-dashed border-dusk-2 p-10 text-center">
            <p className="m-0 text-lg font-semibold">
              {mood ? `No ${moodLabel} notes yet.` : "The board is empty."}
            </p>
            <p className="mt-1 mb-5 text-mist">
              {mood ? "Be the first to pin one, or clear the filter." : "Pin the first note."}
            </p>
            <button
              type="button"
              onClick={onWrite}
              className="rounded-lg border-0 bg-chalk px-4 py-2 font-semibold text-ink"
            >
              Write a note
            </button>
          </div>
        )}

        {status === "ready" && notes.length > 0 && (
          <>
            <Masonry
              items={notes}
              render={(n) => <NoteCard key={n._id} note={n} onVote={onVote} onOpen={onOpen} />}
            />
            {hasMore && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={onMore}
                  disabled={loadingMore}
                  className="rounded-xl border border-dusk-2 bg-dusk px-6 py-3 font-semibold text-chalk transition-colors hover:bg-dusk-2 disabled:opacity-60"
                >
                  {loadingMore ? "Loading…" : "Show more notes"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
