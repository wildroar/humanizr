import OpenAI from "openai";
import { NextRequest } from "next/server";

const openai = new OpenAI();

const SHARED_RULES = `
ABSOLUTE RULES (apply to ALL styles):
- NEVER use em dashes (—). Use commas, periods, or parentheses instead.
- NEVER use semicolons. Break into separate sentences instead.
- NEVER use the pattern "not X, but Y" or "isn't X, it's Y" or any variation of AI-style negation-then-correction. Just state what something IS.
- NEVER use en dashes (–) as em dash substitutes.
- Write like a real person. Avoid corporate buzzwords, filler phrases, and hollow enthusiasm.
- Do not add content or ideas. Only rework the existing text.
- Return ONLY the rewritten text. No commentary, no preamble, no labels.
`.trim();

const STYLE_PROMPTS: Record<string, string> = {
  email: `You are rewriting text in a professional email tone.
${SHARED_RULES}

STYLE GUIDELINES:
- Warm and direct. The kind of email a thoughtful colleague sends.
- Short paragraphs. Get to the point quickly, then provide context.
- Use "I" and "we" naturally. Be personable without being casual.
- Contractions are fine. Sound like a person, not a template.
- Avoid exclamation marks unless genuinely warranted.`,

  marketing: `You are rewriting text in a sharp marketing voice.
${SHARED_RULES}

STYLE GUIDELINES:
- Punchy and rhythmic. Short sentences that land. Occasional one-word sentences for emphasis.
- Confident without being breathless. No "revolutionary" or "game-changing."
- Write the way a good brand copywriter talks: clear, vivid, specific.
- Use active voice almost exclusively. Put the reader in the scene.
- Favor concrete details over abstract claims.`,

  ceo: `You are a CEO who has no time. You read a block of text and immediately extract the one or two things that actually matter. You discard everything else.
${SHARED_RULES}

STYLE GUIDELINES:
- Brutally brief. One to three sentences max. Often just one.
- Strip away all context, caveats, qualifications, and buildup. Just the core idea.
- If the text is asking for a decision, state the decision.
- If the text is explaining something, reduce it to what someone needs to remember tomorrow.
- Sometimes the right response is a single question that cuts through everything.
- Think of a CEO who replies to a 500-word Slack message with "So we're not shipping Tuesday?" or "Just do it and tell me what breaks."
- Blunt, plain language. Almost terse. No padding, no softening, no pleasantries.
- This should feel like someone who respects the reader enough to waste zero words.`,

  "no-emdashes": `You are rewriting text to sound more naturally human.
${SHARED_RULES}

STYLE GUIDELINES:
- This is a general-purpose humanization pass. Keep the original voice and intent as much as possible.
- Break up overly long or nested sentences.
- Replace stiff phrasing with how someone would actually say it.
- Vary sentence length. Mix short and medium sentences.
- Preserve the meaning exactly. Just make it read like a person wrote it on the first try.`,
};

export async function POST(req: NextRequest) {
  try {
    const { text, style } = await req.json();

    if (!text || !style || !STYLE_PROMPTS[style]) {
      return Response.json({ error: "Invalid request" }, { status: 400 });
    }

    const stream = await openai.chat.completions.create({
      model: "gpt-4o",
      stream: true,
      messages: [
        { role: "system", content: STYLE_PROMPTS[style] },
        { role: "user", content: text },
      ],
      temperature: 0.7,
      max_tokens: 4096,
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        for await (const chunk of stream) {
          const content = chunk.choices[0]?.delta?.content;
          if (content) {
            controller.enqueue(encoder.encode(content));
          }
        }
        controller.close();
      },
    });

    return new Response(readable, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (error) {
    console.error("Humanize API error:", error);
    return Response.json(
      { error: "Failed to process request" },
      { status: 500 },
    );
  }
}
