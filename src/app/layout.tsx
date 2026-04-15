import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Detune - Audio Transcriber & Content Explorer",
  description:
    "Upload audio, get transcripts, and explore the content with AI-powered summaries, fact-checking, and deep dives.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <header className="border-b border-gray-200 bg-white">
          <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-3">
            <svg
              className="w-8 h-8 text-brand-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
              />
            </svg>
            <h1 className="text-xl font-bold text-gray-900">Detune</h1>
            <span className="text-sm text-gray-400 hidden sm:inline">
              Audio Transcriber & Content Explorer
            </span>
          </div>
        </header>
        <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
