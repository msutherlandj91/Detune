export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
}

export interface Transcript {
  text: string;
  segments: TranscriptSegment[];
  duration: number;
}

export interface ContentElement {
  id: string;
  type:
    | "key_topic"
    | "historical_reference"
    | "claim"
    | "person"
    | "statistic"
    | "concept";
  title: string;
  description: string;
  context: string;
  timestamp?: string;
}

export interface ContentAnalysis {
  summary: string;
  keyTakeaways: string[];
  elements: ContentElement[];
}

export interface DeepDiveResult {
  title: string;
  explanation: string;
  factCheck?: {
    verdict: "accurate" | "mostly_accurate" | "misleading" | "inaccurate" | "unverifiable";
    details: string;
  };
  additionalContext: string;
  relatedTopics: string[];
}

export type AppStage = "upload" | "transcribing" | "analyzing" | "results";
