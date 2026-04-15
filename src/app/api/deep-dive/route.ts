import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export const maxDuration = 60;

const DEEP_DIVE_PROMPT = `You are a knowledgeable research assistant. The user is exploring content from an audio transcript and wants to learn more about a specific element that was mentioned.

Given the element details and the surrounding transcript context, provide a detailed exploration.

Return a JSON object with exactly this structure (no markdown fencing, pure JSON):

{
  "title": "The element being explored",
  "explanation": "A thorough 2-4 paragraph explanation of this topic, accessible to a general audience. Cover what it is, why it matters, and any important nuances.",
  "factCheck": {
    "verdict": "accurate | mostly_accurate | misleading | inaccurate | unverifiable",
    "details": "Explanation of the fact-check assessment. What's right, what's wrong, what's missing context."
  },
  "additionalContext": "Any additional context, background, or nuance that helps the listener better understand this element. Include historical context, opposing viewpoints, or common misconceptions if relevant.",
  "relatedTopics": ["related topic 1", "related topic 2", "related topic 3"]
}

If the element is not a factual claim (e.g. it's a concept or person), still include a factCheck but set verdict to the most appropriate value based on how accurately the transcript portrayed it, or "unverifiable" if not applicable.`;

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  const client = new Anthropic({ apiKey });

  try {
    const { element, transcriptExcerpt } = await req.json();

    if (!element) {
      return NextResponse.json(
        { error: "No element provided." },
        { status: 400 }
      );
    }

    const userMessage = `Element to explore:
- Type: ${element.type}
- Title: ${element.title}
- Description: ${element.description}
- Context from transcript: "${element.context}"

${transcriptExcerpt ? `Surrounding transcript excerpt:\n${transcriptExcerpt}` : ""}

Please provide a deep dive on this element.`;

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 2048,
      messages: [
        {
          role: "user",
          content: `${DEEP_DIVE_PROMPT}\n\n---\n\n${userMessage}`,
        },
      ],
    });

    const textBlock = message.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      return NextResponse.json(
        { error: "No text response from deep dive." },
        { status: 500 }
      );
    }

    const parsed = JSON.parse(textBlock.text);
    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Deep dive failed.";
    console.error("Deep dive error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
