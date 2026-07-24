import type { ReactElement } from "react";
import Link from "next/link";
import { getAllLabs } from "@/labs/registry";
import { Button } from "@/components/ui/Button";
import { LabCard } from "@/components/lab/LabCard";

export default function Home() {
  const labs = getAllLabs();
  const featured = labs.slice(0, 6);

  return (
    <>
      {/* Hero — simple and classy, with a soft accent wash + measurement motifs */}
      <section className="hero-wash relative overflow-hidden border-b border-border">
        <HeroDecor />
        <div className="relative z-10 mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 sm:py-24">
          <span className="inline-flex animate-rise items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            React Performance Playground
          </span>

          <h1 className="mt-6 animate-rise text-balance text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl">
            How much is React re-rendering{" "}
            <span className="bg-gradient-to-r from-accent to-cyan bg-clip-text text-transparent">
              behind your back?
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl animate-rise text-pretty text-lg text-muted">
            Interactive labs make wasted re-renders visible and measurable — run
            the slow and fast versions side by side and let a live score settle
            it. Then point the AI analyzer at your own components.
          </p>

          <div className="mt-8 flex animate-rise flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg">
              <Link href="/labs">Play with a lab →</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/analyze">Analyze your component</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-sm font-bold uppercase tracking-[0.18em] text-accent">
            How it works
          </h2>
          <p className="mt-3 text-2xl font-bold tracking-tight text-foreground">
            Proof, not hand-waving — in three moves.
          </p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          <Step
            n="1"
            title="Toggle an optimization"
            desc="Flip between the naive version and the optimized one — or run them side by side."
          />
          <Step
            n="2"
            title="Watch it render"
            desc="Each component counts its own renders in real time, straight from React's Profiler."
          />
          <Step
            n="3"
            title="Win the matchup"
            desc="A live score ranks unoptimized vs optimized, so you see exactly how much the fix saves."
          />
        </div>
      </section>

      {/* Labs */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Pick your first lab
            </h2>
            <p className="mt-1 text-muted">
              Each one isolates a single performance idea.
            </p>
          </div>

          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((lab) => (
              <li key={lab.slug}>
                <LabCard lab={lab} />
              </li>
            ))}
          </ul>

          <div className="mt-10 flex justify-center">
            <Button asChild variant="outline" size="lg">
              <Link href="/labs">Explore all {labs.length} labs →</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="hud-panel rounded-2xl border border-border px-8 py-14 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Stop guessing. Start measuring.
            </h2>
            <p className="mx-auto mt-3 max-w-md text-muted">
              Open a lab, hit a button, and watch React&apos;s renders happen —
              then prove the fix.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg">
                <Link href="/labs">Explore the labs →</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/about">Why it exists</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/**
 * Measurement instruments scattered as faint watermarks behind the hero — a
 * ruler, protractor, compass, calipers, set square and measuring tape. All
 * aria-hidden / pointer-events-none and low opacity, tucked into the side
 * gutters so they decorate without crowding the centered copy (side pieces hide
 * on small screens where there's no gutter room).
 */
function HeroDecor() {
  // Scattered small instruments. Outer/gutter pieces show on all sizes; the
  // denser inner ones only appear from `sm`/`md` up, where there's room.
  const tools: { Tool: () => ReactElement; cls: string }[] = [
    // Left gutter
    { Tool: Ruler, cls: "left-[2%] top-[10%] w-20 -rotate-[18deg]" },
    { Tool: Stopwatch, cls: "left-[9%] top-[26%] w-9 rotate-[8deg]" },
    { Tool: Compass, cls: "left-[8%] top-[42%] w-8 rotate-[12deg]" },
    { Tool: Protractor, cls: "left-[13%] top-[56%] w-12 -rotate-[8deg]" },
    { Tool: SetSquare, cls: "left-[3%] top-[70%] w-14 rotate-[6deg]" },
    { Tool: Calipers, cls: "left-[16%] top-[86%] w-20 -rotate-[10deg]" },
    { Tool: MeasuringTape, cls: "left-[15%] top-[16%] w-11 rotate-[6deg]" },
    // Right gutter
    { Tool: Protractor, cls: "right-[3%] top-[11%] w-14 rotate-[12deg]" },
    { Tool: Stopwatch, cls: "right-[10%] top-[30%] w-9 -rotate-[6deg]" },
    { Tool: Calipers, cls: "right-[3%] top-[48%] w-24 -rotate-[8deg]" },
    { Tool: Compass, cls: "right-[16%] top-[64%] w-8 rotate-[6deg]" },
    { Tool: MeasuringTape, cls: "right-[3%] top-[76%] w-12 rotate-[12deg]" },
    { Tool: Ruler, cls: "right-[15%] top-[18%] w-20 rotate-[14deg]" },
    { Tool: SetSquare, cls: "right-[9%] top-[88%] w-12 -rotate-[8deg]" },
    // Denser inner scatter (behind the copy) — hidden on the smallest screens
    { Tool: Protractor, cls: "left-[30%] top-[7%] w-11 -rotate-[6deg] hidden sm:block" },
    { Tool: Stopwatch, cls: "left-[42%] top-[9%] w-9 rotate-[10deg] hidden sm:block" },
    { Tool: Compass, cls: "left-[54%] top-[6%] w-8 -rotate-[10deg] hidden sm:block" },
    { Tool: Ruler, cls: "left-[38%] top-[91%] w-20 rotate-[8deg] hidden sm:block" },
    { Tool: SetSquare, cls: "left-[60%] top-[87%] w-12 -rotate-[10deg] hidden sm:block" },
    { Tool: Stopwatch, cls: "left-[73%] top-[84%] w-9 rotate-[6deg] hidden sm:block" },
    { Tool: MeasuringTape, cls: "left-[70%] top-[28%] w-11 -rotate-[6deg] hidden md:block" },
    { Tool: Calipers, cls: "left-[32%] top-[52%] w-20 -rotate-[6deg] hidden md:block" },
    { Tool: Ruler, cls: "left-[78%] top-[56%] w-16 -rotate-[16deg] hidden md:block" },
    { Tool: Protractor, cls: "left-[47%] top-[16%] w-10 rotate-[4deg] hidden md:block" },
    { Tool: Compass, cls: "left-[27%] top-[76%] w-8 rotate-[8deg] hidden md:block" },
    { Tool: SetSquare, cls: "left-[85%] top-[74%] w-11 rotate-[10deg] hidden md:block" },
    { Tool: MeasuringTape, cls: "left-[24%] top-[38%] w-11 rotate-[10deg] hidden lg:block" },
    { Tool: Stopwatch, cls: "left-[63%] top-[44%] w-8 -rotate-[8deg] hidden lg:block" },
  ];

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden text-accent"
    >
      {tools.map(({ Tool, cls }, i) => (
        <div key={i} className={`absolute opacity-[0.22] ${cls}`}>
          <Tool />
        </div>
      ))}
    </div>
  );
}

const svgProps = {
  fill: "none" as const,
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: "h-auto w-full",
};

function Ruler() {
  return (
    <svg viewBox="0 0 150 30" {...svgProps}>
      <rect x="1" y="1" width="148" height="28" rx="3" />
      {Array.from({ length: 14 }, (_, i) => (
        <line
          key={i}
          x1={11 + i * 10}
          y1="1"
          x2={11 + i * 10}
          y2={i % 2 === 0 ? 16 : 10}
        />
      ))}
    </svg>
  );
}

function Protractor() {
  const cx = 70;
  const cy = 72;
  const R = 64;
  const r = 55;
  return (
    <svg viewBox="0 0 140 80" {...svgProps}>
      <path d={`M${cx - R} ${cy} A${R} ${R} 0 0 1 ${cx + R} ${cy}`} />
      <line x1={cx - R} y1={cy} x2={cx + R} y2={cy} />
      <circle cx={cx} cy={cy} r="3" />
      {Array.from({ length: 13 }, (_, i) => {
        const a = (Math.PI * i) / 12;
        return (
          <line
            key={i}
            x1={cx - R * Math.cos(a)}
            y1={cy - R * Math.sin(a)}
            x2={cx - r * Math.cos(a)}
            y2={cy - r * Math.sin(a)}
          />
        );
      })}
    </svg>
  );
}

function Compass() {
  return (
    <svg viewBox="0 0 70 98" {...svgProps}>
      <circle cx="35" cy="10" r="5" />
      <line x1="35" y1="15" x2="13" y2="90" />
      <line x1="35" y1="15" x2="57" y2="90" />
      <path d="M13 90 L9 96" />
      <path d="M57 90 L59 94" />
      <line x1="29" y1="46" x2="41" y2="46" />
    </svg>
  );
}

function Calipers() {
  return (
    <svg viewBox="0 0 160 60" {...svgProps}>
      <rect x="18" y="27" width="140" height="9" />
      <path d="M18 27 V6 H30 V27" />
      <path d="M18 36 V54 H30 V36" />
      <rect x="92" y="21" width="22" height="21" />
      <path d="M103 21 V8 H111 V21" />
      <path d="M103 42 V52 H111 V42" />
    </svg>
  );
}

function SetSquare() {
  return (
    <svg viewBox="0 0 100 100" {...svgProps}>
      <path d="M8 90 L90 90 L8 14 Z" />
      <circle cx="34" cy="68" r="9" />
      {Array.from({ length: 6 }, (_, i) => (
        <line key={i} x1={20 + i * 11} y1="90" x2={20 + i * 11} y2="83" />
      ))}
    </svg>
  );
}

function MeasuringTape() {
  return (
    <svg viewBox="0 0 100 76" {...svgProps}>
      <rect x="6" y="22" width="54" height="48" rx="11" />
      <circle cx="33" cy="46" r="12" />
      <circle cx="33" cy="46" r="2.5" />
      <path d="M60 34 h30 v-9 h-6" />
    </svg>
  );
}

function Stopwatch() {
  const cx = 32;
  const cy = 42;
  const R = 24;
  return (
    <svg viewBox="0 0 64 72" {...svgProps}>
      <circle cx={cx} cy={cy} r={R} />
      {/* stem + top button */}
      <line x1={cx} y1={cy - R} x2={cx} y2="10" />
      <rect x={cx - 6} y="3" width="12" height="7" rx="2" />
      {/* side crown */}
      <path d={`M${cx + R - 4} ${cy - R + 6} l6 -6`} />
      {/* hands */}
      <line x1={cx} y1={cy} x2={cx} y2={cy - 15} />
      <line x1={cx} y1={cy} x2={cx + 10} y2={cy + 5} />
      {/* hour ticks */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (Math.PI * 2 * i) / 12;
        const ro = R - 2;
        const ri = R - 6;
        return (
          <line
            key={i}
            x1={cx + ro * Math.sin(a)}
            y1={cy - ro * Math.cos(a)}
            x2={cx + ri * Math.sin(a)}
            y2={cy - ri * Math.cos(a)}
          />
        );
      })}
    </svg>
  );
}

/**
 * Step card — a soft accent-washed tile with a large number and bold title, in
 * the spirit of the reference design.
 */
function Step({ n, title, desc }: { n: string; title: string; desc: string }) {
  return (
    <div className="rounded-2xl border border-accent/15 bg-accent-soft p-6">
      <div className="flex items-center gap-4">
        <span className="text-5xl font-light leading-none text-accent">{n}</span>
        <h3 className="text-lg font-bold text-accent">{title}</h3>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-muted">{desc}</p>
    </div>
  );
}
