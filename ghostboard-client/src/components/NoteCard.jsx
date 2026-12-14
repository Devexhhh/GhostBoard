import { ChatCircleIcon, PushPinIcon } from "@phosphor-icons/react";
import { moodOf } from "../lib/moods";
import { hashString, timeAgo } from "../lib/utils";
import VoteControl from "./VoteControl";

const PIN_COLORS = ["#e2574c", "#3d6fd1", "#f1eef7", "#2f8f5b"];

export default function NoteCard({ note, onVote, onOpen }) {
  const mood = moodOf(note.mood);
  const h = hashString(note._id);
  const tilt = ((h % 7) - 3) * 0.45; // -1.35deg .. 1.35deg
  const pin = PIN_COLORS[h % PIN_COLORS.length];
  const long = note.body.length > 260;

  return (
    <article
      className="relative rounded-[3px] px-5 pt-7 pb-4 text-ink shadow-note"
      style={{ backgroundColor: mood.paper, transform: `rotate(${tilt}deg)` }}
    >
      <PushPinIcon
        size={24}
        weight="fill"
        aria-hidden="true"
        className="absolute -top-2.5 left-1/2 -translate-x-1/2 drop-shadow-[0_2px_1.5px_rgb(0_0_0/0.4)]"
        style={{ color: pin, rotate: `${(h % 40) - 20}deg` }}
      />

      <div className="mb-2 flex items-center gap-1.5 text-sm text-ink-soft">
        <mood.Icon size={16} weight="fill" aria-hidden="true" />
        <span>{mood.label}</span>
        <span aria-hidden="true">/</span>
        <time dateTime={note.createdAt}>{timeAgo(note.createdAt)}</time>
        {note.isMine && (
          <span className="ml-auto rounded-full bg-ink px-2 py-px text-xs font-semibold text-chalk">
            Yours
          </span>
        )}
      </div>

      <h3 className="m-0 text-xl leading-snug font-semibold tracking-tight">
        <button
          type="button"
          onClick={() => onOpen(note._id)}
          className="border-0 bg-transparent p-0 text-left text-inherit [font:inherit] after:absolute after:inset-0 after:content-['']"
        >
          {note.title}
        </button>
      </h3>

      <p className="mt-2 mb-0 font-serif text-[1.0625rem] leading-relaxed whitespace-pre-line">
        {long ? `${note.body.slice(0, 240).trimEnd()}…` : note.body}
      </p>
      {long && <p className="mt-1 mb-0 text-sm font-semibold underline underline-offset-2">Read the rest</p>}

      <div className="relative z-10 mt-4 flex items-center justify-between border-t border-ink/15 pt-3">
        <VoteControl score={note.score} myVote={note.myVote} onVote={(v) => onVote(note._id, v)} />
        <button
          type="button"
          onClick={() => onOpen(note._id)}
          className="flex items-center gap-1.5 rounded-md border-0 bg-transparent px-2 py-1.5 text-sm font-medium text-ink transition-colors hover:bg-ink/10"
        >
          <ChatCircleIcon size={18} weight="bold" aria-hidden="true" />
          {note.replyCount > 0 ? `${note.replyCount} ${note.replyCount === 1 ? "reply" : "replies"}` : "Reply"}
        </button>
      </div>
    </article>
  );
}
