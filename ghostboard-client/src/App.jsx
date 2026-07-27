import { useEffect, useState } from "react";
import { getFeed, postConfession, report, vote } from "./api";
import Header from "./components/Header";
import Hero from "./components/Hero";
import ConfessionForm from "./components/ConfessionForm";
import ConfessionGrid from "./components/ConfessionGrid";
import ConfessionCard from "./components/ConfessionCard";

function App() {
  const [feed, setFeed] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const [ghostId] = useState(() => {
    let id = localStorage.getItem("ghostId");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("ghostId", id);
    }
    return id;
  });

  async function loadFeed(currentPage = page) {
    try {
      setLoading(true);
      const data = await getFeed(currentPage, 5);
      setFeed(data.data);
      setTotalPages(data.totalPages);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(title, body) {
    const res = await postConfession({
      title,
      body,
      mood: "confused",
      ghostId
    });
    if (res.error) {
      alert(res.error);
      return;
    }
    setPage(1); // Reset to first page so they see their new post
    await loadFeed(1);
  }

  async function handleVote(id, value) {
    try {
      const res = await vote(id, ghostId, value);
      if (res.error) {
        alert(res.error);
        return;
      }
      await loadFeed(page);
    } catch {
      alert("Unable to connect to server.");
    }
  }

  async function handleReport(id) {
    const res = await report(id, ghostId);

    if (res.error) {
      alert(res.error);
      return;
    }

    await loadFeed(page);
  }

  useEffect(() => {
    loadFeed();
  }, []);

  return (
    <div className="min-h-screen w-full relative overflow-x-hidden border-box selection:bg-accent-cyan selection:text-black">

      {/* Global Animated Cyber Grid Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-[-2] bg-[#030305]">
        {/* Top Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(138,43,226,0.3),transparent_70%)]"></div>

        {/* The Stable Grid */}
        <div className="absolute inset-0 flex justify-center">
          <div className="absolute w-[200vw] h-[200vh] top-[-50%] stable-cyber-grid animate-grid-flow">
            {/* Lightning Lines - Absolute positioned within the grid */}
            <div className="lightning-line"></div>
            <div className="lightning-line"></div>
          </div>
        </div>

        {/* Stronger Fade-out to hide the grid edges at the top and bottom */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#030305] via-transparent to-[#030305] opacity-90"></div>
      </div>

      <Header />

      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 flex flex-col items-center">
        <Hero />

        <div className="w-full flex flex-col gap-16 mt-8">
          <section className="w-full">
            <ConfessionForm onSubmit={handleSubmit} />
          </section>

          <section className="flex flex-col gap-6 w-full">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <h2 className="text-3xl font-bold m-0 text-white font-display">Recent Signals</h2>
              <div className="font-display text-accent-pink bg-accent-pink/10 py-1.5 px-4 rounded-full text-sm border border-accent-pink/30">
                Live Data Feed
              </div>
            </div>

            <ConfessionGrid>
              {loading ? (
                <div className="col-span-full text-center py-20">
                  Loading signals...
                </div>

              ) : (
                feed.length === 0 ? (
                  <div className="col-span-full text-center py-20 text-text-secondary">
                    <h3 className="text-2xl font-display">No Signals Yet 👻</h3>
                    <p>Be the first ghost to leave a confession.</p>
                  </div>
                ) : (
                  feed.map(c => (
                    <ConfessionCard
                      key={c._id}
                      confession={c}
                      ghostId={ghostId}
                      onVote={handleVote}
                      onReport={handleReport}
                    />
                  ))
                )
              )}
            </ConfessionGrid>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-between items-center mt-6 pt-4 border-t border-white/5">
                <button
                  onClick={async () => {
                    const p = page - 1;
                    setPage(p);
                    await loadFeed(p);
                  }}
                  disabled={page === 1}
                  className="px-6 py-2 rounded-xl bg-white/5 border border-white/10 text-white font-display uppercase tracking-wider text-sm transition-all hover:bg-white/10 hover:border-accent-cyan disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-white/5 disabled:hover:border-white/10 cursor-pointer"
                >
                  Previous
                </button>
                <div className="text-text-secondary font-display text-sm tracking-widest">
                  <div className="text-text-secondary font-display text-sm tracking-widest">
                    <span className="text-accent-cyan font-bold">
                      {page}
                    </span>{" "}
                    / {totalPages}
                  </div>
                </div>
                <button
                  onClick={async () => {
                    const p = page + 1;
                    setPage(p);
                    await loadFeed(p);
                  }}
                  disabled={page === totalPages}
                  className="px-6 py-2 rounded-xl bg-white/5 border border-white/10 text-white font-display uppercase tracking-wider text-sm transition-all hover:bg-white/10 hover:border-accent-pink disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-white/5 disabled:hover:border-white/10 cursor-pointer"
                >
                  Next
                </button>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Cyber Footer */}
      <footer className="w-full mt-12 py-8 border-t border-white/5 relative z-10 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-accent-purple/10 to-transparent"></div>
        <div className="max-w-7xl mx-auto px-4 flex flex-col items-center justify-center relative">
          <p className="text-text-secondary font-display text-sm md:text-base tracking-widest uppercase text-center m-0">
            Forged in the void by <br className="md:hidden" />
            <span className="font-bold text-lg md:text-xl text-gradient ml-2">DEVEX</span>
          </p>
          <div className="mt-4 flex items-center justify-center gap-4">
            <div className="h-[1px] w-12 bg-accent-cyan/50"></div>
            <span className="text-xs text-text-secondary/50 tracking-[0.2em]">NO LOGS • NO TRACE</span>
            <div className="h-[1px] w-12 bg-accent-pink/50"></div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
