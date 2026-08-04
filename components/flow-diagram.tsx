import type { Diagram } from "@/content/projects";

/**
 * Renders a pipeline as boxes flowing downward, with labelled connectors.
 *
 * Built from real elements rather than an SVG on purpose: the text stays
 * selectable, searchable and readable by a screen reader, it reflows on a
 * phone instead of scaling to illegibility, and it inherits the theme and the
 * project accent for free. An SVG would look the same and do none of that.
 */
export function FlowDiagram({ diagram }: { diagram: Diagram }) {
  return (
    <figure className="mt-6">
      <ol className="flex flex-col items-stretch">
        {diagram.rows.map((row, i) => (
          <li key={row.nodes.map((n) => n.label).join("|")}>
            {/* Connector into this row. The first row has nothing above it. */}
            {i > 0 ? (
              <div className="flex flex-col items-center py-2" aria-hidden="true">
                <span className="h-5 w-px bg-border-strong" />
                {row.edge ? (
                  <span className="my-1 rounded-full border border-border bg-surface-2 px-2.5 py-0.5 font-mono text-[0.65rem] uppercase tracking-wider text-muted">
                    {row.edge}
                  </span>
                ) : null}
                <span className="h-5 w-px bg-border-strong" />
                <span className="-mt-px text-xs leading-none text-border-strong">▼</span>
              </div>
            ) : null}

            {/* Spoken aloud, the edge label belongs to the step it leads into. */}
            {row.edge && i > 0 ? <span className="sr-only">{row.edge}:</span> : null}

            <div className="grid gap-2 sm:auto-cols-fr sm:grid-flow-col">
              {row.nodes.map((node) => (
                <div
                  key={node.label}
                  className={`rounded-lg border px-4 py-3 text-center ${
                    node.dim
                      ? "border-dashed border-border bg-transparent"
                      : "border-border bg-surface"
                  }`}
                >
                  <p
                    className={`font-mono text-sm ${
                      node.dim ? "text-muted" : "text-foreground"
                    }`}
                  >
                    {node.label}
                  </p>
                  {node.note ? (
                    <p className="mt-1 text-xs leading-snug text-muted">{node.note}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>

      <figcaption className="mt-4 text-sm leading-relaxed text-muted">
        {diagram.caption}
      </figcaption>
    </figure>
  );
}
