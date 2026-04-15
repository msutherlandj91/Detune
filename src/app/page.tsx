"use client";

import { useState, useCallback } from "react";
import type {
  AppStage,
  Transcript,
  ContentAnalysis,
  ContentElement,
} from "@/types";
import AudioUploader from "@/components/AudioUploader";
import ProgressSteps from "@/components/ProgressSteps";
import TranscriptView from "@/components/TranscriptView";
import ContentMap from "@/components/ContentMap";
import DeepDivePanel from "@/components/DeepDivePanel";

export default function Home() {
  const [stage, setStage] = useState<AppStage>("upload");
  const [transcript, setTranscript] = useState<Transcript | null>(null);
  const [analysis, setAnalysis] = useState<ContentAnalysis | null>(null);
  const [selectedElement, setSelectedElement] =
    useState<ContentElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelected = useCallback(async (file: File) => {
    setError(null);
    setStage("transcribing");
    setTranscript(null);
    setAnalysis(null);
    setSelectedElement(null);

    try {
      // Step 1: Transcribe
      const formData = new FormData();
      formData.append("audio", file);

      const transcribeRes = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });

      if (!transcribeRes.ok) {
        const data = await transcribeRes.json();
        throw new Error(data.error || "Transcription failed.");
      }

      const transcriptData: Transcript = await transcribeRes.json();
      setTranscript(transcriptData);

      // Step 2: Analyze
      setStage("analyzing");

      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: transcriptData.text }),
      });

      if (!analyzeRes.ok) {
        const data = await analyzeRes.json();
        throw new Error(data.error || "Analysis failed.");
      }

      const analysisData: ContentAnalysis = await analyzeRes.json();
      setAnalysis(analysisData);
      setStage("results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStage("upload");
    }
  }, []);

  const handleReset = useCallback(() => {
    setStage("upload");
    setTranscript(null);
    setAnalysis(null);
    setSelectedElement(null);
    setError(null);
  }, []);

  return (
    <div>
      <ProgressSteps stage={stage} />

      {/* Error display */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <svg
            className="w-5 h-5 text-red-500 shrink-0 mt-0.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
          <div>
            <p className="text-red-800 font-medium">Error</p>
            <p className="text-red-700 text-sm mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Upload stage */}
      {stage === "upload" && (
        <div className="space-y-6">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">
              Understand Any Audio Content
            </h2>
            <p className="text-gray-500 max-w-lg mx-auto">
              Upload a podcast, lecture, interview, or any audio. Get an instant
              transcript, key summaries, and dive deep into any topic, claim, or
              reference mentioned.
            </p>
          </div>
          <AudioUploader onFileSelected={handleFileSelected} />
        </div>
      )}

      {/* Transcribing stage */}
      {stage === "transcribing" && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-16 h-16 rounded-full bg-brand-100 flex items-center justify-center mb-6">
            <svg
              className="w-8 h-8 text-brand-600 animate-pulse"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
              />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Transcribing Audio
          </h3>
          <p className="text-gray-500">
            Converting speech to text with Whisper...
          </p>
          <div className="mt-6 w-48 h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-brand-500 rounded-full animate-[indeterminate_1.5s_ease-in-out_infinite]" />
          </div>
        </div>
      )}

      {/* Analyzing stage */}
      {stage === "analyzing" && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-16 h-16 rounded-full bg-brand-100 flex items-center justify-center mb-6">
            <svg
              className="w-8 h-8 text-brand-600 animate-pulse"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
              />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Analyzing Content
          </h3>
          <p className="text-gray-500">
            Extracting key topics, claims, and references...
          </p>
          <div className="mt-6 w-48 h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-brand-500 rounded-full animate-[indeterminate_1.5s_ease-in-out_infinite]" />
          </div>
        </div>
      )}

      {/* Results stage */}
      {stage === "results" && transcript && analysis && (
        <div className="space-y-6">
          {/* Reset button */}
          <div className="flex justify-end">
            <button
              onClick={handleReset}
              className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1.5 transition-colors"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              Analyze another file
            </button>
          </div>

          {/* Transcript (collapsible) */}
          <TranscriptView transcript={transcript} />

          {/* Two-column layout for content map + deep dive */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className={selectedElement ? "lg:col-span-3" : "lg:col-span-5"}>
              <ContentMap
                analysis={analysis}
                onElementSelect={setSelectedElement}
                selectedElementId={selectedElement?.id}
              />
            </div>

            {selectedElement && (
              <div className="lg:col-span-2">
                <div className="lg:sticky lg:top-4">
                  <DeepDivePanel
                    key={selectedElement.id}
                    element={selectedElement}
                    transcriptText={transcript.text}
                    onClose={() => setSelectedElement(null)}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Custom animation keyframes */}
      <style jsx global>{`
        @keyframes indeterminate {
          0% {
            width: 0%;
            margin-left: 0%;
          }
          50% {
            width: 70%;
            margin-left: 15%;
          }
          100% {
            width: 0%;
            margin-left: 100%;
          }
        }
      `}</style>
    </div>
  );
}
