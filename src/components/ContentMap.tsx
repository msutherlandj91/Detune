"use client";

import type { ContentAnalysis, ContentElement } from "@/types";
import { elementTypeLabel, elementTypeColor } from "@/lib/format";

interface Props {
  analysis: ContentAnalysis;
  onElementSelect: (element: ContentElement) => void;
  selectedElementId?: string;
}

export default function ContentMap({
  analysis,
  onElementSelect,
  selectedElementId,
}: Props) {
  const grouped = analysis.elements.reduce<Record<string, ContentElement[]>>(
    (acc, el) => {
      (acc[el.type] ??= []).push(el);
      return acc;
    },
    {}
  );

  const typeOrder = [
    "key_topic",
    "claim",
    "historical_reference",
    "person",
    "statistic",
    "concept",
  ];

  const sortedTypes = Object.keys(grouped).sort(
    (a, b) => typeOrder.indexOf(a) - typeOrder.indexOf(b)
  );

  return (
    <div className="space-y-8">
      {/* Summary */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Summary</h3>
        <p className="text-gray-700 leading-relaxed">{analysis.summary}</p>
      </div>

      {/* Key Takeaways */}
      {analysis.keyTakeaways.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            Key Takeaways
          </h3>
          <ul className="space-y-2">
            {analysis.keyTakeaways.map((t, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="mt-1.5 w-2 h-2 rounded-full bg-brand-500 shrink-0" />
                <span className="text-gray-700">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Content Elements by Type */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Content Elements
        </h3>
        <p className="text-sm text-gray-500 mb-4">
          Click any element to explore it in detail, fact-check claims, or learn
          more about references.
        </p>

        <div className="space-y-6">
          {sortedTypes.map((type) => (
            <div key={type}>
              <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                {elementTypeLabel(type)}
              </h4>
              <div className="grid gap-3 sm:grid-cols-2">
                {grouped[type].map((el) => (
                  <button
                    key={el.id}
                    onClick={() => onElementSelect(el)}
                    className={`
                      text-left p-4 rounded-lg border transition-all duration-150
                      hover:shadow-md hover:-translate-y-0.5
                      ${elementTypeColor(el.type)}
                      ${
                        selectedElementId === el.id
                          ? "ring-2 ring-brand-500 shadow-md"
                          : ""
                      }
                    `}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-medium">{el.title}</span>
                      {el.timestamp && (
                        <span className="text-xs opacity-60 whitespace-nowrap">
                          {el.timestamp}
                        </span>
                      )}
                    </div>
                    <p className="text-sm mt-1 opacity-80 line-clamp-2">
                      {el.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
