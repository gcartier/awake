"use client";

import React from "react";
import { Session } from "@/lib/sanctuary-storage";

interface SessionHistoryPaneProps {
  isOpen: boolean;
  onToggle: () => void;
  sessions: Session[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (id: string, e: React.MouseEvent) => void;
}

export function SessionHistoryPane({
  isOpen,
  onToggle,
  sessions,
  activeSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
}: SessionHistoryPaneProps) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 w-72 bg-[var(--bg-card)] border-r border-[var(--border-line)] flex flex-col transition-transform duration-300 ease-in-out ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {/* Pane Header */}
      <div className="p-4 border-b border-[var(--border-line)] flex items-center justify-between">
        <h2 className="font-serif text-sm tracking-wide text-[var(--text-main)] font-normal">
          Sessions
        </h2>
        <button
          onClick={onToggle}
          className="text-lg text-[var(--text-muted)] hover:text-[var(--text-main)] p-1.5 hover:bg-[var(--bg-input)] rounded-lg transition-colors cursor-pointer leading-none"
          title="Close Sessions Pane"
        >
          &times;
        </button>
      </div>

      {/* New Session Button */}
      <div className="p-3">
        <button
          onClick={onNewSession}
          className="w-full py-2.5 px-4 rounded-xl bg-[var(--bg-input)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-line)] text-xs text-[var(--text-main)] flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm group"
        >
          <span className="text-[var(--amber-soft)] group-hover:scale-125 transition-transform">+</span>
          <span>New Inquiry Session</span>
        </button>
      </div>

      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1.5">
        {sessions.length === 0 ? (
          <div className="p-6 text-center text-xs text-[var(--text-faint)] font-serif italic">
            No previous sessions yet. Begin when ready.
          </div>
        ) : (
          sessions.map((session) => {
            const isActive = session.id === activeSessionId;
            return (
              <div
                key={session.id}
                onClick={() => onSelectSession(session.id)}
                className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer group flex items-start justify-between gap-2 ${
                  isActive
                    ? "bg-[var(--bg-input)] border-[var(--border-glow)] text-[var(--text-main)] shadow-sm"
                    : "bg-transparent border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-input)] hover:text-[var(--text-main)]"
                }`}
              >
                <div className="truncate flex-1">
                  <div className="text-xs font-medium truncate leading-tight">
                    {session.title || "Untitled Session"}
                  </div>
                  <div className="text-[10px] text-[var(--text-faint)] mt-1">
                    {session.updatedAt}
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm("Delete this session from disk?")) {
                      onDeleteSession(session.id, e);
                    }
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-rose-500/10 text-[var(--text-faint)] hover:text-[var(--rose-dusk)] transition-all cursor-pointer"
                  title="Delete Session"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Pane Footer */}
      <div className="p-3 border-t border-[var(--border-line)] text-center text-[10px] text-[var(--text-faint)] font-serif italic">
        Held in confidence on this machine.
      </div>
    </aside>
  );
}
