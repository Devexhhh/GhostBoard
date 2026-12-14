import { GhostIcon } from "@phosphor-icons/react";

export default function Header({ last24h }) {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 pt-6 sm:px-8">
      <a href="/" className="flex items-center gap-2 rounded-md text-chalk no-underline">
        <GhostIcon size={28} weight="fill" aria-hidden="true" />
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
