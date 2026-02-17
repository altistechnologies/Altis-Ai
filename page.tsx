"use client";

import { useState, useRef, useEffect } from "react";
import { extractHtml, downloadFile, copyToClipboard, validatePrompt, promptToFilename } from "@/lib/utils";

// ---------- types ----------
type Status = "idle" | "loading" | "success" | "error";

// ---------- sub-components ----------

function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 border-b border-[#1e2a3d] bg-[#0a0f1a]/80 backdrop-blur-md">
      <div className="flex items-center gap-2.5">
        {/* Logo mark */}
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#36b9f7] to-[#0064a0] flex items-center justify-center shadow-lg">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1L13 4V10L7 13L1 10V4L7 1Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M7 5L9.5 6.5V9.5L7 11L4.5 9.5V6.5L7 5Z" fill="white" />
          </svg>
        </div>
        <span className="font-semibold text-white tracking-tight text-sm">
          Altis <span className="text-[#36b9f7]">AI</span>
        </span>
      </div>
      <div className="flex items-center gap-4">
        <span className="hidden sm:inline-block text-xs text-[#4b5563] bg-[#111827] border border-[#1e2a3d] px-3 py-1 rounded-full">
          v1.0 MVP
        </span>
        <a
          href="https://console.anthropic.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-[#4b5563] hover:text-[#36b9f7] transition-colors"
        >
          Get API Key →
        </a>
      </div>
    </nav>
  );
}

function ExamplePrompts({ onSelect }: { onSelect: (p: string) => void }) {
  const examples = [
    "Fitness tracking app",
    "AI email writer tool",
    "Team project management SaaS",
    "Online course platform",
    "Analytics dashboard for e-commerce",
  ];

  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {examples.map((ex) => (
        <button
          key={ex}
          onClick={() => onSelect(`Create a SaaS landing page for a ${ex.toLowerCase()}`)}
          className="text-xs px-3 py-1.5 rounded-full border border-[#1e2a3d] bg-[#111827] text-[#4b5563] hover:text-[#36b9f7] hover:border-[#0ca1e8]/40 transition-all duration-200"
        >
          {ex}
        </button>
      ))}
    </div>
  );
}

function LoadingSpinner() {
  return (
    <div className="flex items-center gap-3 text-[#36b9f7]">
      <svg
        className="animate-spin h-5 w-5"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
        />
      </svg>
      <span className="text-sm font-medium">Generating your landing page…</span>
    </div>
  );
}

function TokenBadge({ input, output }: { input: number; output: number }) {
  return (
    <div className="flex items-center gap-2 text-xs text-[#4b5563]">
      <span className="inline-flex items-center gap-1 bg-[#111827] border border-[#1e2a3d] rounded-full px-2.5 py-1">
        <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
        {output.toLocaleString()} output tokens
      </span>
      <span className="inline-flex items-center gap-1 bg-[#111827] border border-[#1e2a3d] rounded-full px-2.5 py-1">
        {input.toLocaleString()} input tokens
      </span>
    </div>
  );
}

// ---------- main page ----------

