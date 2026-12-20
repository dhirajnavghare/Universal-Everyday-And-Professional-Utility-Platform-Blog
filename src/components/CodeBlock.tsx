"use client";

import { Check, Copy } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";

export function CodeBlock({ children }: { children: ReactNode }) {
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = preRef.current?.innerText ?? "";
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <div className="group relative my-5">
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? "Copied code snippet" : "Copy code snippet"}
        className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-md border border-slate-600 bg-slate-800/90 px-2 py-1 text-[11px] font-medium text-slate-200 opacity-85 hover:opacity-100 hover:bg-slate-700 cursor-pointer transition-opacity"
      >
        {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
        {copied ? "Copied" : "Copy"}
      </button>
      <pre ref={preRef} className="!my-0 pr-20">
        {children}
      </pre>
    </div>
  );
}
