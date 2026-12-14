import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  XIcon,
  LinkSimpleIcon,
  FlagIcon,
  TrashIcon,
  PaperPlaneTiltIcon,
} from "@phosphor-icons/react";
import { getReplies, postReply } from "../api";
import { moodOf } from "../lib/moods";
import { timeAgo } from "../lib/utils";
import { useToast } from "./Toaster";
import VoteControl from "./VoteControl";

const REPLY_MAX = 500;

function Replies({ noteId, onCountChange }) {
  const [replies, setReplies] = useState(null);
  const [error, setError] = useState(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const toast = useToast();
  const id = useId();

  useEffect(() => {
    let alive = true;
    getReplies(noteId)
      .then((r) => alive && setReplies(r))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [noteId]);

  async function send(e) {
    e.preventDefault();
    if (draft.trim().length < 2) return;
    setSending(true);
    try {
      const reply = await postReply(noteId, draft.trim());
      setReplies((r) => [...(r ?? []), reply]);
      onCountChange(1);
      setDraft("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <section aria-labelledby={`${id}-h`} className="mt-8">
      <h3 id={`${id}-h`} className="m-0 text-lg font-semibold text-chalk">
        Replies{replies?.length ? ` (${replies.length})` : ""}
      </h3>

      {error && <p className="text-mist">{error}</p>}
      {!replies && !error && <p className="text-mist">Loading replies…</p>}
      {replies?.length === 0 && (
        <p className="mt-2 text-mist">No replies yet. Say something kind.</p>
      )}

      {replies?.length > 0 && (
        <ol className="m-0 mt-4 flex list-none flex-col gap-3 p-0">
          {replies.map((r) => (
            <li key={r._id} className="rounded-xl bg-dusk-2/60 px-4 py-3">
              <p className="m-0 font-serif text-[1.0625rem] leading-relaxed whitespace-pre-line text-chalk">
                {r.body}
              </p>
              <p className="mt-1.5 mb-0 flex gap-2 text-sm text-mist">
                <time dateTime={r.createdAt}>{timeAgo(r.createdAt)}</time>
                {r.isAuthor && <span className="font-semibold text-chalk">Writer of the note</span>}
                {r.isMine && !r.isAuthor && <span className="font-semibold text-chalk">You</span>}
              </p>
            </li>
          ))}
        </ol>
      )}

      <form onSubmit={send} className="mt-4">
        <label htmlFor={`${id}-r`} className="sr-only">Write a reply</label>
        <div className="flex items-end gap-2 rounded-xl border border-dusk-2 bg-night p-2 focus-within:border-mist">
          <textarea
            id={`${id}-r`}
            value={draft}
            maxLength={REPLY_MAX}
            rows={2}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send(e);
            }}
            placeholder="Reply anonymously"
            className="min-h-[3rem] flex-1 resize-none border-0 bg-transparent px-2 py-1.5 font-serif text-[1.0625rem] text-chalk placeholder:text-mist/70 focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || draft.trim().length < 2}
            className="flex items-center gap-1.5 rounded-lg border-0 bg-chalk px-3.5 py-2 text-sm font-semibold text-ink disabled:opacity-40"
          >
            <PaperPlaneTiltIcon size={16} weight="bold" aria-hidden="true" />
            Reply
          </button>
        </div>
      </form>
    </section>
  );
}

export default function NoteDialog({ note, loading, onClose, onVote, onReport, onDelete, onReplyCount }) {
  const closeRef = useRef(null);
  const panelRef = useRef(null);
  const toast = useToast();
  const titleId = useId();
  const open = Boolean(note) || loading;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll(
          'button:not(:disabled), textarea, [href], input, [tabindex]:not([tabindex="-1"])'
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previous?.focus?.();
    };
  }, [open, onClose]);

  async function copyLink() {
    const url = `${window.location.origin}${window.location.pathname}?note=${note._id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.info("Link copied");
    } catch {
      toast.error("Couldn't copy. The link is in your address bar.");
    }
  }

  const mood = note ? moodOf(note.mood) : null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0d0c17]/75 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-dusk p-5 sm:rounded-3xl sm:p-7"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex gap-1">
                {note && (
                  <>
                    <button type="button" onClick={copyLink} className="flex items-center gap-1.5 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-sm text-mist hover:bg-dusk-2 hover:text-chalk">
                      <LinkSimpleIcon size={18} aria-hidden="true" /> Copy link
                    </button>
                    {note.isMine ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm("Delete this note and its replies? This can't be undone.")) onDelete(note._id);
                        }}
                        className="flex items-center gap-1.5 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-sm text-mist hover:bg-dusk-2 hover:text-chalk"
                      >
                        <TrashIcon size={18} aria-hidden="true" /> Delete
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={note.hasReported}
                        onClick={() => {
                          if (window.confirm("Report this note? Notes with 5 reports are taken down.")) onReport(note._id);
                        }}
                        className="flex items-center gap-1.5 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-sm text-mist hover:bg-dusk-2 hover:text-chalk disabled:opacity-50 disabled:hover:bg-transparent"
                      >
                        <FlagIcon size={18} aria-hidden="true" /> {note.hasReported ? "Reported" : "Report"}
                      </button>
                    )}
                  </>
                )}
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="rounded-lg border-0 bg-transparent p-2 text-mist hover:bg-dusk-2 hover:text-chalk"
              >
                <XIcon size={20} weight="bold" />
              </button>
            </div>

            {!note && <p className="py-10 text-center text-mist">Finding that note…</p>}

            {note && (
              <>
                <article className="rounded-[3px] px-6 pt-6 pb-4 text-ink shadow-note" style={{ backgroundColor: mood.paper }}>
                  <p className="m-0 flex items-center gap-1.5 text-sm text-ink-soft">
                    <mood.Icon size={16} weight="fill" aria-hidden="true" />
                    {mood.label}
                    <span aria-hidden="true">/</span>
                    <time dateTime={note.createdAt}>{timeAgo(note.createdAt)}</time>
                  </p>
                  <h2 id={titleId} className="mt-2 mb-0 text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">
                    {note.title}
                  </h2>
                  <p className="mt-3 mb-0 max-w-[62ch] font-serif text-[1.1875rem] leading-relaxed whitespace-pre-line">
                    {note.body}
                  </p>
                  <div className="mt-5 border-t border-ink/15 pt-3">
                    <VoteControl size="lg" score={note.score} myVote={note.myVote} onVote={(v) => onVote(note._id, v)} />
                  </div>
                </article>
                <Replies key={note._id} noteId={note._id} onCountChange={(d) => onReplyCount(note._id, d)} />
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
