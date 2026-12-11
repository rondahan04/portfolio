"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * WebMCP (https://webmachinelearning.github.io/webmcp/): in-page tools a
 * browser agent can call instead of scraping the DOM.
 *
 * All three are read-only or navigation, and all read from this origin's own
 * Markdown variants (/md/*), so a tool can never say something the page does
 * not. Does nothing in a browser without `document.modelContext`.
 * `navigator.modelContext` is checked last, as a fallback for early builds.
 */

type Tool = {
  name: string;
  description: string;
  inputSchema: object;
  annotations?: { readOnlyHint?: boolean };
  execute: (input: Record<string, unknown>) => Promise<unknown>;
};
type ModelContext = { registerTool: (tool: Tool, options?: { signal?: AbortSignal }) => unknown };

const markdown = async (path: string) => {
  const res = await fetch(path, { headers: { Accept: "text/markdown" } });
  if (!res.ok) throw new Error(`${path} returned ${res.status}`);
  return { content: [{ type: "text", text: await res.text() }] };
};

export function WebMcpTools({
  projects,
  pages,
}: {
  projects: { slug: string; title: string }[];
  pages: { path: string; title: string; note: string; keywords: string }[];
}) {
  const router = useRouter();

  useEffect(() => {
    const mc = ((document as unknown as { modelContext?: ModelContext }).modelContext ??
      (navigator as unknown as { modelContext?: ModelContext }).modelContext);
    if (!mc?.registerTool) return;

    const ac = new AbortController();
    const slugs = projects.map((p) => p.slug);
    const paths = pages.map((p) => p.path);
    const listing = (list: typeof pages) => ({
      content: [
        {
          type: "text",
          text: list.length
            ? list.map((p) => `- ${p.title} (${p.path}): ${p.note}`).join("\n")
            : "No page matches. Call list_pages to see them all.",
        },
      ],
    });
    const tools: Tool[] = [
      {
        name: "list_pages",
        description: "Every page on the site with its path and a one-line summary: home, each project, privacy.",
        inputSchema: { type: "object", properties: {} },
        annotations: { readOnlyHint: true },
        execute: async () => listing(pages),
      },
      {
        name: "search_site",
        description:
          "Find pages whose title, summary or tech stack mentions the given words, e.g. a technology (Python, React) or a topic word.",
        inputSchema: {
          type: "object",
          properties: {
            query: { type: "string", description: "One or more words to look for. Case-insensitive." },
          },
          required: ["query"],
        },
        annotations: { readOnlyHint: true },
        execute: async ({ query }) => {
          const terms = String(query ?? "").toLowerCase().split(/\s+/).filter(Boolean);
          if (!terms.length) throw new Error("query is empty");
          return listing(
            pages.filter((p) => {
              const hay = `${p.title} ${p.note} ${p.keywords}`.toLowerCase();
              return terms.some((t) => hay.includes(t));
            }),
          );
        },
      },
      {
        name: "get_profile",
        description:
          "Ron Dahan's profile as Markdown: availability, education, experience, toolkit, contact links and a summary of every project.",
        inputSchema: { type: "object", properties: {} },
        annotations: { readOnlyHint: true },
        execute: () => markdown("/md"),
      },
      {
        name: "get_project",
        description: `Full walkthrough of one project as Markdown: architecture, stack, trade-offs and limitations. Projects: ${projects.map((p) => `${p.slug} (${p.title})`).join(", ")}.`,
        inputSchema: {
          type: "object",
          properties: {
            slug: {
              type: "string",
              enum: slugs,
              description: "Project identifier, as listed by list_pages (the last part of /projects/<slug>).",
            },
          },
          required: ["slug"],
        },
        annotations: { readOnlyHint: true },
        execute: async ({ slug }) => {
          if (typeof slug !== "string" || !slugs.includes(slug)) {
            throw new Error(`Unknown project. Use one of: ${slugs.join(", ")}`);
          }
          return markdown(`/md/projects/${slug}`);
        },
      },
      {
        name: "open_page",
        description: "Navigate this tab to a page of the site.",
        inputSchema: {
          type: "object",
          properties: {
            path: {
              type: "string",
              enum: paths,
              description: "Site path to open, as listed by list_pages, e.g. / or /projects/<slug>.",
            },
          },
          required: ["path"],
        },
        execute: async ({ path }) => {
          if (typeof path !== "string" || !paths.includes(path)) {
            throw new Error(`Unknown page. Use one of: ${paths.join(", ")}`);
          }
          router.push(path);
          return { content: [{ type: "text", text: `Opened ${path}` }] };
        },
      },
    ];

    for (const tool of tools) {
      try {
        // Errors here are the browser rejecting the tool; the site works without it.
        Promise.resolve(mc.registerTool(tool, { signal: ac.signal })).catch(() => {});
      } catch {}
    }
    return () => ac.abort();
  }, [projects, pages, router]);

  return null;
}
