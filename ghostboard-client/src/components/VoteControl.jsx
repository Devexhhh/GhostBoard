import { ArrowFatUpIcon, ArrowFatDownIcon } from "@phosphor-icons/react";
import ClickSpark from "./reactbits/ClickSpark";
import { cn } from "../lib/utils";

// Up/down votes. Pressing your current vote again takes it back.
export default function VoteControl({ score, myVote, onVote, size = "md" }) {
  const icon = size === "lg" ? 22 : 18;
  const btn =
    "flex items-center justify-center rounded-md border-0 bg-transparent p-1.5 text-ink transition-colors hover:bg-ink/10";

  return (
    <div className="flex items-center gap-0.5" role="group" aria-label="Vote">
      <ClickSpark className="h-auto! w-auto!" sparkColor="#231f35" sparkSize={8} sparkRadius={18} sparkCount={7} duration={380}>
        <button
          type="button"
          aria-pressed={myVote === 1}
          aria-label={myVote === 1 ? "Remove upvote" : "Upvote"}
          onClick={(e) => {
            e.stopPropagation();
            onVote(myVote === 1 ? 0 : 1);
          }}
          className={cn(btn, myVote === 1 && "bg-ink text-chalk hover:bg-ink")}
        >
          <ArrowFatUpIcon size={icon} weight={myVote === 1 ? "fill" : "bold"} />
        </button>
      </ClickSpark>
      <span
        className={cn(
          "min-w-[2ch] text-center font-semibold tabular-nums",
          size === "lg" ? "text-lg" : "text-base"
        )}
        aria-label={`Score ${score}`}
      >
        {score}
      </span>
      <button
        type="button"
        aria-pressed={myVote === -1}
        aria-label={myVote === -1 ? "Remove downvote" : "Downvote"}
        onClick={(e) => {
          e.stopPropagation();
          onVote(myVote === -1 ? 0 : -1);
        }}
        className={cn(btn, myVote === -1 && "bg-ink text-chalk hover:bg-ink")}
      >
        <ArrowFatDownIcon size={icon} weight={myVote === -1 ? "fill" : "bold"} />
      </button>
    </div>
  );
}
