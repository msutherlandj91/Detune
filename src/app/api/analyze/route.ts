import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export const maxDuration = 120;

const ANALYSIS_PROMPT = `You are an expert content analyst. Given a transcript of audio content (podcast, lecture, interview, etc.), produce a structured analysis.

Return a JSON object with exactly this structure (no markdown fencing, pure JSON):

{
  "summary": "A concise 2-4 sentence summary of the entire content.",
  "keyTakeaways": ["takeaway 1", "takeaway 2", ...],
  "elements": [
    {
      "id": "unique-id-1",
      "type": "key_topic | historical_reference | claim | person | statistic | concept",
      "title": "Short title",
      "description": "Brief description of this element",
      "context": "The relevant quote or context from the transcript where this appears",
      "timestamp": "approximate timestamp if discernible, e.g. '2:30', or null"
    }
  ]
}

Element types to extract:
- key_topic: Major themes or subjects discussed
- historical_reference: References to historical events, dates, periods
- claim: Factual claims or assertions that could be fact-checked
- person: Notable people mentioned (beyond the speakers themselves)
- statistic: Numbers, percentages, data points cited
- concept: Technical terms, theories, or concepts that might need explanation

Extract 8-20 elements depending on the transcript length. Prioritize the most significant and interesting elements. For each element, include enough context that a reader understands what was said.`;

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
    const { transcript } = await req.json();

    if (!transcript || typeof transcript !== "string") {
      return NextResponse.json(
        { error: "No transcript text provided." },
        { status: 400 }
      );
    }

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: `${ANALYSIS_PROMPT}\n\n---\n\nTRANSCRIPT:\n${transcript}`,
        },
      ],
    });

    const textBlock = message.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      return NextResponse.json(
        { error: "No text response from analysis." },
        { status: 500 }
      );
    }

    const parsed = JSON.parse(textBlock.text);
    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Analysis failed.";
    console.error("Analysis error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
