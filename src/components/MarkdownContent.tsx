"use client";

import React from "react";

interface MarkdownContentProps {
  content: string;
}

// Parse inline formatting: **bold**, *italic*, `code`
function renderInline(text: string): React.ReactNode[] {
  // Regex to match bold, italic, code
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={i} className="font-semibold text-[var(--text-main)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
      return (
        <em key={i} className="italic text-[var(--text-main)]">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded bg-[var(--bg-input)] font-mono text-xs text-[var(--amber-soft)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

export function MarkdownContent({ content }: MarkdownContentProps) {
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
              {renderInline(trimmed.slice(4))}
            </h3>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h2
              key={blockIdx}
              className="font-serif text-xl font-medium text-[var(--text-main)] pt-3"
            >
              {renderInline(trimmed.slice(3))}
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
              {renderInline(quoteLines)}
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
                    {renderInline(itemText)}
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
                    {renderInline(itemText)}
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
                {renderInline(line)}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
