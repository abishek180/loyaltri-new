import Anthropic from "@anthropic-ai/sdk";
import { buildSystemPrompt, localAnswer } from "@/lib/assistant-knowledge";
import { isRegion, type Region } from "@/lib/regions";


const MAX_TURNS = 12;
const MAX_CHARS = 1200;
const WINDOW_MS = 60_000;
const LIMIT = 12;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  return list.length > LIMIT;
}

function textStream(text: string) {
  const enc = new TextEncoder();
  const words = text.split(/(\s+)/);
  return new ReadableStream({
    async start(controller) {
      for (const w of words) {
        controller.enqueue(enc.encode(w));
        await new Promise((r) => setTimeout(r, 14));
      }
      controller.close();
    },
  });
}

const headers = { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" };

interface Body {
  region?: string;
  messages?: { role: "user" | "assistant"; content: string }[];
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(ip)) {
    return new Response("You're asking faster than I can think. Give me a few seconds and try again.", {
      status: 429,
      headers,
    });
  }

  let body: Body;
  try {
    body = await req.json();
  } catch {
    return new Response("Bad request", { status: 400 });
  }

  const region: Region = isRegion(body.region) ? body.region : "in";
  const messages = (body.messages ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-MAX_TURNS)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));

  // The conversation must start with a user turn.
  while (messages.length && messages[0].role !== "user") messages.shift();
  const last = messages.at(-1);
  if (!last || last.role !== "user") return new Response("Bad request", { status: 400 });

  if (!process.env.ANTHROPIC_API_KEY) {
    return new Response(textStream(localAnswer(last.content, region)), { headers });
  }

  const client = new Anthropic();
  const enc = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      let sent = false;
      try {
        const s = client.beta.messages.stream({
          model: "claude-opus-5-5",
          max_tokens: 2048,
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          output_config: { effort: "low" },
          system: [{ type: "text", text: buildSystemPrompt(region), cache_control: { type: "ephemeral" } }],
          messages,
        });
        for await (const event of s) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            sent = true;
            controller.enqueue(enc.encode(event.delta.text));
          }
        }
        const final = await s.finalMessage();
        if (final.stop_reason === "refusal" && !sent) {
          controller.enqueue(enc.encode(localAnswer(last.content, region)));
        }
      } catch (err) {
        console.error("[assistant]", err instanceof Error ? err.message : err);
        if (!sent) controller.enqueue(enc.encode(localAnswer(last.content, region)));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, { headers });
}
