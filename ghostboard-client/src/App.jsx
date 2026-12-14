import { useCallback, useEffect, useRef, useState } from "react";
import * as api from "./api";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Drift from "./components/Drift";
import Board from "./components/Board";
import NoteDialog from "./components/NoteDialog";
import Noise from "./components/reactbits/Noise";
import { useToast } from "./components/Toaster";

const PAGE_SIZE = 12;

function readNoteParam() {
  return new URLSearchParams(window.location.search).get("note");
}

function setNoteParam(id) {
  const url = new URL(window.location.href);
  if (id) url.searchParams.set("note", id);
  else url.searchParams.delete("note");
  window.history.replaceState(null, "", url);
}

export default function App() {
  const toast = useToast();

  const [notes, setNotes] = useState([]);
  const [status, setStatus] = useState("loading");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [sort, setSort] = useState("hot");
  const [mood, setMood] = useState(null);
  const [stats, setStats] = useState(null);
  const [drift, setDrift] = useState([]);

  const [openId, setOpenId] = useState(readNoteParam);
  const [openNote, setOpenNote] = useState(null);
  const requestRef = useRef(0);

  const loadStats = useCallback(() => {
    api.getStats().then(setStats).catch(() => {});
  }, []);

  const loadDrift = useCallback(() => {
    api
      .getFeed({ sort: "new", limit: 14 })
      .then((r) => setDrift(r.data))
      .catch(() => {});
  }, []);

  const loadFirstPage = useCallback(async (nextSort, nextMood) => {
    const ticket = ++requestRef.current;
    setStatus("loading");
    try {
      const res = await api.getFeed({ page: 1, limit: PAGE_SIZE, sort: nextSort, mood: nextMood });
      if (ticket !== requestRef.current) return;
      setNotes(res.data);
      setPage(1);
      setTotalPages(res.totalPages);
      setStatus("ready");
    } catch {
      if (ticket === requestRef.current) setStatus("error");
    }
  }, []);

  useEffect(() => {
    loadFirstPage(sort, mood);
  }, [sort, mood, loadFirstPage]);

  useEffect(() => {
    loadStats();
    loadDrift();
  }, [loadStats, loadDrift]);

  // Opening a note: use the copy already on the board, or fetch it (shared links).
  useEffect(() => {
    setNoteParam(openId);
    if (!openId) {
      setOpenNote(null);
      return;
    }
    const local = notes.find((n) => n._id === openId);
    if (local) {
      setOpenNote(local);
      return;
    }
    let alive = true;
    api
      .getConfession(openId)
      .then((n) => alive && setOpenNote(n))
      .catch((e) => {
        if (!alive) return;
        toast.error(e.status === 404 ? "That note isn't on the board anymore." : e.message);
        setOpenId(null);
      });
    return () => {
      alive = false;
    };
    // Only refetch when the open note changes, not on every board update.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId]);

  const patchNote = useCallback((id, patch) => {
    setNotes((list) => list.map((n) => (n._id === id ? { ...n, ...patch } : n)));
    setOpenNote((n) => (n && n._id === id ? { ...n, ...patch } : n));
  }, []);

  async function loadMore() {
    setLoadingMore(true);
    try {
      const res = await api.getFeed({ page: page + 1, limit: PAGE_SIZE, sort, mood });
      setNotes((list) => {
        const seen = new Set(list.map((n) => n._id));
        return [...list, ...res.data.filter((n) => !seen.has(n._id))];
      });
      setPage(page + 1);
      setTotalPages(res.totalPages);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoadingMore(false);
    }
  }

  async function handlePost(data) {
    try {
      await api.postConfession(data);
      toast.info("Pinned to the board");
      loadStats();
      loadDrift();
      if (sort === "new" && !mood) loadFirstPage("new", null);
      setSort("new");
      setMood(null);
      document.getElementById("board")?.scrollIntoView({ behavior: "smooth" });
      return true;
    } catch (e) {
      toast.error(e.message);
      return false;
    }
  }

  async function handleVote(id, value) {
    const current = notes.find((n) => n._id === id) ?? (openNote?._id === id ? openNote : null);
    if (!current) return;
    const before = { score: current.score, myVote: current.myVote };
    patchNote(id, { score: current.score - current.myVote + value, myVote: value });
    try {
      const res = await api.vote(id, value);
      patchNote(id, { score: res.score, myVote: res.myVote, votesCount: res.votesCount });
    } catch (e) {
      patchNote(id, before);
      toast.error(e.message);
    }
  }

  async function handleReport(id) {
    try {
      const res = await api.report(id);
      if (res.hidden) {
        setNotes((list) => list.filter((n) => n._id !== id));
        setOpenId(null);
        toast.info("Reported. The note has been taken down.");
      } else {
        patchNote(id, { hasReported: true });
        toast.info("Reported. Thanks for looking out.");
      }
    } catch (e) {
      toast.error(e.message);
    }
  }

  async function handleDelete(id) {
    try {
      await api.deleteConfession(id);
      setNotes((list) => list.filter((n) => n._id !== id));
      setDrift((list) => list.filter((n) => n._id !== id));
      setOpenId(null);
      toast.info("Note deleted");
      loadStats();
    } catch (e) {
      toast.error(e.message);
    }
  }

  const closeDialog = useCallback(() => setOpenId(null), []);

  return (
    <>
      <Noise opacity={0.07} fps={0} fixed zIndex={0} blendMode="overlay" />

      <div className="relative z-10 flex min-h-screen flex-col">
        <a
          href="#board"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-chalk focus:px-3 focus:py-2 focus:text-ink"
        >
          Skip to the board
        </a>

        <Header last24h={stats?.last24h ?? 0} />

        <main className="flex-1">
          <Hero stats={stats} onPost={handlePost} />
          <Drift notes={drift} onOpen={setOpenId} />
          <Board
            notes={notes}
            status={status}
            sort={sort}
            mood={mood}
            moodCounts={stats?.moods}
            hasMore={page < totalPages}
            loadingMore={loadingMore}
            onSort={setSort}
            onMood={setMood}
            onMore={loadMore}
            onRetry={() => loadFirstPage(sort, mood)}
            onVote={handleVote}
            onOpen={setOpenId}
            onWrite={() => {
              window.scrollTo({ top: 0, behavior: "smooth" });
              setTimeout(() => document.querySelector("form input")?.focus(), 400);
            }}
          />
        </main>

        <footer className="mx-auto w-full max-w-6xl border-t border-dusk-2 px-5 py-8 text-sm text-mist sm:px-8">
          <p className="m-0 max-w-[60ch]">
            No accounts. Your notes and votes are linked only to a random id kept in this
            browser; clear your site data and they're no longer yours to delete.
          </p>
          <p className="mt-2 mb-0">Made by Devex.</p>
        </footer>
      </div>

      <NoteDialog
        note={openNote}
        loading={Boolean(openId) && !openNote}
        onClose={closeDialog}
        onVote={handleVote}
        onReport={handleReport}
        onDelete={handleDelete}
        onReplyCount={(id, d) => {
          const target = notes.find((n) => n._id === id) ?? openNote;
          if (target) patchNote(id, { replyCount: (target.replyCount ?? 0) + d });
        }}
      />
    </>
  );
}
