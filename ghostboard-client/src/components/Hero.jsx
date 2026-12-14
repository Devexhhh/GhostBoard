import BlurText from "./reactbits/BlurText";
import { NumberTicker } from "./magicui/NumberTicker";
import Composer from "./Composer";

export default function Hero({ stats, onPost }) {
  return (
    <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pt-14 pb-10 sm:px-8 md:pt-20 lg:grid-cols-[1fr_minmax(0,30rem)] lg:gap-16">
      <div>
        <BlurText
          as="h1"
          text="Say the thing you can't say out loud."
          animateBy="words"
          direction="bottom"
          delay={90}
          stepDuration={0.4}
          className="m-0 max-w-[13ch] text-[clamp(2.75rem,7vw,5.25rem)] leading-[0.95] font-extrabold tracking-[-0.035em] font-width-tight [&>span]:mr-[0.22em]"
        />
        <p className="mt-6 mb-0 max-w-[34ch] font-serif text-xl leading-relaxed text-mist">
          GhostBoard is a wall of anonymous notes. Write one, pin it up, and read what
          everyone else couldn't say either.
        </p>
        {stats && stats.total > 0 && (
          <p className="mt-8 mb-0 text-base text-mist">
            <NumberTicker value={stats.total} className="font-semibold text-chalk" /> notes on
            the board,{" "}
            <NumberTicker value={stats.replies} className="font-semibold text-chalk" /> replies
            left under them.
          </p>
        )}
      </div>

      <Composer onPost={onPost} />
    </section>
  );
}
