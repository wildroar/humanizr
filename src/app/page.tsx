"use client";

import { useState } from "react";

const STYLES = [
  { key: "email", label: "Email" },
  { key: "marketing", label: "Marketing" },
  { key: "ceo", label: "CEO" },
  { key: "no-emdashes", label: "No Emdashes" },
] as const;

type StyleKey = (typeof STYLES)[number]["key"];

export default function Home() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeStyle, setActiveStyle] = useState<StyleKey | null>(null);
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  async function handleSubmit(style: StyleKey) {
    if (!input.trim() || loading) return;
    setLoading(true);
    setActiveStyle(style);
    setOutput("");

    try {
      const res = await fetch("/api/humanize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input, style }),
      });

      if (!res.ok) {
        const err = await res.json();
        setOutput(`Error: ${err.error || "Something went wrong"}`);
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder();
      let text = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
        setOutput(text);
      }
    } catch {
      setOutput("Error: Failed to connect to the API");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col items-center px-4 py-12 sm:py-20">
      <main className="w-full max-w-2xl flex flex-col gap-8">
        <h1 className="text-5xl sm:text-6xl font-normal tracking-tight text-center text-foreground">
          humanizr
        </h1>

        <div className="flex flex-col gap-3">
          <textarea
            className="w-full min-h-[200px] p-4 rounded-lg border border-border bg-surface text-foreground font-[family-name:var(--font-ui)] text-base leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-accent placeholder:text-accent/60"
            placeholder="Paste your AI-generated text here..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />

          <div className="flex flex-wrap gap-2">
            {STYLES.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => handleSubmit(key)}
                disabled={loading || !input.trim()}
                className={`px-5 py-2.5 rounded-lg font-[family-name:var(--font-ui)] text-sm font-medium transition-colors
                  ${
                    activeStyle === key && loading
                      ? "bg-accent text-white opacity-70 cursor-wait"
                      : "bg-accent text-white hover:bg-accent-hover cursor-pointer"
                  }
                  disabled:opacity-40 disabled:cursor-not-allowed`}
              >
                {activeStyle === key && loading ? "Rewriting..." : label}
              </button>
            ))}
          </div>
        </div>

        {output && (
          <div className="rounded-lg border border-border bg-surface p-6">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-[family-name:var(--font-ui)] uppercase tracking-widest text-accent">
                {activeStyle} style
              </p>
              <button
                onClick={handleCopy}
                className="text-accent hover:text-accent-hover transition-colors cursor-pointer"
                title="Copy to clipboard"
              >
                {copied ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                )}
              </button>
            </div>
            <div className="text-lg leading-relaxed whitespace-pre-wrap">
              {output}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
