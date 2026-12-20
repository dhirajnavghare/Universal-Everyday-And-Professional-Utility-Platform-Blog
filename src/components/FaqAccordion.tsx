"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import type { FaqItem } from "@/lib/types";

export function FaqAccordion({ faqs }: { faqs: FaqItem[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  if (faqs.length === 0) return null;

  return (
    <section aria-labelledby="faq-heading" className="mt-12">
      <h2 id="faq-heading" className="font-editorial text-2xl font-bold text-[var(--fg)] mb-4">
        Frequently Asked Questions
      </h2>
      <div className="space-y-2.5">
        {faqs.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={faq.question} className="ed-card overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-[var(--fg)] hover:bg-[var(--surface-muted)] cursor-pointer transition-colors"
              >
                <span className="text-[0.98rem]">{faq.question}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[var(--fg-subtle)] transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-[var(--border)] px-5 py-4 text-sm leading-relaxed text-[var(--fg-muted)]">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
