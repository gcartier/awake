"use client";

import React from "react";

interface SanctuaryNavProps {
  theme: "twilight" | "dawn";
  onToggleTheme: () => void;
  focusMode: boolean;
  onToggleFocus: () => void;
  sessionMinutes: number;
}

export function SanctuaryNav({
  theme,
  onToggleTheme,
  focusMode,
  onToggleFocus,
  sessionMinutes,
}: SanctuaryNavProps) {
  return (
    <header className="w-full max-w-5xl mx-auto px-6 py-6 flex items-center justify-between border-b border-[var(--border-line)] transition-opacity duration-500">
      <div className="flex items-center gap-3">
        <div className="w-2.5 h-2.5 rounded-full bg-[var(--amber-glow)] animate-pulse" />
        <div>
          <span className="font-serif text-xl tracking-wide font-normal text-[var(--text-main)]">
            Awake
          </span>
          <span className="ml-3 text-xs tracking-widest uppercase text-[var(--text-muted)] hidden sm:inline">
            Sanctuary &bull; Copilot
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4 text-xs tracking-wider text-[var(--text-muted)]">
        {/* Session presence indicator */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-line)]">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--moss-quiet)]" />
          <span>Presence: {sessionMinutes}m</span>
        </div>

        {/* Focus Mode button */}
        <button
          onClick={onToggleFocus}
          className={`px-3 py-1.5 rounded-full border transition-all cursor-pointer ${
            focusMode
              ? "bg-[var(--amber-glow)]/15 border-[var(--amber-glow)] text-[var(--amber-soft)]"
              : "bg-[var(--bg-card)] border-[var(--border-line)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
          }`}
          title="Toggle Focus / Sanctuary Mode"
        >
          {focusMode ? "Exit Focus" : "Focus Mode"}
        </button>

        {/* Twilight / Dawn Toggle */}
        <button
          onClick={onToggleTheme}
          className="p-2 rounded-full bg-[var(--bg-card)] border border-[var(--border-line)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
          title="Toggle Twilight / Dawn"
        >
          {theme === "twilight" ? (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </button>
      </div>
    </header>
  );
}
