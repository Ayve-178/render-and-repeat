const DEVELOPER = {
  handle: "Ayve-178",
  github: "https://github.com/Ayve-178",
};

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 font-mono text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-col gap-1">
          <p className="uppercase tracking-wider">
            Render <span className="text-accent">&amp;</span> Repeat
          </p>
          <p>Next.js · React 19 · Tailwind · Shiki</p>
        </div>

        <p className="flex flex-wrap items-center gap-2">
          <span>Built by {DEVELOPER.handle}</span>
          <span aria-hidden>·</span>
          <a
            href={DEVELOPER.github}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-foreground"
          >
            GitHub
          </a>
        </p>
      </div>
    </footer>
  );
}
