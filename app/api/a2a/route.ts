import { a2aAnswer, AGENT_CARD_PATH } from "@/lib/agent-discovery";

/**
 * The A2A endpoint the agent card advertises - JSON-RPC 2.0, A2A v1.0.
 *
 * `SendMessage` answers with the Markdown page that matches the question (see
 * `a2aAnswer`). The pre-1.0 `message/send` name is accepted too, answered in
 * that version's shape, because most deployed clients still speak it.
 * Stateless: no tasks, no streaming, nothing stored.
 */

type Part = { text?: unknown; kind?: unknown };

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, A2A-Version",
};

const rpc = (id: unknown, body: Record<string, unknown>, status = 200) =>
  Response.json({ jsonrpc: "2.0", id: id ?? null, ...body }, { status, headers: CORS });

export function OPTIONS(): Response {
  return new Response(null, { status: 204, headers: CORS });
}

export function GET(): Response {
  return Response.json(
    { error: "POST a JSON-RPC 2.0 SendMessage request.", agentCard: AGENT_CARD_PATH },
    { status: 405, headers: { ...CORS, Allow: "POST, OPTIONS" } },
  );
}

export async function POST(request: Request): Promise<Response> {
  let req: { id?: unknown; method?: unknown; params?: { message?: { parts?: Part[] } } };
  try {
    req = await request.json();
  } catch {
    return rpc(null, { error: { code: -32700, message: "Parse error" } });
  }

  const legacy = req.method === "message/send";
  if (req.method !== "SendMessage" && !legacy) {
    return rpc(req.id, { error: { code: -32601, message: "Method not found" } });
  }

  const parts = req.params?.message?.parts;
  if (!Array.isArray(parts)) {
    return rpc(req.id, { error: { code: -32602, message: "params.message.parts is required" } });
  }

  const question = parts
    .map((p) => (typeof p?.text === "string" ? p.text : ""))
    .join(" ")
    .slice(0, 2000);
  const text = a2aAnswer(question);
  const messageId = crypto.randomUUID();

  const message = legacy
    ? { kind: "message", messageId, role: "agent", parts: [{ kind: "text", text }] }
    : { messageId, role: "ROLE_AGENT", parts: [{ text, mediaType: "text/markdown" }] };

  return rpc(req.id, { result: legacy ? message : { message } });
}
