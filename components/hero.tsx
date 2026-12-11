import Link from "next/link";
import { ArrowUpRight, FileText, Play } from "lucide-react";
import { site } from "@/content/site";
import { projects } from "@/content/projects";
import { TechIcon } from "@/components/tech-icon";

/**
 * The opening screen, laid out like a two-column developer landing page:
 * who and what on the left, a code card in a glowing disc on the right.
 *
 * Still one static, server-rendered screen. A visitor screening this page
 * gives it seconds, so the order is: availability, name, one sentence, and
 * ways in - with the work grid starting right below.
 */

/** The one project a stranger can run without installing anything. */
const PLAYABLE = projects.find((p) => p.playHref);

/** The row under the CTAs. Names must exist in components/tech-icon.tsx. */
const HERO_TECH = [
  "Python",
  "TypeScript",
  "React",
  "Next.js",
  "Node.js",
  "Docker",
  "Kubernetes",
  "Git",
];

export function Hero() {
  return (
    <section
      id="top"
      aria-label="Introduction"
      className="relative scroll-mt-16 overflow-hidden border-b border-border"
    >
      <div className="glow-top" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10">
        <div>
          <p className="inline-flex items-center gap-2.5 rounded-md border border-accent/25 bg-accent-soft px-3 py-1.5 font-mono text-[0.7rem] font-medium uppercase tracking-[0.14em] text-accent">
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
            </span>
            {site.availability}
          </p>

          <h1 className="mt-6 text-[2.6rem] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-6xl">
            Hi, I&apos;m{" "}
            <span className="text-accent-gradient">
              {site.name.split(" ")[0]}
            </span>
            <span className="sr-only"> {site.name.split(" ").slice(1).join(" ")}</span>
            <span className="mt-3 block text-[1.65rem] leading-[1.15] tracking-[-0.025em] text-foreground/95 sm:text-[2.6rem]">
              I build software that survives the real world.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-[1.05rem] leading-[1.7] text-muted-strong">
            CS student at {site.education.school}, building full products end to
            end: React Native and Next.js front ends, Python and Node.js back
            ends, AI models in the loop.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#work"
              className="bg-accent-gradient inline-flex min-h-11 items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-on-accent shadow-lg shadow-accent/15 transition-opacity hover:opacity-90"
            >
              View my work
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>

            {site.cvHref ? (
              <a
                href={site.cvHref}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-strong px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-accent/60 hover:bg-surface"
              >
                View CV
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : null}

            {/* The rarest thing here is a build you can run in one click. */}
            {PLAYABLE ? (
              <Link
                href={`/projects/${PLAYABLE.slug}#play`}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-strong transition-colors hover:text-accent"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                Play Icy Tower
              </Link>
            ) : null}
          </div>

          <p className="mt-11 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted">
            Technologies I work with
          </p>
          <ul className="mt-4 flex flex-wrap gap-2.5">
            {HERO_TECH.map((name) => (
              <li
                key={name}
                title={name}
                className="flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-surface text-muted-strong transition-colors hover:border-accent/50 hover:text-accent"
              >
                <TechIcon name={name} className="h-5 w-5" />
                <span className="sr-only">{name}</span>
              </li>
            ))}
          </ul>
        </div>

        <HeroVisual />
      </div>
    </section>
  );
}

/**
 * The right column: a disc of the accent gradient with a code card over it.
 * Every value in the card is a fact from content/site.ts or the projects.
 */
function HeroVisual() {
  const k = "text-foreground";
  const s = "text-accent";
  const p = "text-muted";
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[26rem] lg:max-w-none">
      <div
        className="hero-orb absolute inset-[8%] rounded-full blur-[2px]"
        aria-hidden="true"
      />
      <div
        className="absolute inset-[8%] rounded-full border border-accent/20"
        aria-hidden="true"
      />
      {/* Dot field, top right, as in the reference. */}
      <div
        className="absolute right-[2%] top-[4%] grid grid-cols-6 gap-2.5 opacity-50"
        aria-hidden="true"
      >
        {Array.from({ length: 24 }, (_, i) => (
          <span key={i} className="h-1 w-1 rounded-full bg-muted" />
        ))}
      </div>

      <figure className="absolute inset-x-[4%] top-1/2 -translate-y-1/2 rounded-xl border border-border-strong bg-surface/90 shadow-2xl shadow-black/30 backdrop-blur-md sm:inset-x-[10%]">
        <figcaption className="flex items-center justify-between border-b border-border px-4 py-2.5 font-mono text-xs text-muted">
          <span>
            <span className="text-accent">&lt;/&gt;</span> developer.ts
          </span>
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
            <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
            <span className="h-2.5 w-2.5 rounded-full bg-accent" />
          </span>
        </figcaption>
        <pre className="overflow-x-auto px-4 py-4 font-mono text-[0.78rem] leading-[1.75] sm:text-[0.82rem]">
          <code>
            <span className="text-accent-2">const</span>{" "}
            <span className={k}>developer</span> <span className={p}>= {"{"}</span>
            {"\n  "}
            <span className={k}>name</span>
            <span className={p}>:</span> <span className={s}>&quot;{site.name}&quot;</span>
            <span className={p}>,</span>
            {"\n  "}
            <span className={k}>studying</span>
            <span className={p}>:</span> <span className={s}>&quot;CS @ Reichman&quot;</span>
            <span className={p}>,</span>
            {"\n  "}
            <span className={k}>stack</span>
            <span className={p}>: [</span>
            <span className={s}>&quot;TS&quot;</span>
            <span className={p}>, </span>
            <span className={s}>&quot;Python&quot;</span>
            <span className={p}>, </span>
            <span className={s}>&quot;React&quot;</span>
            <span className={p}>],</span>
            {"\n  "}
            <span className={k}>building</span>
            <span className={p}>:</span> <span className={s}>&quot;PlantAI&quot;</span>
            <span className={p}>,</span>
            {"\n  "}
            <span className={k}>openTo</span>
            <span className={p}>:</span> <span className={s}>&quot;SDE internships&quot;</span>
            <span className={p}>,</span>
            {"\n"}
            <span className={p}>{"};"}</span>
          </code>
        </pre>
      </figure>
    </div>
  );
}
