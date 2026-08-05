import type { Metadata } from "next";
import Link from "next/link";
import { getProject } from "@/content/projects";
import { IcyTowerGame } from "@/components/icy-tower-game";

const project = getProject("icy-tower");

export const metadata: Metadata = {
  title: "Play Icy Tower",
  description:
    "The browser platformer from the Icy Tower project, playable here. Arrow keys to move, space to jump - the faster you run, the higher you go.",
};

const CONTROLS = [
  { keys: "← →", text: "Move. Speed carries into the jump, so a running start goes higher." },
  { keys: "Space", text: "Jump." },
  { keys: "↑ ↓ / Enter", text: "Move through the menus." },
];

export default function PlayPage() {
  return (
    <article
      data-accent
      style={
        {
          "--accent-dark": project?.accent.dark,
          "--accent-light": project?.accent.light,
        } as React.CSSProperties
      }
      className="relative overflow-hidden"
    >
      <div className="glow-top" aria-hidden="true" />

      {/* Everything above the game is kept short on purpose. The prose sits
          below it: a 480px-tall stage under a full heading block starts past
          the fold on a laptop, and a game you have to scroll to find reads as
          an afterthought. */}
      <div className="relative mx-auto max-w-3xl px-5 pb-20 pt-6 sm:px-8 sm:pt-8">
        <Link
          href="/projects/icy-tower"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-muted transition-colors hover:text-foreground"
        >
          <span aria-hidden="true">←</span> Back to the write-up
        </Link>

        <h1 className="mt-5 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
          Play it
        </h1>

        <div className="mt-6">
          <IcyTowerGame />
        </div>

        <dl className="mx-auto mt-8 max-w-md space-y-3">
          {CONTROLS.map((c) => (
            <div key={c.keys} className="flex gap-4">
              <dt className="w-24 shrink-0 font-mono text-sm text-accent">{c.keys}</dt>
              <dd className="text-sm leading-relaxed text-muted">{c.text}</dd>
            </div>
          ))}
        </dl>

        <div className="mx-auto mt-8 max-w-md space-y-3 border-t border-border pt-6 text-sm leading-relaxed text-muted">
          <p>
            On a phone the on-screen pad appears by itself. Webcam control is in the menu
            - it only asks for the camera if you choose it.
          </p>
          <p>
            This is the same build as the standalone game, running on the page rather than
            in an embedded frame. Every sprite and sound is generated - none of the
            original game&apos;s artwork ships with it.
          </p>
        </div>
      </div>
    </article>
  );
}
