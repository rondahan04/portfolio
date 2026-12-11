import { agentCard } from "@/lib/agent-discovery";

/** A2A v1.0 agent card (https://a2a-protocol.org). Built from `content/`. */
export const dynamic = "force-static";

export function GET(): Response {
  return Response.json(agentCard(), {
    headers: {
      "Cache-Control": "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
