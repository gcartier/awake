"use client";

import React, { useState } from "react";

export interface SessionNote {
  id: string;
  timestamp: string;
  text: string;
  tag?: string;
}

interface GuideNotebookProps {
  notes: SessionNote[];
  onAddNote: (text: string, tag?: string) => void;
  onClearNotes: () => void;
}

const QUICK_TAGS = ["Contraction", "Tenderness", "Glimpse", "Shadow", "Release", "Silence"];

export function GuideNotebook({ notes, onAddNote, onClearNotes }: GuideNotebookProps) {
  const [inputText, setInputText] = useState("");
  const [selectedTag, setSelectedTag] = useState<string>("Contraction");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onAddNote(inputText.trim(), selectedTag);
    setInputText("");
  };

  return (
    <div className="w-full max-w-3xl mx-auto mt-12 p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-line)] shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-serif text-lg text-[var(--text-main)] font-normal">
            Guide&apos;s Copilot &bull; Session Journal
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Record client expressions, somatic shifts, and emergent awareness in real-time.
          </p>
        </div>

        {notes.length > 0 && (
          <button
            onClick={onClearNotes}
            className="text-[11px] text-[var(--text-faint)] hover:text-[var(--rose-dusk)] transition-colors cursor-pointer"
          >
            Clear Session
          </button>
        )}
      </div>

      {/* Note input form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Note client felt-sense words, physical shifts, or inquiry reflections..."
          rows={3}
          className="w-full p-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-line)] focus:border-[var(--amber-glow)] outline-none text-sm text-[var(--text-main)] placeholder-[var(--text-faint)] leading-relaxed resize-none transition-colors"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] tracking-wider uppercase text-[var(--text-muted)] mr-1">
              Tag:
            </span>
            {QUICK_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`px-2.5 py-1 rounded-full text-[11px] transition-all cursor-pointer ${
                  selectedTag === tag
                    ? "bg-[var(--amber-glow)]/20 text-[var(--amber-soft)] border border-[var(--border-glow)]"
                    : "bg-[var(--bg-input)] border border-[var(--border-line)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={!inputText.trim()}
            className="px-5 py-2 rounded-xl bg-[var(--amber-glow)] hover:bg-[var(--amber-soft)] text-[#161412] font-medium text-xs tracking-wider transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Capture Note
          </button>
        </div>
      </form>

      {/* Notes Stream */}
      {notes.length > 0 && (
        <div className="mt-8 pt-6 border-t border-[var(--border-line)] space-y-3 max-h-72 overflow-y-auto pr-1">
          {notes.map((note) => (
            <div
              key={note.id}
              className="p-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-line)] flex items-start justify-between gap-3 text-xs animate-fade-in"
            >
              <div className="space-y-1">
                <p className="text-[var(--text-main)] leading-relaxed">{note.text}</p>
                <div className="text-[10px] text-[var(--text-muted)] flex items-center gap-2">
                  <span>{note.timestamp}</span>
                  {note.tag && (
                    <span className="text-[var(--amber-soft)] font-medium">#{note.tag}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
