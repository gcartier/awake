"use client";

import React, { useState, useRef, useEffect } from "react";
import { Message } from "@/lib/sanctuary-storage";
import { MarkdownContent } from "./MarkdownContent";

interface SanctuaryChatProps {
  sessionId?: string;
  messages: Message[];
  isStreaming: boolean;
  streamingContent: string;
  onSendMessage: (text: string) => void;
  onOpenLandscape?: () => void;
  onScrollUp?: () => void;
  onScrollDown?: () => void;
}

export function SanctuaryChat({
  sessionId,
  messages,
  isStreaming,
  streamingContent,
  onSendMessage,
  onScrollUp,
  onScrollDown,
}: SanctuaryChatProps) {
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const streamContainerRef = useRef<HTMLDivElement>(null);
  const lastScrollTopRef = useRef<number>(0);
  const prevSessionIdRef = useRef<string | undefined>(sessionId);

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
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToTop = () => {
    if (streamContainerRef.current) {
      streamContainerRef.current.scrollTop = 0;
    }
  };

  // When switching sessions, immediately scroll to the top
  useEffect(() => {
    if (prevSessionIdRef.current !== sessionId) {
      prevSessionIdRef.current = sessionId;
      scrollToTop();
    }
  }, [sessionId]);

  // When streaming or new message arrives in current session, scroll to bottom
  useEffect(() => {
    if (isStreaming || streamingContent) {
      scrollToBottom();
    }
  }, [messages, streamingContent, isStreaming]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isStreaming) return;
    onSendMessage(inputText.trim());
    setInputText("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
  };

  return (
    <div className="flex-1 w-full flex flex-col justify-between h-[calc(100vh-64px)] overflow-hidden">
      {/* Messages Stream */}
      <div
        id="sanctuary-chat-stream"
        ref={streamContainerRef}
        onScroll={handleContainerScroll}
        className="flex-1 w-full overflow-y-auto overscroll-contain"
      >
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
              key={index}
              className={`flex flex-col ${
                msg.role === "user" ? "items-end" : "items-start"
              } animate-fade-in`}
            >
              {msg.role === "user" ? (
                <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl px-5 py-3.5 bg-[var(--bg-bubble)] border border-[var(--border-line)] text-[17px] text-[var(--text-main)] leading-relaxed shadow-sm">
                  {msg.content}
                </div>
              ) : (
                <div className="max-w-[95%] sm:max-w-[90%] space-y-3">
                  <div className="text-xs tracking-widest uppercase text-[var(--amber-soft)] font-semibold">
                    AWAKE
                  </div>
                  <div className="font-serif text-base sm:text-lg text-[var(--text-main)] leading-relaxed selection:bg-[var(--amber-glow)]/25">
                    <MarkdownContent content={msg.content} />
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
      <div className="w-full border-t border-[var(--border-line)] bg-[var(--bg-sanctuary)]/90 backdrop-blur-md">
        <div className="w-full max-w-3xl mx-auto p-4">
        <form onSubmit={handleSubmit} className="relative flex items-end gap-3">
          <textarea
            ref={textareaRef}
            value={inputText}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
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
