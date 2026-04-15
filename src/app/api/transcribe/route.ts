import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export const maxDuration = 120;

export async function POST(req: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  const openai = new OpenAI({ apiKey });

  try {
    const formData = await req.formData();
    const file = formData.get("audio") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No audio file provided." },
        { status: 400 }
      );
    }

    const maxSize = 25 * 1024 * 1024; // 25 MB (Whisper limit)
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "File exceeds 25 MB limit for Whisper API." },
        { status: 400 }
      );
    }

    const response = await openai.audio.transcriptions.create({
      file,
      model: "whisper-1",
      response_format: "verbose_json",
      timestamp_granularities: ["segment"],
    });

    const segments = (response.segments ?? []).map((s) => ({
      start: s.start,
      end: s.end,
      text: s.text,
    }));

    return NextResponse.json({
      text: response.text,
      segments,
      duration: response.duration ?? 0,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Transcription failed.";
    console.error("Transcription error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
