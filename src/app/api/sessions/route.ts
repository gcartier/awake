import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import os from "os";
import { sortSessionsNewestFirst } from "@/lib/sanctuary-storage";

const SESSIONS_DIR = path.join(os.homedir(), ".awake", "sessions");
const TRASH_DIR = path.join(os.homedir(), ".awake", "trash");

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const view = searchParams.get("view"); // "trash" or undefined/active

    const targetDir = view === "trash" ? TRASH_DIR : SESSIONS_DIR;
    await fs.mkdir(targetDir, { recursive: true });
    const files = await fs.readdir(targetDir);
    const jsonFiles = files.filter((f) => f.endsWith(".json"));

    const sessions = await Promise.all(
      jsonFiles.map(async (filename) => {
        try {
          const filePath = path.join(targetDir, filename);
          const raw = await fs.readFile(filePath, "utf-8");
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") {
            // Ensure landscapeIds is present; default to guillaume if missing
            if (!Array.isArray(parsed.landscapeIds)) {
              if (parsed.landscapeId) {
                parsed.landscapeIds = [parsed.landscapeId];
              } else {
                parsed.landscapeIds = ["guillaume"];
              }
            }
          }
          return parsed;
        } catch {
          return null;
        }
      })
    );

    const validSessions = sessions.filter(Boolean);

    // Sort newest first
    const sortedSessions = sortSessionsNewestFirst(validSessions);

    return NextResponse.json(sortedSessions);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error reading sessions";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await req.json();

    if (!session || !session.id) {
      return NextResponse.json({ error: "Session with id is required" }, { status: 400 });
    }

    const safeId = path.basename(session.id).replace(/[^a-zA-Z0-9_-]/g, "");
    const filename = `${safeId}.json`;

    await fs.mkdir(SESSIONS_DIR, { recursive: true });
    const filePath = path.join(SESSIONS_DIR, filename);
    await fs.writeFile(filePath, JSON.stringify(session, null, 2), "utf-8");

    return NextResponse.json({ success: true, id: session.id });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error saving session";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const purge = searchParams.get("purge") === "true"; // true if permanent purge

    if (!id && !purge) {
      return NextResponse.json({ error: "Session ID or purge is required" }, { status: 400 });
    }

    await fs.mkdir(SESSIONS_DIR, { recursive: true });
    await fs.mkdir(TRASH_DIR, { recursive: true });

    if (purge && !id) {
      // Empty entire trash
      const files = await fs.readdir(TRASH_DIR);
      await Promise.all(
        files.map((file) => fs.unlink(path.join(TRASH_DIR, file)).catch(() => {}))
      );
      return NextResponse.json({ success: true, emptied: true });
    }

    const safeId = path.basename(id || "").replace(/[^a-zA-Z0-9_-]/g, "");
    const filename = `${safeId}.json`;
    const sessionFilePath = path.join(SESSIONS_DIR, filename);
    const trashFilePath = path.join(TRASH_DIR, filename);

    if (purge) {
      // Permanently remove from trash
      try {
        await fs.unlink(trashFilePath);
      } catch {
        // Ignored if already gone
      }
      return NextResponse.json({ success: true, purged: id });
    }

    // Soft delete: move to ~/.awake/trash/
    try {
      await fs.rename(sessionFilePath, trashFilePath);
    } catch {
      // If rename fails (e.g. cross-partition or missing file), try read/write/unlink
      try {
        const content = await fs.readFile(sessionFilePath, "utf-8");
        await fs.writeFile(trashFilePath, content, "utf-8");
        await fs.unlink(sessionFilePath);
      } catch {
        // File may already not exist
      }
    }

    return NextResponse.json({ success: true, trashed: id });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error moving session to trash";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST can also restore: { action: "restore", id: "..." }
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, action } = body;

    if (!id || action !== "restore") {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const safeId = path.basename(id).replace(/[^a-zA-Z0-9_-]/g, "");
    const filename = `${safeId}.json`;
    const trashFilePath = path.join(TRASH_DIR, filename);
    const sessionFilePath = path.join(SESSIONS_DIR, filename);

    await fs.mkdir(SESSIONS_DIR, { recursive: true });
    await fs.rename(trashFilePath, sessionFilePath);

    return NextResponse.json({ success: true, restored: id });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error restoring session";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
