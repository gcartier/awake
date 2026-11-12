import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import os from "os";

function decodeQuotedPrintable(str: string): string {
  const clean = str.replace(/=\r?\n/g, "");
  const buf: number[] = [];
  for (let i = 0; i < clean.length; i++) {
    if (clean[i] === "=" && i + 2 < clean.length && /[0-9A-Fa-f]{2}/.test(clean.slice(i + 1, i + 3))) {
      buf.push(parseInt(clean.slice(i + 1, i + 3), 16));
      i += 2;
    } else {
      buf.push(clean.charCodeAt(i));
    }
  }
  return Buffer.from(buf).toString("utf-8");
}

function htmlToMarkdown(html: string): string {
  return html
    .replace(/<br\s*[\/]?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<p[^>]*>/gi, "")
    .replace(/<\/li>/gi, "\n")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<\/ul>/gi, "\n\n")
    .replace(/<\/ol>/gi, "\n\n")
    .replace(/<strong[^>]*>(.*?)<\/strong>/gi, "**$1**")
    .replace(/<b[^>]*>(.*?)<\/b>/gi, "**$1**")
    .replace(/<em[^>]*>(.*?)<\/em>/gi, "*$1*")
    .replace(/<i[^>]*>(.*?)<\/i>/gi, "*$1*")
    .replace(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/gi, "\n\n### $1\n\n")
    .replace(/<blockquote[^>]*>(.*?)<\/blockquote>/gis, "\n\n> $1\n\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s+\n/g, "\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function GET() {
  try {
    const mhtmlPath = path.join(process.cwd(), "old", "AI.mhtml");
    const exists = await fs.access(mhtmlPath).then(() => true).catch(() => false);
    if (!exists) {
      return NextResponse.json({ message: "No old/AI.mhtml file found" });
    }

    const raw = await fs.readFile(mhtmlPath, "utf-8");

    const boundaryMatch = raw.match(/boundary="([^"]+)"/);
    if (!boundaryMatch) {
      return NextResponse.json({ error: "No MIME boundary" }, { status: 400 });
    }

    const boundary = boundaryMatch[1];
    const parts = raw.split(`--${boundary}`);
    const htmlPart = parts.find((p) => p.includes("Content-Type: text/html"));

    if (!htmlPart) {
      return NextResponse.json({ error: "No HTML part found" }, { status: 400 });
    }

    const bodyStart = htmlPart.indexOf("\r\n\r\n") !== -1 ? htmlPart.indexOf("\r\n\r\n") + 4 : htmlPart.indexOf("\n\n") + 2;
    const htmlEncoded = htmlPart.slice(bodyStart);
    const decoded = decodeQuotedPrintable(htmlEncoded);

    // Strip out <style> and <script> and SVG elements
    const stripped = decoded
      .replace(/<style[^>]*>.*?<\/style>/gis, "")
      .replace(/<script[^>]*>.*?<\/script>/gis, "")
      .replace(/<svg[^>]*>.*?<\/svg>/gis, "");

    // Extract title
    const titleMatch = decoded.match(/<title>([^<]+)<\/title>/i);
    let title = "The Finger Experiment & Releasing Control";
    if (titleMatch) {
      const rawTitle = titleMatch[1].replace(/ - Google Search$/i, "").trim();
      if (rawTitle.length > 40) {
        title = "The Finger Experiment & Control";
      } else {
        title = rawTitle;
      }
    }

    // Look for the initial query
    const initialQuery = "yesterday we explored experientially how action would still happen if all control was released. you made me do the finger experiment";

    // In Google AI mode, the AI response container typically contains paragraphs and lists
    // Let's find sections where substantive text exists
    // We search for paragraphs or content containers
    const paragraphs: string[] = [];
    const pMatches = stripped.matchAll(/<(?:p|div|li)[^>]*>(.*?)<\/(?:p|div|li)>/gi);
    for (const match of pMatches) {
      const text = htmlToMarkdown(match[1]);
      // Keep substantive text that is not navigation or UI noise
      if (
        text.length > 25 &&
        !text.includes("Google apps") &&
        !text.includes("Sign in") &&
        !text.includes("Terms of Service") &&
        !text.includes("Privacy Policy") &&
        !text.includes("Search settings") &&
        !text.includes("Feedback") &&
        !paragraphs.includes(text)
      ) {
        paragraphs.push(text);
      }
    }

    // Combine into an AI response
    // Filter out duplicate or subset paragraphs
    const filteredParagraphs = paragraphs.filter((p, i) => {
      // Remove if it's a subset of another paragraph
      return !paragraphs.some((other, j) => j !== i && other.includes(p) && other.length > p.length + 10);
    });

    const aiContent = filteredParagraphs.join("\n\n");

    const session = {
      id: "session-imported-finger-experiment",
      title,
      createdAt: "Sep 25, 2026",
      updatedAt: "17:07",
      landscapeId: "guillaume",
      messages: [
        {
          role: "user",
          content: initialQuery,
          timestamp: "17:05",
        },
        {
          role: "assistant",
          content: aiContent || "Response extracted from session archive.",
          timestamp: "17:07",
        },
      ],
    };

    // Save session to disk
    const sessionsDir = path.join(os.homedir(), ".awake", "sessions");
    await fs.mkdir(sessionsDir, { recursive: true });
    const sessionPath = path.join(sessionsDir, "session-imported-finger-experiment.json");
    await fs.writeFile(sessionPath, JSON.stringify(session, null, 2), "utf-8");

    return NextResponse.json({ success: true, session });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error importing";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
