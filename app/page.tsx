import {
  ArrowUpRight,
  Briefcase,
  FileText,
  FlaskConical,
  FolderGit2,
  GraduationCap,
  HeartHandshake,
  Mail,
  Sparkles,
} from "lucide-react";
import type { Metadata } from "next";
import { projects } from "@/content/projects";
import { site, skills } from "@/content/site";
import { Work } from "@/components/work";
import { Hero } from "@/components/hero";
import { Reveal } from "@/components/reveal";
import { GitHubStats } from "@/components/github-stats";
import { GitHubMark } from "@/components/github-mark";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { SiteJsonLd } from "@/components/json-ld";
import { SectionHeading } from "@/components/section-heading";
import { TechIcon } from "@/components/tech-icon";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    // Advertises the negotiated Markdown variant of this page, so a client
    // that does not send Accept: text/markdown can still find it.
    types: { "text/markdown": "/md" },
  },
};

/* The reference design's stat tiles claimed clients and satisfaction rates.
   This site claims nothing it cannot back (CLAUDE.md, TODO 22), so every
   tile reads from content/ and changes when the content does. */
const plantai = projects.find((p) => p.slug === "plantai");
const gpa = /GPA (\d+)/.exec(site.education.detail)?.[1];
const current = site.experience[0];

const stats = [
  { icon: FolderGit2, value: String(projects.length), label: "Projects built end to end" },
  ...(plantai?.metrics?.[0]
    ? [{ icon: FlaskConical, value: plantai.metrics[0].value, label: "Automated tests in PlantAI CI" }]
    : []),
  ...(gpa ? [{ icon: GraduationCap, value: gpa, label: "GPA, B.Sc. Computer Science" }] : []),
  {
    icon: HeartHandshake,
    value: current.period.split(" - ")[0],
    label: `${current.role} at ${current.org} since`,
  },
];

const cardClass = "rounded-2xl border border-border bg-surface";

const socialClass =
  "flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-surface text-muted-strong transition-colors hover:border-accent/50 hover:text-accent disabled:opacity-60";

