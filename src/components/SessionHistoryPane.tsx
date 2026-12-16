"use client";

import React, { useState } from "react";
import { Session, formatSessionDate } from "@/lib/sanctuary-storage";

interface SessionHistoryPaneProps {
  isOpen: boolean;
  onToggle: () => void;
  sessions: Session[];
  trashSessions: Session[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (id: string, e: React.MouseEvent) => void;
  onRestoreSession: (id: string, e: React.MouseEvent) => void;
  onPurgeSession: (id: string, e: React.MouseEvent) => void;
  onEmptyTrash: () => void;
  onPruneActiveSessions: (ids: string[]) => void;
  onPruneTrashSessions: (ids: string[]) => void;
  searchQuery: string;
  activeSearchHighlight?: string;
  onSearchQueryChange: (q: string) => void;
  onSelectSearchResult: (sessionId: string, query: string) => void;
}

export function SessionHistoryPane({
  isOpen,
  onToggle,
  sessions,
  trashSessions,
  activeSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  onRestoreSession,
  onPurgeSession,
  onEmptyTrash,
  onPruneActiveSessions,
  onPruneTrashSessions,
  searchQuery,
  activeSearchHighlight,
  onSearchQueryChange,
  onSelectSearchResult,
}: SessionHistoryPaneProps) {
  const [tab, setTab] = useState<"active" | "search" | "trash">("active");
  const [trashedIds, setTrashedIds] = useState<Set<string>>(new Set());
  const [restoredIds, setRestoredIds] = useState<Set<string>>(new Set());
  const [confirmingEmptyTrash, setConfirmingEmptyTrash] = useState(false);

  // Clean up dimmed items when crossing between Inquiries, Search, and Trash
  const handleSwitchTab = (newTab: "active" | "search" | "trash") => {
    setConfirmingEmptyTrash(false);
    if (newTab === "trash") {
      if (trashedIds.size > 0) {
        onPruneActiveSessions(Array.from(trashedIds));
        setTrashedIds(new Set());
      }
    } else if (newTab === "active") {
      if (restoredIds.size > 0) {
        onPruneTrashSessions(Array.from(restoredIds));
        setRestoredIds(new Set());
      }
    }
    setTab(newTab);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setTrashedIds((prev) => new Set(prev).add(id));
    onDeleteSession(id, e);
  };

  const handleRestoreFromActive = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setTrashedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    onRestoreSession(id, e);
  };

