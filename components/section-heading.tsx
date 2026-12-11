/**
 * Eyebrow + heading, as every section of the page opens. Centered sections
 * (skills, projects) carry the short accent rule under the heading.
 */
export function SectionHeading({
  eyebrow,
  title,
  centered = false,
  id,
}: {
  eyebrow: string;
  title: string;
  centered?: boolean;
  id?: string;
}) {
  return (
    <div className={centered ? "text-center" : undefined}>
      <p
        className={
          centered
            ? "font-mono text-xs font-medium uppercase tracking-[0.18em] text-accent"
            : "inline-block rounded-md border border-accent/25 bg-accent-soft px-2.5 py-1 font-mono text-[0.7rem] font-medium uppercase tracking-[0.16em] text-accent"
        }
      >
        {eyebrow}
      </p>
      <h2
        id={id}
        className="mt-4 text-[1.9rem] font-semibold leading-[1.15] tracking-[-0.025em] sm:text-[2.4rem]"
      >
        {title}
      </h2>
      {centered ? (
        <span
          className="bg-accent-gradient mx-auto mt-4 block h-0.5 w-12 rounded-full"
          aria-hidden="true"
        />
      ) : null}
    </div>
  );
}
