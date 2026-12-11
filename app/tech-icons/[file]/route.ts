import { BRAND } from "@/components/tech-icon";

/**
 * Brand marks as standalone SVG files, used as CSS masks by `TechIcon`.
 * Prerendered at build time, one file per simple-icons slug.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

const bySlug = new Map(Object.values(BRAND).map((icon) => [`${icon.slug}.svg`, icon]));

export function generateStaticParams() {
  return [...bySlug.keys()].map((file) => ({ file }));
}

export async function GET(
  _request: Request,
  ctx: { params: Promise<{ file: string }> },
): Promise<Response> {
  const { file } = await ctx.params;
  const icon = bySlug.get(file);
  if (!icon) return new Response("Not found", { status: 404 });
  return new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${icon.path}"/></svg>`,
    {
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=604800",
      },
    },
  );
}
