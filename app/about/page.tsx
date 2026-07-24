import type { Metadata } from "next";
import type { ReactElement } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "About",
  description:
    "Why Render & Repeat exists and the engineering decisions behind it.",
};

const LEDE = `Ten people can build "here's how useMemo works." Almost nobody builds "here's useMemo, and here's the live proof it cut renders by 99%."`;

type Decision = { title: string; body: string; Icon: () => ReactElement };

const DECISIONS: Decision[] = [
  {
    title: "An extensible lab registry",
    body: "Every lab satisfies one LabDefinition contract and registers in a single array. Routing, the landing grid, and static generation all read from it — so adding a lab is one folder plus one line, with zero changes to the core. Open/Closed in practice.",
    Icon: LayersIcon,
  },
  {
    title: "Accurate render instrumentation",
    body: "Render counts come from React's <Profiler> commit callback, not render-phase counters — so they're correct under StrictMode's double-invoke, and a memoized component simply stops committing. That freeze is the proof each lab shows.",
    Icon: PulseIcon,
  },
  {
    title: "A head-to-head scoreboard",
    body: "Compare mode owns both variants' metric stores, so a versus panel can score unoptimized vs optimized live and animate the gap. The gamification is real data, not decoration.",
    Icon: BarsIcon,
  },
  {
    title: "Build-time code viewing",
    body: "Lab source is read from disk and highlighted with Shiki at build time, then shipped as static HTML — no highlighter on the client, and the code shown can never drift from the code that runs.",
    Icon: CodeIcon,
  },
  {
    title: "The React Compiler, honestly",
    body: "The compiler lab runs the compiler in annotation mode so the other labs stay deliberately unoptimized. Its two variants are byte-for-byte identical except one 'use memo' directive — the compiler does the rest.",
    Icon: ChipIcon,
  },
  {
    title: "A provider-swappable AI feature",
    body: "The component analyzer isolates the LLM call in one server-only module behind a stable interface, so the provider is swappable without touching the route, the UI, or the findings shape.",
    Icon: SparkleIcon,
  },
];

const STACK = [
  "Next.js (App Router)",
  "React 19 + React Compiler",
  "TypeScript",
  "Tailwind v4",
  "React Query",
  "Shiki",
  "Groq (Llama)",
];

export default function AboutPage() {
  return (
    <>
      {/* Header band */}
      <section className="hero-wash border-b border-border">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            About
          </span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Render <span className="text-accent">&amp;</span> Repeat
          </h1>
          <p className="mt-3 text-lg text-muted">
            A React performance playground — measured, scored, and proven.
          </p>

          <blockquote className="mt-10 max-w-3xl border-l-2 border-accent pl-5 sm:pl-6">
            <p className="text-xl font-medium leading-snug text-foreground sm:text-2xl">
              {LEDE}
            </p>
            <p className="mt-4 text-muted">
              That proof — the instrumentation and the head-to-head score — is
              the whole point.
            </p>
          </blockquote>
        </div>
      </section>

      {/* Intro + decisions */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <p className="max-w-3xl text-lg leading-relaxed text-muted">
          Each lab isolates one performance idea, runs the naive and optimized
          versions side by side, and measures React&apos;s actual rendering
          behavior in real time. Paste your own component into the analyzer and
          it flags the same anti-patterns the labs teach, then hands back an
          optimized rewrite.
        </p>

        <h2 className="mt-14 text-sm font-bold uppercase tracking-[0.18em] text-accent">
          Engineering decisions
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {DECISIONS.map(({ title, body, Icon }) => (
            <li
              key={title}
              className="rounded-xl border border-border bg-surface p-5 transition-colors hover:border-accent/40"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
                <Icon />
              </span>
              <h3 className="mt-4 font-semibold text-foreground">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{body}</p>
            </li>
          ))}
        </ul>

        <h2 className="mt-14 text-sm font-bold uppercase tracking-[0.18em] text-accent">
          Stack
        </h2>
        <div className="mt-5 flex flex-wrap gap-2">
          {STACK.map((tech) => (
            <span
              key={tech}
              className="rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-muted"
            >
              {tech}
            </span>
          ))}
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <div className="hud-panel rounded-2xl border border-border px-8 py-12 text-center">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              See it for yourself
            </h2>
            <p className="mx-auto mt-3 max-w-md text-muted">
              Open a lab, watch the renders happen, and prove the fix — or point
              the analyzer at your own component.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg">
                <Link href="/labs">Explore the labs →</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/analyze">Analyze a component</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: "h-5 w-5",
};

function LayersIcon() {
  return (
    <svg {...iconProps} aria-hidden>
      <path d="M12 3l9 5-9 5-9-5 9-5z" />
      <path d="M3 13l9 5 9-5" />
    </svg>
  );
}

function PulseIcon() {
  return (
    <svg {...iconProps} aria-hidden>
      <path d="M3 12h4l2.5-7 4 14 2.5-7H21" />
    </svg>
  );
}

function BarsIcon() {
  return (
    <svg {...iconProps} aria-hidden>
      <path d="M5 20V10M12 20V4M19 20v-7" />
    </svg>
  );
}

function CodeIcon() {
  return (
    <svg {...iconProps} aria-hidden>
      <path d="M9 8l-4 4 4 4M15 8l4 4-4 4" />
    </svg>
  );
}

function ChipIcon() {
  return (
    <svg {...iconProps} aria-hidden>
      <rect x="7" y="7" width="10" height="10" rx="2" />
      <path d="M10 3v2M14 3v2M10 19v2M14 19v2M3 10h2M3 14h2M19 10h2M19 14h2" />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden>
      <path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z" />
    </svg>
  );
}