export default function Home() {
  const [prompt, setPrompt]       = useState("");
  const [status, setStatus]       = useState<Status>("idle");
  const [htmlOutput, setHtml]     = useState("");
  const [errorMsg, setError]      = useState("");
  const [copied, setCopied]       = useState(false);
  const [usage, setUsage]         = useState<{ inputTokens: number; outputTokens: number } | null>(null);
  const [charCount, setCharCount] = useState(0);

  const outputRef = useRef<HTMLDivElement>(null);

  // Keep char count in sync
  useEffect(() => {
    setCharCount(prompt.length);
  }, [prompt]);

  // Scroll to output when it appears
  useEffect(() => {
    if (status === "success" && outputRef.current) {
      setTimeout(() => {
        outputRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, [status]);

  // ---------- handlers ----------

  const handleExampleSelect = (p: string) => {
    setPrompt(p);
    setStatus("idle");
    setError("");
    setHtml("");
    setUsage(null);
  };

  const handleGenerate = async () => {
    const validation = validatePrompt(prompt);
    if (!validation.valid) {
      setError(validation.error ?? "Invalid prompt.");
      setStatus("error");
      return;
    }

    setStatus("loading");
    setError("");
    setHtml("");
    setUsage(null);

    try {
      const res = await fetch("/api/generate", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ prompt }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Unknown server error.");
      }

      const clean = extractHtml(data.html);
      setHtml(clean);
      setUsage(data.usage ?? null);
      setStatus("success");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setError(message);
      setStatus("error");
    }
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(htmlOutput);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownload = () => {
    const filename = promptToFilename(prompt);
    downloadFile(htmlOutput, filename);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      handleGenerate();
    }
  };

  // ---------- render ----------
  return (
    <div className="min-h-screen grid-bg text-[#e8edf5]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4 text-center">
        <div className="max-w-3xl mx-auto">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-[#111827] border border-[#0ca1e8]/30 text-[#36b9f7] text-xs font-medium px-4 py-1.5 rounded-full mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-[#36b9f7] animate-pulse-slow" />
            Powered by Claude AI
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight tracking-tight mb-6">
            Generate{" "}
            <span className="gradient-text">SaaS Landing Pages</span>
            <br />
            in seconds
          </h1>

          {/* Subheadline */}
          <p className="text-[#6b7280] text-lg sm:text-xl leading-relaxed max-w-2xl mx-auto mb-12">
            Describe your product. Altis AI builds a complete, responsive HTML landing page
            with Tailwind CSS — ready to ship.
          </p>

          {/* ── Input Card ── */}
          <div className="bg-[#111827] border border-[#1e2a3d] rounded-2xl p-6 shadow-2xl glow mb-4 text-left">

            {/* Label */}
            <label className="block text-xs font-medium text-[#4b5563] uppercase tracking-wider mb-3">
              Your Prompt
            </label>

            {/* Textarea */}
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`e.g. "Create a SaaS landing page for an AI-powered email writer that saves teams 5 hours a week"`}
              rows={5}
              maxLength={1000}
              disabled={status === "loading"}
              className={`
                w-full resize-none rounded-xl bg-[#0a0f1a] border text-[#e8edf5]
                placeholder-[#2d3748] p-4 text-sm leading-relaxed transition-all duration-200
                focus:ring-2 focus:ring-[#0ca1e8]/50 focus:border-[#0ca1e8]/40
                disabled:opacity-50 disabled:cursor-not-allowed
                ${status === "error" ? "border-red-500/50" : "border-[#1e2a3d]"}
              `}
            />

            {/* Char counter */}
            <div className="flex justify-between items-center mt-2 mb-5">
              <span className="text-xs text-[#2d3748]">⌘ + Enter to generate</span>
              <span className={`text-xs ${charCount > 900 ? "text-amber-400" : "text-[#2d3748]"}`}>
                {charCount} / 1000
              </span>
            </div>

            {/* Generate button */}
            <button
              onClick={handleGenerate}
              disabled={status === "loading" || !prompt.trim()}
              className={`
                w-full py-3.5 rounded-xl font-semibold text-sm tracking-wide transition-all duration-200
                flex items-center justify-center gap-2
                ${
                  status === "loading" || !prompt.trim()
                    ? "bg-[#0a0f1a] text-[#2d3748] border border-[#1e2a3d] cursor-not-allowed"
                    : "bg-gradient-to-r from-[#0ca1e8] to-[#0064a0] text-white hover:from-[#36b9f7] hover:to-[#0ca1e8] shadow-lg hover:shadow-[0_0_30px_-5px_rgba(12,161,232,0.5)] active:scale-[0.98]"
                }
              `}
            >
              {status === "loading" ? (
                <LoadingSpinner />
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 2L14 5V11L8 14L2 11V5L8 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                    <path d="M8 6L10 7.5V10.5L8 12L6 10.5V7.5L8 6Z" fill="currentColor" />
                  </svg>
                  Generate Landing Page
                </>
              )}
            </button>
          </div>

          {/* Example prompts */}
          <div className="space-y-3">
            <p className="text-xs text-[#2d3748]">Try an example:</p>
            <ExamplePrompts onSelect={handleExampleSelect} />
          </div>
        </div>
      </section>

      {/* ── Error State ── */}
      {status === "error" && (
        <section className="px-4 pb-16 animate-fade-in">
          <div className="max-w-3xl mx-auto">
            <div className="bg-red-950/30 border border-red-500/30 rounded-xl p-4 flex items-start gap-3">
              <div className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-red-400 text-xs font-bold">!</span>
              </div>
              <div>
                <p className="text-red-400 text-sm font-medium">Generation Failed</p>
                <p className="text-red-400/70 text-xs mt-1">{errorMsg}</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Output Section ── */}
      {status === "success" && htmlOutput && (
        <section ref={outputRef} className="px-4 pb-24 animate-slide-up">
          <div className="max-w-5xl mx-auto">

            {/* Output header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 rounded-full bg-green-400" />
                  <h2 className="text-base font-semibold text-white">Your Landing Page</h2>
                </div>
                {usage && (
                  <TokenBadge input={usage.inputTokens} output={usage.outputTokens} />
                )}
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-2 text-xs px-4 py-2 rounded-lg border border-[#1e2a3d] bg-[#111827] text-[#9ca3af] hover:text-white hover:border-[#0ca1e8]/40 transition-all duration-200"
                >
                  {copied ? (
                    <>
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6L5 9L10 3" stroke="#4ade80" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span className="text-green-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <rect x="4" y="4" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.2" />
                        <path d="M1 8V1H8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                      </svg>
                      Copy HTML
                    </>
                  )}
                </button>

                <button
                  onClick={handleDownload}
                  className="flex items-center gap-2 text-xs px-4 py-2 rounded-lg bg-[#0ca1e8] text-white hover:bg-[#36b9f7] transition-all duration-200 font-medium shadow-md hover:shadow-[0_0_20px_-5px_rgba(12,161,232,0.6)]"
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M6 1V8M6 8L3.5 5.5M6 8L8.5 5.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M1 10H11" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  Download .html
                </button>
              </div>
            </div>

            {/* Code block */}
            <div className="relative">
              {/* Top bar */}
              <div className="flex items-center gap-1.5 bg-[#0d1117] border border-[#1e2a3d] border-b-0 rounded-t-xl px-4 py-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
                <span className="ml-3 text-xs text-[#2d3748] font-mono">
                  {promptToFilename(prompt)}
                </span>
              </div>

              {/* Code content */}
              <pre className="code-block rounded-t-none rounded-b-xl max-h-[520px] overflow-y-auto text-xs leading-relaxed">
                {htmlOutput}
              </pre>

              {/* Line count badge */}
              <div className="absolute bottom-3 right-3 text-[10px] text-[#2d3748] bg-[#0d1117] border border-[#1e2a3d] rounded px-2 py-0.5">
                {htmlOutput.split("\n").length} lines
              </div>
            </div>

            {/* Generate again prompt */}
            <div className="mt-6 text-center">
              <button
                onClick={() => {
                  setStatus("idle");
                  setHtml("");
                  setUsage(null);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="text-xs text-[#4b5563] hover:text-[#36b9f7] transition-colors underline underline-offset-2"
              >
                ← Generate another page
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ── How it works (shown on idle) ── */}
      {status === "idle" && (
        <section className="px-4 pb-24 animate-fade-in">
          <div className="max-w-4xl mx-auto">
            <p className="text-center text-xs font-medium text-[#2d3748] uppercase tracking-widest mb-10">
              How it works
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {[
                {
                  step: "01",
                  title: "Describe your product",
                  body: "Write a short prompt about what your SaaS does — its name, audience, and key benefit.",
                  icon: "✍️",
                },
                {
                  step: "02",
                  title: "AI generates HTML",
                  body: "Claude writes a complete, production-ready HTML file with Tailwind CSS styling.",
                  icon: "⚡",
                },
                {
                  step: "03",
                  title: "Copy or download",
                  body: "Copy the code to your clipboard or download the .html file. Ship it instantly.",
                  icon: "🚀",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="bg-[#111827] border border-[#1e2a3d] rounded-xl p-6 hover:border-[#0ca1e8]/30 transition-all duration-300"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-2xl">{item.icon}</span>
                    <span className="text-xs font-mono text-[#0ca1e8] font-medium">{item.step}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-white mb-2">{item.title}</h3>
                  <p className="text-xs text-[#4b5563] leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-[#1e2a3d] py-8 px-4 text-center">
        <p className="text-xs text-[#2d3748]">
          Built with{" "}
          <a href="https://nextjs.org" className="hover:text-[#36b9f7] transition-colors" target="_blank" rel="noopener noreferrer">
            Next.js
          </a>{" "}
          &{" "}
          <a href="https://anthropic.com" className="hover:text-[#36b9f7] transition-colors" target="_blank" rel="noopener noreferrer">
            Claude AI
          </a>{" "}
          · Altis AI MVP
        </p>
      </footer>
    </div>
  );
}
