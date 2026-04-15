"use client";

import { useState } from "react";
import type { Transcript } from "@/types";
import { formatDuration } from "@/lib/format";

interface Props {
  transcript: Transcript;
}

export default function TranscriptView({ transcript }: Props) {
  const [expanded, setExpanded] = useState(false);

  const hasSegments = transcript.segments.length > 0;

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <svg
            className="w-5 h-5 text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <span className="font-medium text-gray-900">Full Transcript</span>
          {transcript.duration > 0 && (
            <span className="text-sm text-gray-400">
              {formatDuration(transcript.duration)}
            </span>
          )}
        </div>
        <svg
          className={`w-5 h-5 text-gray-400 transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {expanded && (
        <div className="px-6 pb-6 border-t border-gray-100">
          {hasSegments ? (
            <div className="mt-4 space-y-3 max-h-96 overflow-y-auto">
              {transcript.segments.map((seg, i) => (
                <div key={i} className="flex gap-4">
                  <span className="text-xs text-gray-400 font-mono whitespace-nowrap pt-1 min-w-[3rem]">
                    {formatDuration(seg.start)}
                  </span>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {seg.text}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap max-h-96 overflow-y-auto">
              {transcript.text}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
