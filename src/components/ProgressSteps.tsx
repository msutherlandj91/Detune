"use client";

import type { AppStage } from "@/types";

interface Props {
  stage: AppStage;
}

const steps = [
  { key: "upload", label: "Upload" },
  { key: "transcribing", label: "Transcribe" },
  { key: "analyzing", label: "Analyze" },
  { key: "results", label: "Explore" },
] as const;

export default function ProgressSteps({ stage }: Props) {
  const currentIndex = steps.findIndex((s) => s.key === stage);

  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {steps.map((step, i) => {
        const isComplete = i < currentIndex;
        const isCurrent = i === currentIndex;

        return (
          <div key={step.key} className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <div
                className={`
                  w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors
                  ${
                    isComplete
                      ? "bg-brand-600 text-white"
                      : isCurrent
                      ? "bg-brand-100 text-brand-700 ring-2 ring-brand-500"
                      : "bg-gray-100 text-gray-400"
                  }
                `}
              >
                {isComplete ? (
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
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  i + 1
                )}
              </div>
              <span
                className={`text-sm font-medium ${
                  isCurrent ? "text-brand-700" : isComplete ? "text-gray-700" : "text-gray-400"
                }`}
              >
                {step.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={`w-8 h-0.5 ${
                  isComplete ? "bg-brand-500" : "bg-gray-200"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
