import { useId, useState } from "react";
import { PushPinIcon } from "@phosphor-icons/react";
import { moodOf } from "../lib/moods";
import { ShimmerButton } from "./magicui/ShimmerButton";
import MoodPicker from "./MoodPicker";

const TITLE_MAX = 80;
const BODY_MAX = 1200;

function validate(title, body) {
  const errors = {};
  if (title.trim().length < 3) errors.title = "Give it a headline of at least 3 characters.";
  if (body.trim().length < 10) errors.body = "Write at least 10 characters.";
  return errors;
}

export default function Composer({ onPost }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mood, setMood] = useState("confused");
  const [errors, setErrors] = useState({});
  const [posting, setPosting] = useState(false);
  const id = useId();

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate(title, body);
    setErrors(found);
    if (Object.keys(found).length) return;

    setPosting(true);
    const ok = await onPost({ title: title.trim(), body: body.trim(), mood });
    setPosting(false);
    if (ok) {
      setTitle("");
      setBody("");
      setErrors({});
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Write a confession"
      className="relative rotate-[0.6deg] rounded-[4px] p-6 pt-8 text-ink shadow-note transition-[background-color] duration-500 sm:p-8 sm:pt-10"
      style={{ backgroundColor: moodOf(mood).paper }}
    >
      <PushPinIcon
        size={30}
        weight="fill"
        aria-hidden="true"
        className="absolute -top-3 left-1/2 -translate-x-1/2 rotate-12 text-[#e2574c] drop-shadow-[0_3px_2px_rgb(0_0_0/0.35)]"
      />

      <label htmlFor={`${id}-title`} className="sr-only">Headline</label>
      <input
        id={`${id}-title`}
        value={title}
        maxLength={TITLE_MAX}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="The short version"
        aria-invalid={Boolean(errors.title)}
        aria-describedby={errors.title ? `${id}-title-err` : undefined}
        className="w-full border-0 bg-transparent p-0 text-2xl font-semibold tracking-tight text-ink placeholder:text-ink/40 focus:outline-none sm:text-[1.75rem]"
      />
      {errors.title && (
        <p id={`${id}-title-err`} className="mt-1 mb-0 text-sm font-medium text-[#8a1f12]">
          {errors.title}
        </p>
      )}

      <label htmlFor={`${id}-body`} className="sr-only">Your confession</label>
      <textarea
        id={`${id}-body`}
        value={body}
        maxLength={BODY_MAX}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Now the whole thing. Nobody will know it was you."
        rows={5}
        aria-invalid={Boolean(errors.body)}
        aria-describedby={`${id}-count${errors.body ? ` ${id}-body-err` : ""}`}
        className="ruled mt-4 block w-full resize-none border-0 bg-transparent p-0 font-serif text-[1.125rem] text-ink placeholder:text-ink/45 focus:outline-none"
      />
      <div className="mt-1 flex justify-between gap-4 text-sm">
        <span id={`${id}-body-err`} className="font-medium text-[#8a1f12]">{errors.body}</span>
        <span id={`${id}-count`} className="tabular-nums text-ink-soft">
          {body.length}/{BODY_MAX}
        </span>
      </div>

      <div className="mt-5">
        <MoodPicker value={mood} onChange={setMood} />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="m-0 max-w-[16rem] text-sm text-ink-soft">
          No account, no name. You can delete it later from this browser.
        </p>
        <ShimmerButton
          type="submit"
          disabled={posting}
          background="var(--color-ink)"
          shimmerColor="#f1eef7"
          borderRadius="12px"
          className="gap-2 px-5 py-3 text-base font-semibold disabled:opacity-70"
        >
          <PushPinIcon size={18} weight="bold" aria-hidden="true" />
          {posting ? "Pinning…" : "Pin it to the board"}
        </ShimmerButton>
      </div>
    </form>
  );
}
