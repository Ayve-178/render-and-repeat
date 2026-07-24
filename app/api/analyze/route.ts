import { analyzeComponent } from "@/lib/ai/analyzer";
import { highlight } from "@/lib/source/highlight";
import { rateLimit, clientKey } from "@/lib/rate-limit";

const MAX_CODE_LENGTH = 20000;
// The analyzer calls a paid LLM, so cap per-client requests. Generous for a
// human clicking "Analyze", restrictive for a script hammering the endpoint.
const RATE_LIMIT = { limit: 10, windowMs: 60_000 };

export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request.headers), RATE_LIMIT);
  if (!limit.ok) {
    return Response.json(
      { error: "Too many requests. Please wait a moment and try again." },
      {
        status: 429,
        headers: {
          "Retry-After": String(limit.retryAfterSec),
          "RateLimit-Limit": String(limit.limit),
          "RateLimit-Remaining": String(limit.remaining),
          "RateLimit-Reset": String(limit.retryAfterSec),
        },
      },
    );
  }

  if (!process.env.GROQ_API_KEY) {
    return Response.json(
      {
        error:
          "The analyzer isn't configured. Add a GROQ_API_KEY to enable it.",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const code = (body as { code?: unknown } | null)?.code;
  if (typeof code !== "string" || code.trim().length === 0) {
    return Response.json(
      { error: "Paste a component in the `code` field." },
      { status: 400 },
    );
  }
  if (code.length > MAX_CODE_LENGTH) {
    return Response.json(
      { error: `Component is too large (max ${MAX_CODE_LENGTH} characters).` },
      { status: 413 },
    );
  }

  try {
    const result = await analyzeComponent(code);
    const optimizedCodeHtml = result.optimizedCode
      ? await highlight(result.optimizedCode, "tsx")
      : "";
    return Response.json({ result, optimizedCodeHtml });
  } catch (error) {
    console.error("[analyze] failed:", error);
    return Response.json(
      { error: "The analysis failed. Please try again in a moment." },
      { status: 502 },
    );
  }
}
