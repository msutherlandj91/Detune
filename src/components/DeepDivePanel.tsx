"use client";

import { useCallback, useEffect, useState } from "react";
import type { ContentElement, DeepDiveResult } from "@/types";
import { elementTypeLabel, elementTypeColor } from "@/lib/format";

interface Props {
  element: ContentElement;
  transcriptText: string;
  onClose: () => void;
}

const verdictStyles: Record<string, { label: string; className: string }> = {
  accurate: {
    label: "Accurate",
    className: "bg-emerald-100 text-emerald-800",
  },
  mostly_accurate: {
    label: "Mostly Accurate",
    className: "bg-lime-100 text-lime-800",
  },
  misleading: {
    label: "Misleading",
    className: "bg-amber-100 text-amber-800",
  },
  inaccurate: {
    label: "Inaccurate",
    className: "bg-red-100 text-red-800",
  },
  unverifiable: {
    label: "Unverifiable",
    className: "bg-gray-100 text-gray-700",
  },
};

export default function DeepDivePanel({
  element,
  transcriptText,
  onClose,
}: Props) {
  const [result, setResult] = useState<DeepDiveResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDeepDive = useCallback(async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // Extract a relevant excerpt around the element's context
      const contextIndex = transcriptText
        .toLowerCase()
        .indexOf(element.context.toLowerCase().slice(0, 40));
      let excerpt = "";
      if (contextIndex >= 0) {
        const start = Math.max(0, contextIndex - 200);
        const end = Math.min(transcriptText.length, contextIndex + 500);
        excerpt = transcriptText.slice(start, end);
      }

      const res = await fetch("/api/deep-dive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          element,
          transcriptExcerpt: excerpt,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Deep dive request failed.");
      }

      const data: DeepDiveResult = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [element, transcriptText]);

  useEffect(() => {
    fetchDeepDive();
  }, [fetchDeepDive]);

  const verdict = result?.factCheck
    ? verdictStyles[result.factCheck.verdict] ?? verdictStyles.unverifiable
    : null;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${elementTypeColor(
                element.type
              )}`}
            >
              {elementTypeLabel(element.type)}
            </span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900">
            {element.title}
          </h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-gray-100 transition-colors shrink-0"
        >
          <svg
            className="w-5 h-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      {/* Context Quote */}
      <div className="px-6 py-3 bg-gray-50 border-b border-gray-100">
        <p className="text-sm text-gray-600 italic">
          &ldquo;{element.context}&rdquo;
        </p>
      </div>

      {/* Content */}
      <div className="px-6 py-5">
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="flex items-center gap-3 text-gray-500">
              <svg
                className="w-5 h-5 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              <span>Researching this topic...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="py-8 text-center">
            <p className="text-red-600 mb-3">{error}</p>
            <button
              onClick={fetchDeepDive}
              className="text-sm text-brand-600 hover:text-brand-700 font-medium"
            >
              Try again
            </button>
          </div>
        )}

        {result && (
          <div className="space-y-6">
            {/* Explanation */}
            <div>
              <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Explanation
              </h4>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                {result.explanation}
              </p>
            </div>

            {/* Fact Check */}
            {result.factCheck && verdict && (
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                    Fact Check
                  </h4>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${verdict.className}`}
                  >
                    {verdict.label}
                  </span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {result.factCheck.details}
                </p>
              </div>
            )}

            {/* Additional Context */}
            {result.additionalContext && (
              <div>
                <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Additional Context
                </h4>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {result.additionalContext}
                </p>
              </div>
            )}

            {/* Related Topics */}
            {result.relatedTopics.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Related Topics
                </h4>
                <div className="flex flex-wrap gap-2">
                  {result.relatedTopics.map((topic, i) => (
                    <span
                      key={i}
                      className="text-sm px-3 py-1 rounded-full bg-gray-100 text-gray-600"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
