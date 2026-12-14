export default function Header({ last24h }) {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 pt-6 sm:px-8">
      <a href="/" className="flex items-center gap-2.5 rounded-md text-chalk no-underline">
        <img
          src="/logo.webp"
          alt=""
          width="40"
          height="40"
          className="size-10 drop-shadow-[0_6px_18px_rgb(168_85_247/0.45)]"
        />
        <span className="text-xl font-bold tracking-tight">GhostBoard</span>
      </a>
      {last24h > 0 && (
        <p className="m-0 text-sm text-mist">
          {last24h} {last24h === 1 ? "note" : "notes"} pinned today
        </p>
      )}
    </header>
  );
}
