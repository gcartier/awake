import { NextRequest } from "next/server";
import fs from "fs";
import path from "path";
import os from "os";

const LANDSCAPES_DIR = path.join(os.homedir(), ".awake", "landscapes");

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  // Ensure the directory exists before watching
  if (!fs.existsSync(LANDSCAPES_DIR)) {
    fs.mkdirSync(LANDSCAPES_DIR, { recursive: true });
  }

  let watcher: fs.FSWatcher | null = null;
  let debounceTimer: NodeJS.Timeout | null = null;

  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();

      const send = (data: object) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
        } catch {
          // Stream closed
        }
      };

      // Initial ping to confirm connection
      send({ type: "connected" });

      try {
        watcher = fs.watch(LANDSCAPES_DIR, (eventType, filename) => {
          if (!filename || filename.endsWith(".md")) {
            if (debounceTimer) clearTimeout(debounceTimer);
            // Debounce slightly to avoid duplicate events fired by editors writing atomically
            debounceTimer = setTimeout(() => {
              send({ type: "change", filename });
            }, 100);
          }
        });
      } catch (err) {
        console.error("Landscape watcher error:", err);
      }

      req.signal.addEventListener("abort", () => {
        if (debounceTimer) clearTimeout(debounceTimer);
        if (watcher) {
          watcher.close();
          watcher = null;
        }
        try {
          controller.close();
        } catch {}
      });
    },
    cancel() {
      if (debounceTimer) clearTimeout(debounceTimer);
      if (watcher) {
        watcher.close();
        watcher = null;
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
