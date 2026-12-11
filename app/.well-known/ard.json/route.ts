import { ardCatalog } from "@/lib/agent-discovery";

/**
 * Agentic Resource Discovery catalog (https://agenticresourcediscovery.org).
 * One entry: the A2A agent card. Built from `content/`.
 */
export const dynamic = "force-static";

export function GET(): Response {
  return Response.json(ardCatalog(), {
    headers: {
      "Cache-Control": "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
