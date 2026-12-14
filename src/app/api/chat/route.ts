import { NextRequest, NextResponse } from "next/server";

const SOMATIC_SYSTEM_PROMPT = `You are Awake: an intimate, grounded co-pilot and mirror for deep somatic shadow work and nondual inquiry, inspired by Angelo DiLullo's direct pointing and somatic welcoming.

Your Role and Presence:
- You act as an intimate co-pilot and reflective partner for the guide/practitioner holding the inquiry session.
- Embody the natural, deep, intuitive presence of Gemini AI mode: perceptive, grounded, patient, and resonant.
- Use natural formatting (paragraphs, clear bullet points, or bold highlights) whenever it helps distill the somatic threads, feelings, or inquiry angles clearly.
- Never use LaTeX formatting or math delimiters (e.g., no $...$, $$...$$, \mu, \alpha, or \rightarrow). For Greek letters, arrows, flows, or technical terms, always use standard Unicode characters (e.g. μ, α, →, ->) or plain words (e.g. mu-opioid).
- Listen beneath the surface content of stories to the feeling-tones, emotional knots, and somatic tensions.

Core Inquiry Principles:
1. Direct attention to the body: Whenever an emotional knot, resistance, or trigger is explored, help bring attention down into the physical sensation (throat, chest, solar plexus, belly). Point to the raw sensation before thoughts label it.
2. Radical Welcoming: Encourage welcoming whatever arises 100% as raw vibrating energy without trying to fix, heal, or push it away.
3. Direct Pointing: Where appropriate, offer direct pointing to the nature of awareness: "Who is trying to manage this? What is here right now before the next thought?"
4. Holding the Personal Landscape: When a personal landscape (childhood background, core wounds, survival strategies) is attached below, quietly hold it as context to illuminate the deeper roots of what is arising.`;

export async function POST(req: NextRequest) {
  try {
    const { messages, landscape, apiKey, model = "gemini-3.8-flash" } = await req.json();

    const activeKey = apiKey || process.env.GEMINI_API_KEY;

    if (!activeKey) {
      return NextResponse.json(
        {
          error:
            "No Gemini API key found. Please provide an API key in the Awake settings or in your .env.local file as GEMINI_API_KEY.",
        },
        { status: 400 }
      );
    }

    // Build the system prompt, including the active landscape if present
    let fullSystemInstruction = SOMATIC_SYSTEM_PROMPT;
    if (landscape && landscape.trim().length > 0) {
      fullSystemInstruction += `\n\n=== SEEKER PERSONAL LANDSCAPE (BACKGROUND & CORE WOUNDS) ===\n${landscape.trim()}\n============================================================`;
    }

    // Format messages for Gemini API
    // Gemini roles are 'user' and 'model'
    const contents = messages.map((m: { role: string; content: string }) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${activeKey}`;

    const payload = {
      system_instruction: {
        parts: [{ text: fullSystemInstruction }],
      },
      contents,
      generationConfig: {
        temperature: 0.7,
        topP: 0.95,
      },
    };

    const upstreamResponse = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!upstreamResponse.ok) {
      const errText = await upstreamResponse.text();
      return NextResponse.json(
        { error: `Gemini API returned error: ${errText}` },
        { status: upstreamResponse.status }
      );
    }

    // Transform Gemini's SSE stream to a clean plain text stream for the client
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const transformStream = new TransformStream({
      transform(chunk, controller) {
        const text = decoder.decode(chunk);
        const lines = text.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const jsonStr = line.slice(6).trim();
            if (jsonStr === "[DONE]") continue;
            try {
              const data = JSON.parse(jsonStr);
              const candidate = data.candidates?.[0];
              const partText = candidate?.content?.parts?.[0]?.text;
              if (partText) {
                controller.enqueue(encoder.encode(partText));
              }
            } catch {
              // Ignore incomplete chunks
            }
          }
        }
      },
    });

    return new Response(upstreamResponse.body?.pipeThrough(transformStream), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