export default function Home() {
  return (
    <>
      <SiteJsonLd />
      <Hero />

      {/* ── About ──────────────────────────────────────────── */}
      <section id="about" className="scroll-mt-16 border-b border-border">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <Reveal>
            <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
              <div>
                <SectionHeading
                  eyebrow="About me"
                  title="I like the messy half of the problem"
                />
                <div className="mt-6 space-y-4">
                  {site.intro.map((para) => (
                    <p
                      key={para}
                      className="max-w-prose text-[1.02rem] leading-[1.7] text-muted-strong"
                    >
                      {para}
                    </p>
                  ))}
                </div>
                {site.cvHref ? (
                  <a
                    href={site.cvHref}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-strong px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-accent/60 hover:bg-surface"
                  >
                    Read my CV
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : null}
              </div>

              <dl className={`grid grid-cols-2 overflow-hidden ${cardClass}`}>
                {stats.map((stat, i) => (
                  <div
                    key={stat.label}
                    className={`flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:gap-4 sm:p-6 ${
                      i % 2 === 0 ? "border-r border-border" : ""
                    } ${i < 2 ? "border-b border-border" : ""}`}
                  >
                    <span className="bg-accent-gradient flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-on-accent">
                      <stat.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col-reverse">
                      <dt className="mt-1 text-[0.8rem] leading-snug text-muted">
                        {stat.label}
                      </dt>
                      <dd className="text-2xl font-semibold tabular-nums tracking-tight text-foreground sm:text-[1.7rem]">
                        {stat.value}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>

            {/* Education and experience. Dates mirror the CV PDF exactly; if
                one changes, change both. */}
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              <div className={`p-6 ${cardClass}`}>
                <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-muted">
                  <Briefcase className="h-4 w-4 text-accent" aria-hidden="true" />
                  Experience
                </h3>
                <ol className="mt-5 space-y-6">
                  {site.experience.map((job) => (
                    <li key={`${job.org}-${job.period}`}>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <p className="font-medium text-foreground">{job.role}</p>
                        <p className="font-mono text-xs tabular-nums text-muted">
                          {job.period}
                        </p>
                      </div>
                      <p className="mt-1 text-sm text-accent">
                        {job.org}
                        {"orgNote" in job && job.orgNote ? (
                          <span className="text-muted"> ({job.orgNote})</span>
                        ) : null}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-muted">
                        {job.detail}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className={`p-6 ${cardClass}`}>
                <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-muted">
                  <GraduationCap className="h-4 w-4 text-accent" aria-hidden="true" />
                  Education
                </h3>
                <div className="mt-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <p className="font-medium text-foreground">
                      {site.education.degree}
                    </p>
                    <p className="font-mono text-xs tabular-nums text-muted">
                      {site.education.period}
                    </p>
                  </div>
                  <p className="mt-1 text-sm text-accent">{site.education.school}</p>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {site.education.detail}
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Skills ─────────────────────────────────────────── */}
      <section id="skills" className="scroll-mt-16 border-b border-border">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <Reveal>
            <SectionHeading eyebrow="My skills" title="Technologies I master" centered />
            <dl className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {skills.map((group) => (
                <div key={group.label} className={`p-5 ${cardClass}`}>
                  <dt className="text-sm font-semibold text-foreground">
                    {group.label}
                  </dt>
                  <dd className="mt-4">
                    <ul className="flex flex-wrap gap-2">
                      {group.items.map((item) => (
                        <li
                          key={item}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-2.5 py-1.5 text-[0.8rem] text-muted-strong transition-colors hover:border-accent/50 hover:text-foreground"
                        >
                          <span className="text-accent">
                            <TechIcon name={item} className="h-3.5 w-3.5" />
                          </span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
            <GitHubStats />
          </Reveal>
        </div>
      </section>

      {/* ── Projects ───────────────────────────────────────── */}
      <section id="work" className="scroll-mt-16 border-b border-border">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <Reveal>
            <SectionHeading
              eyebrow="Featured projects"
              title="Some of my recent work"
              centered
            />
          </Reveal>
          <div className="mt-12">
            <Work projects={projects} />
          </div>
        </div>
      </section>

      {/* ── Contact ────────────────────────────────────────── */}
      <section id="contact" className="scroll-mt-16">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <Reveal>
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-12">
              <div>
                <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-accent">
                  Let&apos;s work together
                </p>
                <h2 className="mt-4 text-[1.9rem] font-semibold leading-[1.15] tracking-[-0.025em] sm:text-[2.4rem]">
                  Have a role in mind?
                </h2>
                {/* Matches the hero chip: the CV asks for a student software
                    engineering position, so this says the same thing. */}
                <p className="mt-4 max-w-md text-[1.02rem] leading-[1.7] text-muted-strong">
                  I&apos;m looking for SDE internships and student roles. If
                  something here is relevant to what you&apos;re building,
                  I&apos;d like to hear about it.
                </p>
                <a
                  href={`mailto:${site.email}`}
                  className="bg-accent-gradient mt-7 inline-flex min-h-11 items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-on-accent transition-opacity hover:opacity-90"
                >
                  Get in touch
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              {/* Where the reference has a client testimonial. There is no
                  real one to quote, so this says what is true right now. */}
              <div className={`relative p-6 ${cardClass}`}>
                <Sparkles className="h-7 w-7 text-accent" aria-hidden="true" />
                <h3 className="mt-4 font-mono text-xs uppercase tracking-[0.16em] text-muted">
                  Currently
                </h3>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-strong">
                  <li>
                    <span className="text-foreground">Building PlantAI</span> - a
                    React Native app that chains two vision models to diagnose a
                    sick houseplant.
                  </li>
                  <li>
                    <span className="text-foreground">
                      {current.role}, {current.org}
                    </span>{" "}
                    - computer vision for an environmental research database.
                  </li>
                  <li>
                    <span className="text-foreground">Studying</span> - B.Sc.
                    Computer Science at {site.education.school}.
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-accent">
                  Follow me
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <a
                    href={site.github}
                    target="_blank"
                    rel="noreferrer noopener"
                    className={socialClass}
                  >
                    <GitHubMark className="h-5 w-5" />
                    <span className="sr-only">GitHub (opens in a new tab)</span>
                  </a>
                  <a
                    href={site.linkedin}
                    target="_blank"
                    rel="noreferrer noopener"
                    className={socialClass}
                  >
                    <LinkedInMark />
                    <span className="sr-only">LinkedIn (opens in a new tab)</span>
                  </a>
                  {/* No visible number and no tel: link. Both would put it
                      in the served HTML, which is the thing being avoided. */}
                  <WhatsAppButton iconOnly className={socialClass} />
                  <a href={`mailto:${site.email}`} className={socialClass}>
                    <Mail className="h-5 w-5" aria-hidden="true" />
                    <span className="sr-only">Email</span>
                  </a>
                </div>
                <a
                  href={`mailto:${site.email}`}
                  className="mt-6 flex min-h-11 items-center gap-2.5 text-sm text-muted-strong transition-colors hover:text-accent"
                >
                  <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
                  {site.email}
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

/** LinkedIn's mark. simple-icons dropped it, so it is drawn here. */
function LinkedInMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}
