import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import os from "os";

const SESSIONS_DIR = path.join(os.homedir(), ".awake", "sessions");

export async function GET() {
  try {
    await fs.mkdir(SESSIONS_DIR, { recursive: true });
    const files = await fs.readdir(SESSIONS_DIR);
    const jsonFiles = files.filter((f) => f.endsWith(".json"));

    const sessions = await Promise.all(
      jsonFiles.map(async (filename) => {
        try {
          const filePath = path.join(SESSIONS_DIR, filename);
          const raw = await fs.readFile(filePath, "utf-8");
          return JSON.parse(raw);
        } catch {
          return null;
        }
      })
    );

    const validSessions = sessions.filter(Boolean);

    // Sort newest first
    validSessions.sort((a, b) => {
      const timeA = new Date(a.createdAt || 0).getTime() || 0;
      const timeB = new Date(b.createdAt || 0).getTime() || 0;
      return timeB - timeA;
    });

    return NextResponse.json(validSessions);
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

    if (!id) {
      return NextResponse.json({ error: "Session ID is required" }, { status: 400 });
    }

    const safeId = path.basename(id).replace(/[^a-zA-Z0-9_-]/g, "");
    const filename = `${safeId}.json`;
    const filePath = path.join(SESSIONS_DIR, filename);

    try {
      await fs.unlink(filePath);
    } catch {
      // File may already not exist
    }

    return NextResponse.json({ success: true, deleted: id });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error deleting session";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
