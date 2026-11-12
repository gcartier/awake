"use client";

import React, { useState } from "react";
import { InquiryItem } from "@/lib/inquiry-library";

interface PointingCompassProps {
  inquiries: InquiryItem[];
  activeCategory: InquiryItem["category"];
  onSelectCategory: (cat: InquiryItem["category"]) => void;
  onSendToNotes: (text: string) => void;
}

export function PointingCompass({
  inquiries,
  activeCategory,
  onSelectCategory,
  onSendToNotes,
}: PointingCompassProps) {
  const filtered = inquiries.filter((inq) => inq.category === activeCategory);
  const [index, setIndex] = useState(0);
  const [showDeepening, setShowDeepening] = useState(false);

  const current = filtered[index % filtered.length] || inquiries[0];

  const handleNext = () => {
    setShowDeepening(false);
    setIndex((prev) => (prev + 1) % filtered.length);
  };

  const handlePrev = () => {
    setShowDeepening(false);
    setIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
  };

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col items-center animate-fade-in">
      {/* Category selector */}
      <div className="flex items-center gap-2 p-1.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-line)] mb-8 shadow-sm">
        <button
          onClick={() => {
            onSelectCategory("direct-pointing");
            setIndex(0);
            setShowDeepening(false);
          }}
          className={`px-4 py-2 rounded-full text-xs tracking-wider transition-all cursor-pointer ${
            activeCategory === "direct-pointing"
              ? "bg-[var(--amber-glow)]/20 text-[var(--amber-soft)] border border-[var(--border-glow)] font-medium"
              : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
          }`}
        >
          Direct Pointing
        </button>
        <button
          onClick={() => {
            onSelectCategory("somatic-welcoming");
            setIndex(0);
            setShowDeepening(false);
          }}
          className={`px-4 py-2 rounded-full text-xs tracking-wider transition-all cursor-pointer ${
            activeCategory === "somatic-welcoming"
              ? "bg-[var(--moss-quiet)]/20 text-[var(--moss-quiet)] border border-[var(--moss-quiet)]/30 font-medium"
              : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
          }`}
        >
          Somatic Welcoming
        </button>
        <button
          onClick={() => {
            onSelectCategory("shadow-work");
            setIndex(0);
            setShowDeepening(false);
          }}
          className={`px-4 py-2 rounded-full text-xs tracking-wider transition-all cursor-pointer ${
            activeCategory === "shadow-work"
              ? "bg-[var(--rose-dusk)]/20 text-[var(--rose-dusk)] border border-[var(--rose-dusk)]/30 font-medium"
              : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
          }`}
        >
          Shadow Integration
        </button>
      </div>

      {/* The Contemplation Sanctuary Card */}
      <div className="w-full relative rounded-2xl bg-[var(--bg-card)] border border-[var(--border-line)] p-8 sm:p-12 shadow-2xl transition-all">
        {/* Ambient subtle glow inside the card */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-[var(--amber-glow)]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between text-xs tracking-widest uppercase text-[var(--text-muted)] mb-6">
          <span>{current.title}</span>
          <span className="font-mono">
            {index + 1} / {filtered.length}
          </span>
        </div>

        {/* The Core Pointing */}
        <div className="my-6">
          <p className="font-serif text-2xl sm:text-3xl text-[var(--text-main)] leading-relaxed italic tracking-wide">
            &ldquo;{current.pointing}&rdquo;
          </p>
        </div>

        {/* Somatic Invitation */}
        <div className="mt-8 pt-6 border-t border-[var(--border-line)] flex items-start gap-4">
          <div className="mt-1 w-2 h-2 rounded-full bg-[var(--amber-glow)] shrink-0" />
          <p className="text-sm leading-relaxed text-[var(--text-muted)]">
            <strong className="text-[var(--text-main)] font-medium">Somatic Anchor: </strong>
            {current.somaticInvitation}
          </p>
        </div>

        {/* Deepening Question (Expandable) */}
        {showDeepening ? (
          <div className="mt-6 p-5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-glow)] animate-fade-in">
            <div className="text-xs uppercase tracking-widest text-[var(--amber-soft)] mb-2 font-medium">
              Inquiry Deepening
            </div>
            <p className="font-serif text-lg text-[var(--text-main)] italic leading-relaxed">
              {current.deepeningQuestion}
            </p>
          </div>
        ) : (
          <div className="mt-6">
            <button
              onClick={() => setShowDeepening(true)}
              className="text-xs tracking-wider text-[var(--amber-soft)] hover:underline flex items-center gap-1.5 cursor-pointer"
            >
              <span>+ Open deepening inquiry</span>
            </button>
          </div>
        )}

        {/* Card Footer: Navigation & Actions */}
        <div className="mt-10 pt-6 border-t border-[var(--border-line)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              className="px-4 py-2 rounded-lg bg-[var(--bg-input)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-line)] text-xs text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
            >
              &larr; Previous
            </button>
            <button
              onClick={handleNext}
              className="px-4 py-2 rounded-lg bg-[var(--bg-input)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-line)] text-xs text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
            >
              Next Pointing &rarr;
            </button>
          </div>

          <button
            onClick={() => onSendToNotes(current.pointing)}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--amber-soft)] transition-colors cursor-pointer"
            title="Log this pointing into session notes"
          >
            Add to Notes
          </button>
        </div>
      </div>
    </div>
  );
}
