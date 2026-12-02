"use client";

import React, { useState, useEffect } from "react";
import { LandscapeProfile } from "@/lib/sanctuary-storage";

interface LandscapePaneProps {
  isOpen: boolean;
  onToggle: () => void;
  landscapes: LandscapeProfile[];
  activeLandscapeIds: string[];
  editingLandscapeId: string;
  onToggleLandscape: (id: string) => void;
  onSelectEditingLandscape: (id: string) => void;
  onUpdateLandscape: (id: string, content: string) => void;
}

export function LandscapePane({
  isOpen,
  onToggle,
  landscapes,
  activeLandscapeIds,
  editingLandscapeId,
  onToggleLandscape,
  onSelectEditingLandscape,
  onUpdateLandscape,
}: LandscapePaneProps) {
  const current = landscapes.find((l) => l.id === editingLandscapeId) || landscapes[0];
  const [editorText, setEditorText] = useState(current?.content || "");
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (current) {
      setEditorText(current.content);
      setIsSaved(false);
    }
  }, [current]);

  const handleSave = () => {
    if (current) {
      onUpdateLandscape(current.id, editorText);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    }
  };

  return (
    <aside
      className={`fixed inset-y-0 right-0 z-30 w-72 sm:w-80 bg-[var(--bg-card)] border-l border-[var(--border-line)] flex flex-col transition-transform duration-300 ease-in-out shadow-2xl ${
        isOpen ? "translate-x-0" : "translate-x-full"
      }`}
    >
      {/* Pane Header */}
      <div className="p-4 border-b border-[var(--border-line)] flex items-center justify-between">
        <h2 className="font-serif text-sm tracking-wide text-[var(--text-main)] font-normal">
          Landscapes
        </h2>
        <button
          onClick={onToggle}
          className="text-xl text-[var(--text-muted)] hover:text-[var(--text-main)] p-1.5 hover:bg-[var(--bg-input)] rounded-lg transition-colors cursor-pointer leading-none"
          title="Close Landscapes Pane"
        >
          &times;
        </button>
      </div>

      {/* Landscape Switcher Tabs */}
      <div className="p-3 border-b border-[var(--border-line)] bg-[var(--bg-input)] flex items-center justify-between gap-2 overflow-x-auto">
        <div className="flex items-center gap-1.5 flex-wrap">
          {landscapes.map((l) => {
            const isPushed = activeLandscapeIds.includes(l.id);
            const isEditing = l.id === current?.id;
            return (
              <button
                key={l.id}
                onClick={() => {
                  onToggleLandscape(l.id);
                  onSelectEditingLandscape(l.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                  isPushed
                    ? "bg-[var(--bg-card)] text-[var(--amber-soft)] border border-[var(--border-glow)] shadow-sm font-semibold"
                    : "text-[var(--text-muted)] hover:text-[var(--text-main)] border border-transparent"
                } ${isEditing && !isPushed ? "underline decoration-dotted underline-offset-4" : ""}`}
                title={isPushed ? `${l.filename} (Active - click to deactivate)` : `${l.filename} (Inactive - click to activate)`}
              >
                <span
                  className={`inline-block w-1.5 h-1.5 rounded-full transition-opacity ${
                    isPushed ? "bg-[var(--amber-glow)]" : "bg-transparent opacity-0"
                  }`}
                />
                {l.filename}
              </button>
            );
          })}
        </div>
      </div>

      {/* Markdown Textarea Editor */}
      <div className="flex-1 p-4 flex flex-col">
        <textarea
          value={editorText}
          onChange={(e) => {
            setEditorText(e.target.value);
            setIsSaved(false);
          }}
          placeholder="Enter your personal childhood background, core wounds, emotional knots, and somatic tendencies..."
          className="flex-1 w-full p-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-line)] focus:border-[var(--border-glow)] outline-none font-mono text-xs text-[var(--text-main)] placeholder-[var(--text-faint)] leading-relaxed resize-none transition-colors"
        />
      </div>

      {/* Pane Footer with Save button */}
      <div className="p-3 border-t border-[var(--border-line)] flex items-center justify-between">
        <span className="text-[10px] text-[var(--text-faint)] font-mono">
          {current.filename}
        </span>
        <button
          onClick={handleSave}
          className="px-4 py-1.5 rounded-xl bg-[var(--amber-glow)] hover:bg-[var(--amber-soft)] text-[#161412] text-xs font-medium transition-all cursor-pointer shadow-sm"
        >
          {isSaved ? "Saved!" : "Save Landscape"}
        </button>
      </div>
    </aside>
  );
}
