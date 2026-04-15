export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function elementTypeLabel(
  type: string
): string {
  const labels: Record<string, string> = {
    key_topic: "Key Topic",
    historical_reference: "Historical Reference",
    claim: "Claim",
    person: "Person",
    statistic: "Statistic",
    concept: "Concept",
  };
  return labels[type] ?? type;
}

export function elementTypeColor(type: string): string {
  const colors: Record<string, string> = {
    key_topic: "bg-blue-100 text-blue-800 border-blue-300",
    historical_reference: "bg-amber-100 text-amber-800 border-amber-300",
    claim: "bg-rose-100 text-rose-800 border-rose-300",
    person: "bg-violet-100 text-violet-800 border-violet-300",
    statistic: "bg-emerald-100 text-emerald-800 border-emerald-300",
    concept: "bg-cyan-100 text-cyan-800 border-cyan-300",
  };
  return colors[type] ?? "bg-gray-100 text-gray-800 border-gray-300";
}