  const handleRestoreFromTrash = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setRestoredIds((prev) => new Set(prev).add(id));
    onRestoreSession(id, e);
  };

  const handleReTrashFromTrash = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setRestoredIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    onDeleteSession(id, e);
  };

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 w-72 sm:w-80 bg-[var(--bg-card)] border-r border-[var(--border-line)] flex flex-col transition-transform duration-300 ease-in-out shadow-xl ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {/* Pane Header */}
      <div className="p-4 border-b border-[var(--border-line)] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleSwitchTab("active")}
            className={`font-serif text-sm tracking-wide transition-colors cursor-pointer ${
              tab === "active"
                ? "text-[var(--text-main)] font-medium border-b border-[var(--amber-soft)] pb-0.5"
                : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
            }`}
          >
            Inquiries
          </button>
          <span className="text-xs text-[var(--border-line)]">•</span>
          <button
            onClick={() => handleSwitchTab("search")}
            className={`font-serif text-sm tracking-wide transition-colors cursor-pointer ${
              tab === "search"
                ? "text-[var(--text-main)] font-medium border-b border-[var(--amber-soft)] pb-0.5"
                : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
            }`}
          >
            Search
          </button>
          <span className="text-xs text-[var(--border-line)]">•</span>
          <button
            onClick={() => handleSwitchTab("trash")}
            className={`font-serif text-sm tracking-wide transition-colors cursor-pointer ${
              tab === "trash"
                ? "text-[var(--text-main)] font-medium border-b border-[var(--amber-soft)] pb-0.5"
                : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
            }`}
          >
            Trash
          </button>
        </div>

        <button
          onClick={onToggle}
          className="text-xl text-[var(--text-muted)] hover:text-[var(--text-main)] p-1.5 hover:bg-[var(--bg-input)] rounded-lg transition-colors cursor-pointer leading-none"
          title="Close Sessions Pane"
        >
          &times;
        </button>
      </div>

      {tab === "active" ? (
        <>
          {/* New Session Button */}
          <div className="p-3">
            <button
              onClick={onNewSession}
              className="w-full py-2.5 px-4 rounded-xl bg-[var(--bg-input)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-line)] text-sm text-[var(--text-main)] flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm group"
            >
              <span className="text-[var(--amber-soft)] group-hover:scale-125 transition-transform text-base">+</span>
              <span className="font-medium">New Inquiry</span>
            </button>
          </div>

          {/* Active Sessions List */}
          <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2">
            {sessions.length === 0 ? (
              <div className="p-6 text-center text-xs text-[var(--text-faint)] font-serif italic">
                No previous sessions yet. Begin when ready.
              </div>
            ) : (
              sessions.map((session) => {
                const isTrashed = trashedIds.has(session.id);
                const isActive = !isTrashed && session.id === activeSessionId;
                const dateDisplay = formatSessionDate(session);

                return (
                  <div
                    key={session.id}
                    onClick={() => {
                      if (!isTrashed) {
                        onSelectSession(session.id);
                      }
                    }}
                    className={`w-full p-3 rounded-xl border text-left transition-all group flex items-start justify-between gap-3 ${
                      isTrashed
                        ? "opacity-35 hover:opacity-55 cursor-default bg-transparent border-dashed border-[var(--border-line)]"
                        : isActive
                        ? "bg-[var(--bg-input)] border-[var(--border-glow)] text-[var(--text-main)] shadow-sm cursor-pointer"
                        : "bg-transparent border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-input)] hover:text-[var(--text-main)] cursor-pointer"
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-serif text-sm text-[var(--text-main)] line-clamp-3 leading-relaxed break-words">
                        {session.messages && session.messages.length > 0 && session.messages[0].role === "user"
                          ? session.messages[0].content
                          : (session.title || "Untitled Session")}
                      </div>
                      {dateDisplay && (
                        <div className="text-xs text-[var(--text-faint)] mt-1.5 flex items-center">
                          <span>{dateDisplay}</span>
                        </div>
                      )}
                    </div>

                    {/* Action Icon: Restore if trashed, else Trash */}
                    {isTrashed ? (
                      <button
                        onClick={(e) => handleRestoreFromActive(session.id, e)}
                        className="p-1.5 rounded-lg hover:bg-[var(--bg-card-hover)] text-[var(--text-faint)] hover:text-[var(--text-main)] transition-colors cursor-pointer shrink-0 mt-0.5"
                        title="Restore"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.75"
                            d="M3 10h10a5 5 0 015 5v2m0 0l-3-3m3 3l3-3M3 10l3-3m-3 3l3 3"
                          />
                        </svg>
                      </button>
                    ) : (
                      <button
                        onClick={(e) => handleDelete(session.id, e)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-rose-500/10 text-[var(--text-faint)] hover:text-[var(--rose-dusk)] transition-all cursor-pointer shrink-0 mt-0.5"
                        title="Move to Trash"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.75"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </>
      ) : tab === "search" ? (
        /* Search Tab */
        <div className="flex-1 flex flex-col min-h-0">
          <div className="p-3 border-b border-[var(--border-line)]">
            <div className="relative flex items-center">
              <span className="absolute left-3 text-[var(--text-faint)] pointer-events-none">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchQuery.trim()) {
                    const q = searchQuery.trim().toLowerCase();
                    const activeSessionMatches = sessions.some(
                      (s) =>
                        s.id === activeSessionId &&
                        ((s.title || "").toLowerCase().includes(q) ||
                          s.messages?.some((m) => m.content && m.content.toLowerCase().includes(q)))
                    );

                    // If the active highlight hasn't been set yet (or user switched query), activate it on Enter
                    if (!activeSearchHighlight || activeSearchHighlight.toLowerCase() !== q) {
                      e.preventDefault();
                      const targetId = activeSessionMatches
                        ? activeSessionId
                        : sessions.find((session) => {
                            if ((session.title || "").toLowerCase().includes(q)) return true;
                            return session.messages?.some((m) => m.content && m.content.toLowerCase().includes(q));
                          })?.id;

                      if (targetId) {
                        onSelectSearchResult(targetId, searchQuery);
                      }
                    }
                    // If active highlight is already active and matches current session, let global Enter cycle through the hits!
                  }
                }}
                placeholder="Search across all inquiries..."
                autoFocus
                className="sanctuary-search-input w-full pl-8 pr-7 py-2 text-xs bg-[var(--bg-input)] border border-[var(--border-line)] rounded-xl text-[var(--text-main)] placeholder-[var(--text-faint)] focus:outline-none focus:border-[var(--amber-soft)] transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchQueryChange("")}
                  className="absolute right-2.5 text-[var(--text-faint)] hover:text-[var(--text-main)] text-sm cursor-pointer"
                  title="Clear search"
                >
                  &times;
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2">
            {!searchQuery.trim() ? (
              <div className="p-8 text-center text-xs text-[var(--text-faint)] font-serif italic">
                Type words or phrases to search through all sessions.
              </div>
            ) : (() => {
              const q = searchQuery.trim().toLowerCase();
              const countOccurrences = (str: string) => {
                let count = 0;
                let pos = 0;
                const lower = str.toLowerCase();
                while (true) {
                  const idx = lower.indexOf(q, pos);
                  if (idx === -1) break;
                  count++;
                  pos = idx + q.length;
                }
                return count;
              };

              const matchedSessions = sessions
                .map((session) => {
                  const matchingMessages: { role: string; content: string }[] = [];
                  let totalMatches = 0;

                  if (session.messages) {
                    for (const m of session.messages) {
                      if (m.content) {
                        const occurrences = countOccurrences(m.content);
                        if (occurrences > 0) {
                          totalMatches += occurrences;
                          matchingMessages.push(m);
                        }
                      }
                    }
                  }

                  if (totalMatches === 0 && (session.title || "").toLowerCase().includes(q)) {
                    totalMatches += countOccurrences(session.title || "");
                  }

                  if (totalMatches === 0) {
                    return null;
                  }

                  return {
                    session,
                    matchingMessages,
                    totalMatches,
                  };
                })
                .filter(Boolean) as {
                  session: Session;
                  matchingMessages: { role: string; content: string }[];
                  totalMatches: number;
                }[];

              if (matchedSessions.length === 0) {
                return (
                  <div className="p-8 text-center text-xs text-[var(--text-faint)] font-serif italic">
                    No inquiries found matching &ldquo;{searchQuery}&rdquo;.
                  </div>
                );
              }

              return matchedSessions.map(({ session, matchingMessages, totalMatches }) => {
                const isSelectedResult = session.id === activeSessionId && Boolean(activeSessionId);
                const dateDisplay = formatSessionDate(session);

                // Helper to render text with highlighted query
                const highlightMatch = (text: string) => {
                  const lower = text.toLowerCase();
                  const idx = lower.indexOf(q);
                  if (idx === -1) return text;

                  // Extract a snippet around the match
                  const start = Math.max(0, idx - 40);
                  const end = Math.min(text.length, idx + q.length + 60);
                  const prefix = start > 0 ? "..." : "";
                  const suffix = end < text.length ? "..." : "";
                  const snippet = text.slice(start, end);

                  const snippetLower = snippet.toLowerCase();
                  const snippetIdx = snippetLower.indexOf(q);
                  if (snippetIdx === -1) return snippet;

                  const before = snippet.slice(0, snippetIdx);
                  const matchStr = snippet.slice(snippetIdx, snippetIdx + q.length);
                  const after = snippet.slice(snippetIdx + q.length);

                  return (
                    <span>
                      {prefix}
                      {before}
                      <mark className="bg-[var(--amber-soft)]/30 text-[var(--text-main)] rounded px-1 py-0.2 font-semibold">
                        {matchStr}
                      </mark>
                      {after}
                      {suffix}
                    </span>
                  );
                };

                return (
                  <div
                    key={session.id}
                    onClick={() => onSelectSearchResult(session.id, searchQuery)}
                    className={`w-full p-3 rounded-xl border text-left transition-all group cursor-pointer ${
                      isSelectedResult
                        ? "bg-[var(--bg-input)] border-[var(--border-glow)] text-[var(--text-main)] shadow-sm"
                        : "bg-transparent border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-input)] hover:text-[var(--text-main)]"
                    }`}
                  >
                    {/* Header: Inquiry title / first message (up to 2 lines) and match badge */}
                    <div className="flex items-start justify-between gap-2.5 mb-2">
                      <div className="font-serif text-[13px] font-medium text-[var(--text-muted)] line-clamp-2 leading-snug break-words group-hover:text-[var(--text-main)] transition-colors">
                        {session.messages && session.messages.length > 0 && session.messages[0].role === "user"
                          ? session.messages[0].content
                          : (session.title || "Untitled Session")}
                      </div>
                      {totalMatches > 0 && (
                        <span className="text-[10px] text-[var(--amber-soft)] font-mono shrink-0 pt-0.5">
                          {totalMatches} match{totalMatches > 1 ? "es" : ""}
                        </span>
                      )}
                    </div>

                    {/* Excerpt matches: Prominent reading style */}
                    {matchingMessages.length > 0 && (
                      <div className="space-y-1.5 font-serif text-sm text-[var(--text-main)] leading-relaxed border-l-2 border-[var(--amber-soft)]/60 pl-2.5 my-1">
                        {matchingMessages.slice(0, 2).map((m, mIdx) => (
                          <div key={mIdx} className="line-clamp-2">
                            <span className="not-italic font-sans text-[10px] tracking-wider uppercase text-[var(--amber-soft)] mr-1.5 font-medium">
                              {m.role === "user" ? "You" : "Awake"}
                            </span>
                            <span className="opacity-90">{highlightMatch(m.content)}</span>
                          </div>
                        ))}
                        {matchingMessages.length > 2 && (
                          <div className="font-sans text-[11px] text-[var(--text-faint)] not-italic">
                            +{matchingMessages.length - 2} more match{matchingMessages.length - 2 > 1 ? "es" : ""}
                          </div>
                        )}
                      </div>
                    )}

                    {dateDisplay && (
                      <div className="text-[10px] text-[var(--text-faint)] mt-1.5">
                        {dateDisplay}
                      </div>
                    )}
                  </div>
                );
              });
            })()}
          </div>
        </div>
      ) : (
        /* Trash Tab */
        <div className="flex-1 flex flex-col">
          {trashSessions.length > 0 && (
            <div className="px-3 h-11 border-b border-[var(--border-line)] flex items-center justify-end text-xs text-[var(--text-faint)]">
              {confirmingEmptyTrash ? (
                <div className="flex items-center gap-2">
                  <span className="text-[var(--text-muted)]">Permanently delete all?</span>
                  <button
                    onClick={() => setConfirmingEmptyTrash(false)}
                    className="px-2 py-0.5 rounded text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-input)] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      setConfirmingEmptyTrash(false);
                      onEmptyTrash();
                    }}
                    className="px-2 py-0.5 rounded bg-rose-500/15 text-[var(--rose-dusk)] hover:bg-rose-500/25 transition-colors cursor-pointer font-medium"
                  >
                    Confirm
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmingEmptyTrash(true)}
                  className="py-0.5 text-[var(--rose-dusk)] hover:underline cursor-pointer"
                >
                  Empty Trash
                </button>
              )}
            </div>
          )}

          <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2">
            {trashSessions.length === 0 ? (
              <div className="p-12 text-center text-sm text-[var(--text-muted)] font-serif italic">
                Trash is empty.
              </div>
            ) : (
              trashSessions.map((session) => {
                const isRestored = restoredIds.has(session.id);
                const isActive = session.id === activeSessionId;
                const dateDisplay = formatSessionDate(session);

                return (
                  <div
                    key={session.id}
                    onClick={() => onSelectSession(session.id)}
                    className={`w-full p-3 rounded-xl border text-left transition-all group flex items-start justify-between gap-3 ${
                      isRestored
                        ? "opacity-35 hover:opacity-55 cursor-default bg-transparent border-dashed border-[var(--border-line)]"
                        : isActive
                        ? "bg-[var(--bg-input)] border-[var(--border-glow)] text-[var(--text-main)] shadow-sm cursor-pointer"
                        : "bg-[var(--bg-input)]/40 border-[var(--border-line)]/50 text-[var(--text-muted)] hover:bg-[var(--bg-input)] hover:text-[var(--text-main)] cursor-pointer"
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-serif text-sm text-[var(--text-main)] line-clamp-3 leading-relaxed break-words">
                        {session.messages && session.messages.length > 0 && session.messages[0].role === "user"
                          ? session.messages[0].content
                          : (session.title || "Untitled Session")}
                      </div>
                      {dateDisplay && (
                        <div className="text-xs text-[var(--text-faint)] mt-1.5 flex items-center">
                          <span>{dateDisplay}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center shrink-0 mt-0.5">
                      {isRestored ? (
                        <button
                          onClick={(e) => handleReTrashFromTrash(session.id, e)}
                          className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[var(--text-faint)] hover:text-[var(--rose-dusk)] transition-all cursor-pointer"
                          title="Move back to Trash"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.75"
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      ) : (
                        <button
                          onClick={(e) => handleRestoreFromTrash(session.id, e)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-[var(--bg-card-hover)] text-[var(--text-faint)] hover:text-[var(--text-main)] border border-transparent hover:border-[var(--border-line)] transition-all cursor-pointer"
                          title="Restore to Active Inquiries"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.75"
                              d="M3 10h10a5 5 0 015 5v2m0 0l3-3m-3 3l-3-3M3 10l3-3m-3 3l3 3"
                            />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Pane Footer */}
      <div className="p-3 border-t border-[var(--border-line)] text-center text-xs text-[var(--text-faint)] font-serif italic">
        Held in confidence on this machine.
      </div>
    </aside>
  );
}