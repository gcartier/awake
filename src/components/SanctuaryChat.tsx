"use client";

import React, { useState, useRef, useEffect } from "react";
import { Message } from "@/lib/sanctuary-storage";
import { MarkdownContent } from "./MarkdownContent";

interface SanctuaryChatProps {
  sessionId?: string;
  messages: Message[];
  isStreaming: boolean;
  streamingContent: string;
  isPaneOpen?: boolean;
  searchHighlight?: string;
  onClosePanes?: () => void;
  onSendMessage: (text: string) => void;
  onEditMessage?: (index: number, newText: string) => void;
  onOpenLandscape?: () => void;
  onScrollUp?: () => void;
  onScrollDown?: () => void;
}

export function SanctuaryChat({
  sessionId,
  messages,
  isStreaming,
  streamingContent,
  isPaneOpen = false,
  searchHighlight,
  onClosePanes,
  onSendMessage,
  onEditMessage,
  onScrollUp,
  onScrollDown,
}: SanctuaryChatProps) {
  const [inputText, setInputText] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");
  const [hoveredMessageIndex, setHoveredMessageIndex] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [showScrollBottomPill, setShowScrollBottomPill] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const editTextareaRef = useRef<HTMLTextAreaElement>(null);
  const streamContainerRef = useRef<HTMLDivElement>(null);
  const lastScrollTopRef = useRef<number>(0);
  const prevSessionIdRef = useRef<string | undefined>(sessionId);
  const prevIsPaneOpenRef = useRef<boolean>(isPaneOpen);
  const isAtBottomRef = useRef<boolean>(true);

  const [activeHitIndex, setActiveHitIndex] = useState<number>(0);
  const [totalHits, setTotalHits] = useState<number>(0);

  // Helper to highlight search query inside a plain string for user bubbles
  const renderUserTextWithHighlight = (text: string) => {
    if (!searchHighlight || !searchHighlight.trim()) return text;
    const q = searchHighlight.trim().toLowerCase();
    const lower = text.toLowerCase();
    const idx = lower.indexOf(q);
    if (idx === -1) return text;

    const nodes: React.ReactNode[] = [];
    let remaining = text;
    let remainingLower = lower;

    while (true) {
      const matchIndex = remainingLower.indexOf(q);
      if (matchIndex === -1) {
        nodes.push(remaining);
        break;
      }
      if (matchIndex > 0) {
        nodes.push(remaining.slice(0, matchIndex));
      }
      const matchWord = remaining.slice(matchIndex, matchIndex + q.length);
      nodes.push(
        <mark
          key={`match-${nodes.length}`}
          className="sanctuary-search-hit bg-[var(--amber-soft)]/35 text-[var(--text-main)] rounded px-1 py-0.5 font-medium transition-colors"
        >
          {matchWord}
        </mark>
      );
      remaining = remaining.slice(matchIndex + q.length);
      remainingLower = remainingLower.slice(matchIndex + q.length);
    }

    return <>{nodes}</>;
  };

  // Find all search hit elements in the DOM and synchronize active highlight
  useEffect(() => {
    if (!searchHighlight || !searchHighlight.trim()) {
      setTotalHits(0);
      setActiveHitIndex(0);
      return;
    }

    // Allow DOM to render highlights
    const timer = setTimeout(() => {
      if (!streamContainerRef.current) return;
      const hits = streamContainerRef.current.querySelectorAll<HTMLElement>("mark.sanctuary-search-hit");
      setTotalHits(hits.length);
      if (hits.length > 0) {
        // Reset or clamp index
        setActiveHitIndex((prev) => {
          const validIndex = prev >= 0 && prev < hits.length ? prev : 0;
          hits.forEach((el, idx) => {
            if (idx === validIndex) {
              el.classList.add("active-hit");
              el.scrollIntoView({ behavior: "smooth", block: "center" });
            } else {
              el.classList.remove("active-hit");
            }
          });
          return validIndex;
        });
      }
    }, 60);

    return () => clearTimeout(timer);
  }, [searchHighlight, sessionId, messages]);

  const handlePrevHit = () => {
    if (totalHits === 0 || !streamContainerRef.current) return;
    const hits = streamContainerRef.current.querySelectorAll<HTMLElement>("mark.sanctuary-search-hit");
    if (hits.length === 0) return;

    setActiveHitIndex((prev) => {
      const nextIndex = (prev - 1 + hits.length) % hits.length;
      hits.forEach((el, idx) => {
        if (idx === nextIndex) {
          el.classList.add("active-hit");
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        } else {
          el.classList.remove("active-hit");
        }
      });
      return nextIndex;
    });
  };

  const handleNextHit = () => {
    if (totalHits === 0 || !streamContainerRef.current) return;
    const hits = streamContainerRef.current.querySelectorAll<HTMLElement>("mark.sanctuary-search-hit");
    if (hits.length === 0) return;

    setActiveHitIndex((prev) => {
      const nextIndex = (prev + 1) % hits.length;
      hits.forEach((el, idx) => {
        if (idx === nextIndex) {
          el.classList.add("active-hit");
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        } else {
          el.classList.remove("active-hit");
        }
      });
      return nextIndex;
    });
  };

  // Enable Enter / Shift+Enter to cycle search hits when search is active
  useEffect(() => {
    if (!searchHighlight || !searchHighlight.trim() || totalHits === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept when user is typing in chat textarea or edit mode
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === "TEXTAREA" ||
          (activeEl.tagName === "INPUT" &&
            (activeEl as HTMLInputElement).type !== "button" &&
            !(activeEl as HTMLInputElement).classList.contains("sanctuary-search-input")))
      ) {
        return;
      }

      if (e.key === "Enter") {
        e.preventDefault();
        if (e.shiftKey) {
          handlePrevHit();
        } else {
          handleNextHit();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [searchHighlight, totalHits, activeHitIndex]);

  const checkIfAtBottom = () => {
    if (!streamContainerRef.current) return true;
    const { scrollTop, scrollHeight, clientHeight } = streamContainerRef.current;
    // Consider at bottom if within 80px
    return scrollHeight - scrollTop - clientHeight < 80;
  };

  const handleContainerScroll = () => {
    if (!streamContainerRef.current) return;
    const currentScrollTop = streamContainerRef.current.scrollTop;
    const prevScrollTop = lastScrollTopRef.current;
    const diff = currentScrollTop - prevScrollTop;

    if (currentScrollTop <= 15) {
      onScrollUp?.();
    } else if (diff < -8) {
      onScrollUp?.();
    } else if (diff > 8) {
      onScrollDown?.();
    }

    lastScrollTopRef.current = currentScrollTop;

    const atBottom = checkIfAtBottom();
    isAtBottomRef.current = atBottom;
    setIsAtBottom(atBottom);

    if (atBottom) {
      setShowScrollBottomPill(false);
    } else if (diff < -4) {
      // User scrolled up away from bottom -> show the pill
      setShowScrollBottomPill(true);
    } else if (diff > 4) {
      // User is scrolling down -> hide the pill so it doesn't obstruct reading
      setShowScrollBottomPill(false);
    }
  };

  const cancelEdit = () => {
    setEditingIndex(null);
    setHoveredMessageIndex(null);
  };

  const scrollToBottom = (smooth = true) => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
      isAtBottomRef.current = true;
      setIsAtBottom(true);
      setShowScrollBottomPill(false);
    }
  };

  const scrollToTop = () => {
    if (streamContainerRef.current) {
      streamContainerRef.current.scrollTop = 0;
    }
  };

  // When switching sessions or messages update, re-check if content overflows and user is not at bottom
  useEffect(() => {
    const checkOverflow = () => {
      if (streamContainerRef.current) {
        const { scrollHeight, clientHeight } = streamContainerRef.current;
        const atBottom = checkIfAtBottom();
        setShowScrollBottomPill(!atBottom && scrollHeight > clientHeight);
      }
    };

    // Check across multiple animation frames to ensure React and layout paint have finished
    const timer1 = setTimeout(checkOverflow, 40);
    const timer2 = setTimeout(checkOverflow, 120);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [sessionId, messages]);

  // When switching sessions, immediately scroll to the top and reset edit/hover state (unless there is an active search highlight)
  useEffect(() => {
    if (prevSessionIdRef.current !== sessionId) {
      prevSessionIdRef.current = sessionId;
      setEditingIndex(null);
      setEditingText("");
      setHoveredMessageIndex(null);
      isAtBottomRef.current = false;
      setIsAtBottom(false);
      if (!searchHighlight || !searchHighlight.trim()) {
        scrollToTop();
      }
    }
  }, [sessionId, searchHighlight]);

  // When a side pane closes or opens, re-evaluate scroll pill visibility
  useEffect(() => {
    if (prevIsPaneOpenRef.current && !isPaneOpen) {
      // Pane just closed
      if (streamContainerRef.current) {
        const { scrollHeight, clientHeight } = streamContainerRef.current;
        const atBottom = checkIfAtBottom();
        isAtBottomRef.current = atBottom;
        setIsAtBottom(atBottom);
        // Show pill if content extends beyond visible area and we're not already at the bottom
        setShowScrollBottomPill(!atBottom && scrollHeight > clientHeight);
      }
    }
    prevIsPaneOpenRef.current = isPaneOpen;
  }, [isPaneOpen]);

  // When streaming or new message arrives in current session, scroll to bottom only if user hasn't scrolled up
  useEffect(() => {
    if (isStreaming || streamingContent) {
      if (isAtBottomRef.current) {
        scrollToBottom();
      }
    }
  }, [messages, streamingContent, isStreaming]);

  // Auto-focus and adjust height when entering edit mode
  useEffect(() => {
    if (editingIndex !== null && editTextareaRef.current) {
      editTextareaRef.current.focus();
      editTextareaRef.current.style.height = "auto";
      editTextareaRef.current.style.height = `${editTextareaRef.current.scrollHeight}px`;
    }
  }, [editingIndex]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isStreaming) return;
    onSendMessage(inputText.trim());
    setInputText("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    // Re-engage autoscroll when user sends a message
    isAtBottomRef.current = true;
    setIsAtBottom(true);
    scrollToBottom();
  };

  const handleEditSubmit = (index: number) => {
    if (!editingText.trim() || isStreaming) return;
    onEditMessage?.(index, editingText.trim());
    setEditingIndex(null);
    setEditingText("");
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === "ArrowUp" && !inputText && !isStreaming) {
      // Find the last user message and load it into edit mode or input
      for (let i = messages.length - 1; i >= 0; i--) {
        if (messages[i].role === "user") {
          e.preventDefault();
          setEditingIndex(i);
          setEditingText(messages[i].content);
          break;
        }
      }
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
  };

  const shouldShowPill =
    showScrollBottomPill &&
    messages.length > 0;

  return (
    <div
      className="flex-1 w-full flex flex-col justify-between h-[calc(100vh-64px)] overflow-hidden"
    >
      {/* Messages Stream */}
      <div
        id="sanctuary-chat-stream"
        ref={streamContainerRef}
        onScroll={handleContainerScroll}
        className="flex-1 w-full overflow-y-auto overscroll-contain relative"
      >
        {/* Floating Search Hit Navigator */}
        {Boolean(searchHighlight && searchHighlight.trim() && totalHits > 0) && (
          <div className="sticky top-4 z-40 float-right mr-4 sm:mr-8 flex items-center gap-2 bg-[var(--bg-card)]/95 backdrop-blur-md border border-[var(--border-line)] shadow-lg rounded-full px-3 py-1.5 text-xs text-[var(--text-main)] animate-fade-in">
            <span className="font-mono text-[11px] text-[var(--amber-soft)] font-medium">
              {activeHitIndex + 1} of {totalHits}
            </span>
          </div>
        )}

        <div className="w-full max-w-3xl mx-auto px-4 py-8 space-y-8">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-6 animate-fade-in my-auto">
            <div className="w-12 h-12 rounded-full bg-[var(--amber-glow)]/10 border border-[var(--border-glow)] flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-[var(--amber-glow)] animate-pulse" />
            </div>

            <div className="space-y-2 max-w-md">
              <h1 className="font-serif text-2xl text-[var(--text-main)] font-normal tracking-wide">
                Sanctuary of Inquiry
              </h1>
              <p className="font-serif italic text-sm text-[var(--text-muted)] leading-relaxed">
                Take a gentle breath. Feel the contact with the ground beneath you. When a contraction, emotion, or knot arises in the body, speak freely from that felt sense.
              </p>
            </div>

            {/* Starter Somatic Inquiries */}
            <div className="flex flex-wrap items-center justify-center gap-2 max-w-lg pt-4">
              {[
                "Something in my chest is feeling tight and anxious.",
                "Notice the manager part trying to control this moment.",
                "What is here right now before the next thought?",
              ].map((starter, i) => (
                <button
                  key={i}
                  onClick={() => onSendMessage(starter)}
                  className="px-3 py-1.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-line)] hover:border-[var(--border-glow)] text-xs text-[var(--text-muted)] hover:text-[var(--text-main)] transition-all cursor-pointer"
                >
                  &ldquo;{starter}&rdquo;
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div
              key={`${sessionId || "session"}-${index}`}
              className={`group relative flex flex-col ${
                msg.role === "user" ? "items-end" : "items-start"
              } animate-fade-in`}
            >
              {msg.role === "user" ? (
                editingIndex === index ? (
                  <div className="relative w-full max-w-[85%] sm:max-w-[75%]">
                    <div className="rounded-2xl px-5 py-3.5 bg-[var(--bg-bubble)] border border-[var(--border-line)] shadow-sm focus-within:border-[var(--amber-soft)]/50 transition-colors">
                      <textarea
                        ref={editTextareaRef}
                        value={editingText}
                        onChange={(e) => {
                          setEditingText(e.target.value);
                          e.target.style.height = "auto";
                          e.target.style.height = `${e.target.scrollHeight}px`;
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleEditSubmit(index);
                          } else if (e.key === "Escape") {
                            e.preventDefault();
                            cancelEdit();
                          }
                        }}
                        className="w-full bg-transparent border-0 p-0 m-0 outline-none text-[17px] text-[var(--text-main)] leading-relaxed resize-none block"
                        rows={1}
                      />
                    </div>
                    <div className="flex items-center justify-end gap-3 mt-1.5 px-2 text-[12px] text-neutral-400">
                      <span>
                        esc to <button onClick={cancelEdit} className="text-white hover:text-[var(--amber-soft)] transition-colors cursor-pointer">Cancel</button>
                      </span>
                      <span>•</span>
                      <span>
                        enter to <button onClick={() => handleEditSubmit(index)} disabled={!editingText.trim() || isStreaming} className="text-white hover:text-[var(--amber-soft)] transition-colors cursor-pointer disabled:opacity-40">Save</button>
                      </span>
                    </div>
                  </div>
                ) : (
                  <div
                    onMouseEnter={() => setHoveredMessageIndex(index)}
                    onMouseLeave={() => setHoveredMessageIndex((current) => (current === index ? null : current))}
                    className="relative max-w-[85%] sm:max-w-[75%]"
                  >
                    <div className="rounded-2xl px-5 py-3.5 bg-[var(--bg-bubble)] border border-[var(--border-line)] text-[17px] text-[var(--text-main)] leading-relaxed shadow-sm">
                      {renderUserTextWithHighlight(msg.content)}
                    </div>

                    {/* Action buttons on hover */}
                    {hoveredMessageIndex === index && (
                      <div className="absolute -bottom-3 right-3 flex items-center gap-1 bg-[var(--bg-card)]/90 backdrop-blur-sm border border-[var(--border-line)] rounded-lg px-1.5 py-0.5 shadow-sm">
                        <button
                          onClick={() => {
                            setHoveredMessageIndex(null);
                            setEditingIndex(index);
                            setEditingText(msg.content);
                          }}
                          disabled={isStreaming}
                          title="Edit question"
                          className="p-1 text-[var(--text-muted)] hover:text-[var(--amber-soft)] disabled:opacity-30 cursor-pointer transition-colors"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                            />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleCopy(msg.content, `user-${index}`)}
                          title={copiedId === `user-${index}` ? "Copied!" : "Copy question"}
                          className="p-1 text-[var(--text-muted)] hover:text-[var(--amber-soft)] cursor-pointer transition-colors"
                        >
                          {copiedId === `user-${index}` ? (
                            <svg className="w-3.5 h-3.5 text-[var(--amber-soft)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                          ) : (
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                              />
                            </svg>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                )
              ) : (
                <div className="max-w-[95%] sm:max-w-[90%] space-y-3">
                  <div className="text-xs tracking-widest uppercase text-[var(--amber-soft)] font-semibold">
                    AWAKE
                  </div>
                  <div className="font-serif text-base sm:text-lg text-[var(--text-main)] leading-relaxed selection:bg-[var(--amber-glow)]/25">
                    <MarkdownContent content={msg.content} searchHighlight={searchHighlight} />
                  </div>
                </div>
              )}
            </div>
          ))
        )}

        {/* Live Streaming Response */}
        {isStreaming && (
          <div className="flex flex-col items-start animate-fade-in max-w-[95%] sm:max-w-[90%] space-y-3">
            <div className="text-xs tracking-widest uppercase text-[var(--amber-soft)] font-semibold">
              AWAKE &bull; RESONATING
            </div>
            <div className="font-serif text-base sm:text-lg text-[var(--text-main)] leading-relaxed flex items-baseline gap-1">
              <MarkdownContent content={streamingContent} />
              <span className="inline-block w-1.5 h-4 bg-[var(--amber-glow)] animate-pulse shrink-0 self-end mb-1" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div
        onClick={() => {
          if (isPaneOpen) onClosePanes?.();
        }}
        className="relative z-30 w-full border-t border-[var(--border-line)] bg-[var(--bg-sanctuary)]/90 backdrop-blur-md"
      >
        {/* Scroll to bottom button: shown only when scrolled up, hides when scrolling down */}
        {shouldShowPill && (
          <button
            id="sanctuary-scroll-bottom-pill"
            onClick={(e) => {
              e.stopPropagation();
              if (onClosePanes) onClosePanes();
              scrollToBottom(true);
            }}
            aria-label="Scroll to bottom"
            className="absolute -top-11 left-1/2 -translate-x-1/2 z-40 p-2 rounded-full bg-[var(--bg-card)]/90 hover:bg-[var(--bg-card)] border border-[var(--border-line)] hover:border-[var(--border-glow)] shadow-md backdrop-blur text-[var(--text-muted)] hover:text-[var(--text-main)] transition-all animate-fade-in group cursor-pointer"
          >
            <svg
              className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--amber-soft)] group-hover:translate-y-0.5 transition-all"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </button>
        )}

        <div className="w-full max-w-3xl mx-auto p-4">
        <form onSubmit={handleSubmit} className="relative flex items-end gap-3">
          <textarea
            id="sanctuary-chat-input"
            ref={textareaRef}
            value={inputText}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (isPaneOpen) onClosePanes?.();
            }}
            onClick={() => {
              if (isPaneOpen) onClosePanes?.();
            }}
            placeholder="Speak from the body... what sensation is present? (Shift+Enter for newline)"
            rows={1}
            disabled={isStreaming}
            className="flex-1 max-h-48 p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-line)] focus:border-[var(--amber-glow)] outline-none text-[17px] text-[var(--text-main)] placeholder-[var(--text-faint)] leading-relaxed resize-none transition-colors shadow-inner"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isStreaming}
            className="p-4 rounded-2xl bg-[var(--amber-glow)] hover:bg-[var(--amber-soft)] text-[#161412] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-md shrink-0"
            title="Send (Enter)"
          >
            <svg className="w-4 h-4 transform rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </form>
        </div>
      </div>
    </div>
  );
}
