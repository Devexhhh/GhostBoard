import { MOODS } from "../lib/moods";
import { cn } from "../lib/utils";

// A radio group: arrow keys move between moods, as with native radios.
export default function MoodPicker({ value, onChange }) {
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="mb-2 p-0 text-sm font-medium text-ink-soft">How does it feel?</legend>
      <div className="flex flex-wrap gap-1.5">
        {MOODS.map(({ key, label, Icon }) => {
          const checked = value === key;
          return (
            <label
              key={key}
              className={cn(
                "relative flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink",
                checked
                  ? "border-ink bg-ink text-chalk"
                  : "border-ink/20 text-ink hover:border-ink/50"
              )}
            >
              <input
                type="radio"
                name="mood"
                value={key}
                checked={checked}
                onChange={() => onChange(key)}
                className="sr-only"
              />
              <Icon size={18} weight={checked ? "fill" : "regular"} aria-hidden="true" />
              {label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
