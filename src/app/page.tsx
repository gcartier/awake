"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Session,
  LandscapeProfile,
  SanctuarySettings,
  INITIAL_LANDSCAPES,
  INITIAL_SETTINGS,
  sortSessionsNewestFirst,
} from "@/lib/sanctuary-storage";
import { SessionHistoryPane } from "@/components/SessionHistoryPane";
import { LandscapePane } from "@/components/LandscapePane";
import { SanctuaryChat } from "@/components/SanctuaryChat";
import { SettingsModal } from "@/components/SettingsModal";

export default function AwakeSanctuary() {
  const [isClient, setIsClient] = useState(false);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const selectActiveSession = (id: string | null, sessionList?: Session[]) => {
    setActiveSessionId(id);
    if (id) {
      localStorage.setItem("awake_active_session_id", id);
      const list = sessionList || sessions;
      const target = list.find((s) => s.id === id);
      if (target) {
        const loadedIds = Array.isArray(target.landscapeIds) && target.landscapeIds.length > 0
          ? target.landscapeIds
          : target.landscapeId
          ? [target.landscapeId]
          : ["guillaume"];
        setActiveLandscapeIds(loadedIds);
        if (loadedIds[0]) {
          setEditingLandscapeId(loadedIds[0]);
        }
      }
    } else {
      localStorage.removeItem("awake_active_session_id");
    }
  };

  const [landscapes, setLandscapes] = useState<LandscapeProfile[]>(INITIAL_LANDSCAPES);
  const [activeLandscapeIds, setActiveLandscapeIds] = useState<string[]>(["guillaume"]);
  const [editingLandscapeId, setEditingLandscapeId] = useState<string>("guillaume");

  const [settings, setSettings] = useState<SanctuarySettings>(INITIAL_SETTINGS);
  const [theme, setTheme] = useState<"dark" | "light">("light");

  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [isLandscapeOpen, setIsLandscapeOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [streamingContent, setStreamingContent] = useState<string>("");

  const [isHeaderVisible, setIsHeaderVisible] = useState<boolean>(true);
  const lastScrollYRef = useRef<number>(0);

  const [trashSessions, setTrashSessions] = useState<Session[]>([]);
  const [sessionSearchQuery, setSessionSearchQuery] = useState<string>("");
  const [activeSearchHighlight, setActiveSearchHighlight] = useState<string>("");

  const loadLandscapes = async () => {
    try {
      const res = await fetch("/api/landscapes");
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setLandscapes(data);
      }
    } catch {
      // Ignored
    }
  };

  const loadTrash = async () => {
    try {
      const res = await fetch("/api/sessions?view=trash");
      const data = await res.json();
      if (Array.isArray(data)) {
        setTrashSessions(data);
      }
    } catch {
      // Ignored
    }
  };

  // Smart reveal on scroll: show when scrolling up, hide when scrolling down
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const prevScrollY = lastScrollYRef.current;
      const diff = currentScrollY - prevScrollY;

      // Always show when near the very top of the page
      if (currentScrollY <= 20) {
        setIsHeaderVisible(true);
      } else if (diff < -8) {
        // Scrolling up significantly
        setIsHeaderVisible(true);
      } else if (diff > 8) {
        // Scrolling down significantly
        setIsHeaderVisible(false);
      }

      lastScrollYRef.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Handle Escape key: close modal first, then open panes, preventing de-fullscreen
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isSettingsOpen) {
          e.preventDefault();
          e.stopPropagation();
          setIsSettingsOpen(false);
        } else if (isHistoryOpen || isLandscapeOpen) {
          e.preventDefault();
          e.stopPropagation();
          if (isHistoryOpen) setIsHistoryOpen(false);
          if (isLandscapeOpen) setIsLandscapeOpen(false);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSettingsOpen, isHistoryOpen, isLandscapeOpen]);
  useEffect(() => {
    setIsClient(true);
    try {
      // Clear legacy localStorage cache so disk is the sole source of truth
      localStorage.removeItem("awake_sessions");

      // Load real sessions from disk via /api/sessions
      const savedSessionId = localStorage.getItem("awake_active_session_id");
      fetch("/api/sessions")
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) {
            setSessions(data);
            const targetSession =
              savedSessionId && data.find((s) => s.id === savedSessionId)
                ? data.find((s) => s.id === savedSessionId)!
                : data[0];

            setActiveSessionId(targetSession.id);
            localStorage.setItem("awake_active_session_id", targetSession.id);

            const loadedIds =
              Array.isArray(targetSession.landscapeIds) && targetSession.landscapeIds.length > 0
                ? targetSession.landscapeIds
                : targetSession.landscapeId
                ? [targetSession.landscapeId]
                : ["guillaume"];
            setActiveLandscapeIds(loadedIds);
            if (loadedIds[0]) {
              setEditingLandscapeId(loadedIds[0]);
            }
          } else {
            const initSession: Session = {
              id: "session-" + Date.now(),
              title: "Somatic Inquiry",
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              landscapeIds: ["guillaume"],
              landscapeId: "guillaume",
              messages: [],
            };
            setSessions([initSession]);
            setActiveSessionId(initSession.id);
            localStorage.setItem("awake_active_session_id", initSession.id);
            setActiveLandscapeIds(["guillaume"]);
            setEditingLandscapeId("guillaume");
            fetch("/api/sessions", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(initSession),
            }).catch(() => {});
          }
        })
        .catch(() => {});

      // Load trash sessions from disk
      loadTrash();

      // Load real .md files from disk via /api/landscapes
      loadLandscapes().catch(() => {
        const savedLandscapes = localStorage.getItem("awake_landscapes");
        if (savedLandscapes) {
          setLandscapes(JSON.parse(savedLandscapes));
        }
      });

      const savedSettings = localStorage.getItem("awake_settings");
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }

      const savedEditingLandscape = localStorage.getItem("awake_editing_landscape");
      if (savedEditingLandscape) {
        setEditingLandscapeId(savedEditingLandscape);
      }

      const savedTheme = localStorage.getItem("awake_theme") as "dark" | "light" | null;
      const initialTheme = savedTheme || "light";
      setTheme(initialTheme);
      if (initialTheme === "light") {
        document.documentElement.setAttribute("data-theme", "light");
      } else {
        document.documentElement.removeAttribute("data-theme");
      }
    } catch {
      // Fallback
    }
  }, []);

  // Listen for external landscape file changes via Server-Sent Events
  useEffect(() => {
    if (!isClient) return;

    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource("/api/landscapes/events");
      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "change") {
            loadLandscapes();
          }
        } catch {
          // Ignore parse errors
        }
      };
    } catch {
      // EventSource not supported or failed
    }

    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  }, [isClient]);

  // Sync landscapes to localStorage
  useEffect(() => {
    if (isClient) {
      localStorage.setItem("awake_landscapes", JSON.stringify(landscapes));
    }
  }, [landscapes, isClient]);

  // Sync settings to localStorage
  useEffect(() => {
    if (isClient) {
      localStorage.setItem("awake_settings", JSON.stringify(settings));
    }
  }, [settings, isClient]);

  // Sync active and editing landscapes to localStorage
  useEffect(() => {
    if (isClient) {
      localStorage.setItem("awake_active_landscapes", JSON.stringify(activeLandscapeIds));
    }
  }, [activeLandscapeIds, isClient]);

  useEffect(() => {
    if (isClient) {
      localStorage.setItem("awake_editing_landscape", editingLandscapeId);
    }
  }, [editingLandscapeId, isClient]);

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];

  const handleToggleLandscape = (id: string) => {
    setActiveLandscapeIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      // Update active session with the new landscape selection
      if (activeSession) {
        const updated = {
          ...activeSession,
          landscapeIds: next,
          landscapeId: next[0] || null,
        };
        setSessions((sessionsPrev) =>
          sessionsPrev.map((s) => (s.id === activeSession.id ? updated : s))
        );
        saveSessionToDisk(updated);
      }
      return next;
    });
  };

  const getActiveLandscapesSummary = () => {
    if (activeLandscapeIds.length === 0) return "No Landscape";
    const selected = landscapes.filter((l) => activeLandscapeIds.includes(l.id));
    if (selected.length === 0) return "Not Found";
    return selected.map((l) => l.name).join(", ");
  };

  const getCombinedLandscapeContent = () => {
    const selected = landscapes.filter((l) => activeLandscapeIds.includes(l.id));
    if (selected.length === 0) return null;
    return selected.map((l) => l.content).join("\n\n---\n\n");
  };

  const saveSessionToDisk = async (session: Session) => {
    try {
      await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(session),
      });
    } catch {
      // Fallback
    }
  };

  const handleCreateNewSession = () => {
    const now = new Date();
    const newSession: Session = {
      id: "session-" + Date.now(),
      title: "New Inquiry",
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      landscapeIds: [...activeLandscapeIds],
      landscapeId: activeLandscapeIds[0] || null,
      messages: [],
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    localStorage.setItem("awake_active_session_id", newSession.id);
    saveSessionToDisk(newSession);
  };

  const handleDeleteSession = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const targetSession = sessions.find((s) => s.id === id);
    if (targetSession) {
      setTrashSessions((prev) => [targetSession, ...prev.filter((s) => s.id !== id)]);
    }

    try {
      await fetch(`/api/sessions?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    } catch {
      // Fallback
    }
  };

  const handlePruneActiveSessions = (idsToRemove: string[]) => {
    if (idsToRemove.length === 0) return;
    const toRemoveSet = new Set(idsToRemove);
    const updated = sessions.filter((s) => !toRemoveSet.has(s.id));
    setSessions(updated);

    if (activeSessionId && toRemoveSet.has(activeSessionId)) {
      if (updated.length > 0) {
        selectActiveSession(updated[0].id);
      } else {
        handleCreateNewSession();
      }
    }
  };

  const handleRestoreSession = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const restored = trashSessions.find((s) => s.id === id) || sessions.find((s) => s.id === id);
    if (!restored) return;

    // Add to active sessions without duplicating and preserve chronological ordering (newest first)
    const updatedSessions = sessions.some((s) => s.id === id)
      ? sessions
      : sortSessionsNewestFirst([restored, ...sessions]);
    setSessions(updatedSessions);
    selectActiveSession(id, updatedSessions);

    try {
      await fetch("/api/sessions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "restore", id }),
      });
    } catch {
      // Ignored
    }
  };

  const handlePruneTrashSessions = (idsToRemove: string[]) => {
    if (idsToRemove.length === 0) return;
    const toRemoveSet = new Set(idsToRemove);
    setTrashSessions((prev) => prev.filter((s) => !toRemoveSet.has(s.id)));
  };

  const handlePurgeSession = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setTrashSessions((prev) => prev.filter((s) => s.id !== id));
    try {
      await fetch(`/api/sessions?id=${encodeURIComponent(id)}&purge=true`, {
        method: "DELETE",
      });
    } catch {
      // Ignored
    }
  };

  const handleEmptyTrash = async () => {
    setTrashSessions([]);
    try {
      await fetch("/api/sessions?purge=true", {
        method: "DELETE",
      });
    } catch {
      // Ignored
    }
  };

  const handleUpdateLandscape = async (id: string, content: string) => {
    setLandscapes((prev) =>
      prev.map((l) => (l.id === id ? { ...l, content } : l))
    );

    const target = landscapes.find((l) => l.id === id);
    if (target) {
      try {
        await fetch("/api/landscapes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filename: target.filename, content }),
        });
      } catch {
        // Fallback handled by local state
      }
    }
  };

  const handleToggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("awake_theme", next);
    if (next === "light") {
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  };

  const executeChatStream = async (sessionToRun: SanctuarySession, messagesPayload: Message[]) => {
    setIsStreaming(true);
    setStreamingContent("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: messagesPayload,
          landscape: getCombinedLandscapeContent(),
          apiKey: settings.apiKey,
          model: settings.model,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to reach Awake sanctuary engine");
      }

      if (!response.body) {
        throw new Error("No response body received from server");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        accumulated += chunk;
        setStreamingContent(accumulated);
      }

      const assistantMessage = {
        role: "assistant" as const,
        content: accumulated,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      const finalSession = {
        ...sessionToRun,
        messages: [...messagesPayload, assistantMessage],
      };

      setSessions((prev) =>
        prev.map((s) => (s.id === sessionToRun.id ? finalSession : s))
      );
      saveSessionToDisk(finalSession);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Error contacting engine";
      const errAssistantMessage = {
        role: "assistant" as const,
        content: `*A quiet pause in the sanctuary:* ${errMsg}\n\nPlease check your Gemini API key in Settings (the gear icon at the top right).`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionToRun.id
            ? { ...sessionToRun, messages: [...messagesPayload, errAssistantMessage] }
            : s
        )
      );
    } finally {
      setIsStreaming(false);
      setStreamingContent("");
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!activeSession) return;

    const userMessage = {
      role: "user" as const,
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const newMessages = [...activeSession.messages, userMessage];

    // Update session title on first message if needed: use the full initial inquiry
    let updatedTitle = activeSession.title;
    if (activeSession.messages.length === 0) {
      updatedTitle = text.trim();
    }

    const now = new Date();
    const updatedSession = {
      ...activeSession,
      title: updatedTitle,
      updatedAt: now.toISOString(),
      messages: newMessages,
    };

    setSessions((prev) =>
      prev.map((s) => (s.id === activeSession.id ? updatedSession : s))
    );
    saveSessionToDisk(updatedSession);

    await executeChatStream(updatedSession, newMessages);
  };

  const handleEditMessage = async (index: number, newText: string) => {
    if (!activeSession) return;

    const userMessage = {
      role: "user" as const,
      content: newText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    // Keep messages prior to this edited message, then append edited question
    const baseMessages = activeSession.messages.slice(0, index);
    const newMessages = [...baseMessages, userMessage];

    let updatedTitle = activeSession.title;
    if (index === 0) {
      updatedTitle = newText.trim();
    }

    const now = new Date();
    const updatedSession = {
      ...activeSession,
      title: updatedTitle,
      updatedAt: now.toISOString(),
      messages: newMessages,
    };

    setSessions((prev) =>
      prev.map((s) => (s.id === activeSession.id ? updatedSession : s))
    );
    saveSessionToDisk(updatedSession);

    await executeChatStream(updatedSession, newMessages);
  };

  const closePanes = () => {
    setIsHistoryOpen(false);
    setIsLandscapeOpen(false);
    setActiveSearchHighlight("");
  };

  if (!isClient) {
    return null; // Avoid hydration mismatch on initial mount
  }

  return (
    <main className="min-h-screen bg-[var(--bg-sanctuary)] text-[var(--text-main)] flex flex-col relative overflow-hidden">
      {/* Top Sanctuary Bar - Smart reveal on scroll */}
      <header
        onClick={(e) => {
          if (isHistoryOpen || isLandscapeOpen) {
            // If the user clicked directly on the header bar or non-interactive space, close open panes
            const target = e.target as HTMLElement;
            if (!target.closest("button") && !target.closest("input") && !target.closest("textarea")) {
              closePanes();
            }
          }
        }}
        className={`fixed top-0 inset-x-0 w-full px-6 py-4 border-b border-[var(--border-line)] flex items-center justify-between z-40 bg-[var(--bg-sanctuary)]/85 backdrop-blur-md transition-transform duration-300 ease-in-out ${
          isHeaderVisible ? "translate-y-0 shadow-sm" : "-translate-y-full"
        }`}
      >
        {/* Left: Sessions Drawer Toggle via Awake Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (!isHistoryOpen) {
                setIsLandscapeOpen(false);
              }
              setIsHistoryOpen(!isHistoryOpen);
            }}
            className="font-serif text-xl tracking-wide text-[var(--text-main)] hover:text-[var(--amber-soft)] transition-colors cursor-pointer text-left"
            title="Toggle Sessions Archive"
          >
            Awake
          </button>
        </div>

        {/* Right: Landscape & Settings Toggles */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (!isLandscapeOpen) {
                setIsHistoryOpen(false);
              }
              setIsLandscapeOpen(!isLandscapeOpen);
            }}
            className="px-3.5 py-2 rounded-xl bg-[var(--amber-glow)]/[0.07] border border-[var(--amber-glow)]/20 hover:bg-[var(--amber-glow)]/[0.12] hover:border-[var(--amber-glow)]/30 text-xs tracking-wider text-[var(--text-main)] transition-all cursor-pointer flex items-center gap-1.5"
            title="Toggle Personal Landscapes"
          >
            <span>{getActiveLandscapesSummary()}</span>
          </button>

          <button
            onClick={handleToggleTheme}
            className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-line)] hover:border-[var(--border-glow)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-all cursor-pointer"
            title={theme === "dark" ? "Switch to Light / Dawn Sanctuary" : "Switch to Dark / Twilight Sanctuary"}
          >
            {theme === "dark" ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>

          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-line)] hover:border-[var(--border-glow)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-all cursor-pointer"
            title="Sanctuary Engine Settings"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </header>

      {/* Main Sacred Chat Container */}
      <div className="flex-1 flex flex-col pt-16 relative">
        <SanctuaryChat
          sessionId={activeSessionId}
          messages={activeSession ? activeSession.messages : []}
          isStreaming={isStreaming}
          streamingContent={streamingContent}
          isPaneOpen={isHistoryOpen || isLandscapeOpen}
          searchHighlight={isHistoryOpen ? activeSearchHighlight : ""}
          onClosePanes={closePanes}
          onSendMessage={handleSendMessage}
          onEditMessage={handleEditMessage}
          onOpenLandscape={() => {
            setIsHistoryOpen(false);
            setIsLandscapeOpen(true);
          }}
          onScrollUp={() => setIsHeaderVisible(true)}
          onScrollDown={() => setIsHeaderVisible(false)}
        />
      </div>

      {/* Backdrop to auto-close drawers when clicking background or title bar */}
      {(isHistoryOpen || isLandscapeOpen) && (
        <div
          onClick={(e) => {
            closePanes();
            const textareaEl = document.querySelector("#sanctuary-chat-input") as HTMLTextAreaElement | null;
            if (textareaEl) {
              const rect = textareaEl.getBoundingClientRect();
              if (
                e.clientX >= rect.left &&
                e.clientX <= rect.right &&
                e.clientY >= rect.top &&
                e.clientY <= rect.bottom
              ) {
                textareaEl.focus();
              }
            }
          }}
          onWheel={(e) => {
            // Forward mouse wheel scrolling to the chat container while panes are open
            const chatEl = document.querySelector("#sanctuary-chat-stream");
            if (chatEl) {
              chatEl.scrollTop += e.deltaY;
            }
          }}
          className="fixed inset-0 z-[25] bg-transparent cursor-pointer"
        />
      )}

      {/* Collapsible Session History Drawer */}
      <SessionHistoryPane
        isOpen={isHistoryOpen}
        onToggle={() => {
          setIsHistoryOpen(false);
          setActiveSearchHighlight("");
        }}
        sessions={sessions}
        trashSessions={trashSessions}
        activeSessionId={activeSessionId}
        onSelectSession={(id) => {
          selectActiveSession(id);
          setActiveSearchHighlight("");
        }}
        onNewSession={handleCreateNewSession}
        onDeleteSession={handleDeleteSession}
        onRestoreSession={handleRestoreSession}
        onPurgeSession={handlePurgeSession}
        onEmptyTrash={handleEmptyTrash}
        onPruneActiveSessions={handlePruneActiveSessions}
        onPruneTrashSessions={handlePruneTrashSessions}
        searchQuery={sessionSearchQuery}
        activeSearchHighlight={activeSearchHighlight}
        onSearchQueryChange={(q) => {
          setSessionSearchQuery(q);
          // Typing clears the active highlight so main window doesn't flutter
          setActiveSearchHighlight("");
        }}
        onSelectSearchResult={(id, query) => {
          selectActiveSession(id);
          setActiveSearchHighlight(query);
        }}
      />

      {/* Collapsible Landscape Drawer */}
      <LandscapePane
        isOpen={isLandscapeOpen}
        onToggle={() => setIsLandscapeOpen(false)}
        landscapes={landscapes}
        activeLandscapeIds={activeLandscapeIds}
        editingLandscapeId={editingLandscapeId}
        onToggleLandscape={handleToggleLandscape}
        onSelectEditingLandscape={(id) => setEditingLandscapeId(id)}
        onUpdateLandscape={handleUpdateLandscape}
      />

      {/* Engine Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={(s) => setSettings(s)}
      />
    </main>
  );
}
