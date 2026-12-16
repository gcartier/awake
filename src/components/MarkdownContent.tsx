"use client";

import React from "react";

interface MarkdownContentProps {
  content: string;
  searchHighlight?: string;
}

// Helper to highlight search query inside a plain string
function highlightText(text: string, query?: string): React.ReactNode {
  if (!query || !query.trim()) return text;
  const q = query.trim().toLowerCase();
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
}

// Parse inline formatting: **bold**, *italic*, `code`
function renderInline(text: string, searchHighlight?: string): React.ReactNode[] {
  // Regex to match bold, italic, code
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={i} className="font-semibold text-[var(--text-main)]">
          {highlightText(part.slice(2, -2), searchHighlight)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
      return (
        <em key={i} className="italic text-[var(--text-main)]">
          {highlightText(part.slice(1, -1), searchHighlight)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded bg-[var(--bg-input)] font-mono text-xs text-[var(--amber-soft)]"
        >
          {highlightText(part.slice(1, -1), searchHighlight)}
        </code>
      );
    }
    return <React.Fragment key={i}>{highlightText(part, searchHighlight)}</React.Fragment>;
  });
}

export function MarkdownContent({ content, searchHighlight }: MarkdownContentProps) {
  if (!content) return null;

  // Split into paragraphs / blocks by double newlines
  const rawBlocks = content.split(/\n\n+/);

  return (
    <div className="space-y-4">
      {rawBlocks.map((block, blockIdx) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        // Headings: ###, ##, #
        if (trimmed.startsWith("### ")) {
          return (
            <h3
              key={blockIdx}
              className="font-serif text-lg font-medium text-[var(--text-main)] pt-2"
            >
              {renderInline(trimmed.slice(4), searchHighlight)}
            </h3>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h2
              key={blockIdx}
              className="font-serif text-xl font-medium text-[var(--text-main)] pt-3"
            >
              {renderInline(trimmed.slice(3), searchHighlight)}
            </h2>
          );
        }

        // Blockquotes
        if (trimmed.startsWith("> ")) {
          const quoteLines = trimmed
            .split("\n")
            .map((l) => (l.startsWith("> ") ? l.slice(2) : l))
            .join(" ");
          return (
            <blockquote
              key={blockIdx}
              className="pl-4 border-l-2 border-[var(--amber-glow)] italic font-serif text-[var(--text-muted)] my-3"
            >
              {renderInline(quoteLines, searchHighlight)}
            </blockquote>
          );
        }

        // Bullet lists: if any lines start with "* " or "- "
        const lines = trimmed.split("\n");
        const isBulletList = lines.every(
          (l) => l.trim().startsWith("* ") || l.trim().startsWith("- ")
        );

        if (isBulletList) {
          return (
            <ul key={blockIdx} className="space-y-2 pl-5 list-disc marker:text-[var(--amber-soft)]">
              {lines.map((line, lineIdx) => {
                const itemText = line.trim().replace(/^[\*\-]\s+/, "");
                return (
                  <li key={lineIdx} className="leading-relaxed">
                    {renderInline(itemText, searchHighlight)}
                  </li>
                );
              })}
            </ul>
          );
        }

        // Numbered lists: if lines start with "1. ", "2. ", etc.
        const isNumberedList = lines.every((l) => /^\d+\.\s+/.test(l.trim()));
        if (isNumberedList) {
          return (
            <ol key={blockIdx} className="space-y-2 pl-5 list-decimal marker:text-[var(--amber-soft)]">
              {lines.map((line, lineIdx) => {
                const itemText = line.trim().replace(/^\d+\.\s+/, "");
                return (
                  <li key={lineIdx} className="leading-relaxed">
                    {renderInline(itemText, searchHighlight)}
                  </li>
                );
              })}
            </ol>
          );
        }

        // Regular paragraph with single newline preservation
        return (
          <p key={blockIdx} className="leading-relaxed">
            {lines.map((line, lineIdx) => (
              <React.Fragment key={lineIdx}>
                {lineIdx > 0 && <br />}
                {renderInline(line, searchHighlight)}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
