import { Marquee } from "./magicui/Marquee";
import { moodOf } from "../lib/moods";

// Headlines of recent notes drifting past, like overheard whispers.
export default function Drift({ notes, onOpen }) {
  if (notes.length < 4) return null;

  return (
    <section aria-label="Recent headlines" className="relative my-6 select-none">
      <Marquee pauseOnHover repeat={3} className="[--duration:70s] [--gap:2.5rem]">
        {notes.map((n) => {
          const { Icon } = moodOf(n.mood);
          return (
            <button
              key={n._id}
              type="button"
              onClick={() => onOpen(n._id)}
              className="flex items-center gap-2 border-0 bg-transparent p-0 font-serif text-lg whitespace-nowrap text-mist italic transition-colors hover:text-chalk"
            >
              <Icon size={18} weight="fill" style={{ color: moodOf(n.mood).paper }} aria-hidden="true" />
              {n.title}
            </button>
          );
        })}
      </Marquee>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-night to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-night to-transparent" />
    </section>
  );
}
