import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import os from "os";

const LANDSCAPES_DIR = path.join(os.homedir(), ".awake", "landscapes");

export async function GET() {
  try {
    await fs.mkdir(LANDSCAPES_DIR, { recursive: true });
    const files = await fs.readdir(LANDSCAPES_DIR);
    const mdFiles = files.filter((f) => f.endsWith(".md") && !f.startsWith("."));

    const landscapes = await Promise.all(
      mdFiles.map(async (filename) => {
        const filePath = path.join(LANDSCAPES_DIR, filename);
        const content = await fs.readFile(filePath, "utf-8");
        const name = filename.replace(/\.md$/, "");
        const id = name.toLowerCase();
        return {
          id,
          name,
          filename,
          content,
        };
      })
    );

    // Sort to have any Guillaume first, then any Barbara, then alphabetical
    const getRank = (id: string) => {
      if (id.startsWith("guillaume")) return 1;
      if (id.startsWith("barbara")) return 2;
      return 3;
    };

    landscapes.sort((a, b) => {
      const rankA = getRank(a.id);
      const rankB = getRank(b.id);
      if (rankA !== rankB) return rankA - rankB;
      return a.name.localeCompare(b.name);
    });

    return NextResponse.json(landscapes);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error reading landscapes";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { filename, content } = await req.json();

    if (!filename || typeof content !== "string") {
      return NextResponse.json(
        { error: "Filename and content are required" },
        { status: 400 }
      );
    }

    // Sanitize filename to prevent directory traversal
    const safeFilename = path.basename(filename);
    if (!safeFilename.endsWith(".md")) {
      return NextResponse.json(
        { error: "Only .md files are supported" },
        { status: 400 }
      );
    }

    await fs.mkdir(LANDSCAPES_DIR, { recursive: true });
    const filePath = path.join(LANDSCAPES_DIR, safeFilename);
    await fs.writeFile(filePath, content, "utf-8");

    return NextResponse.json({ success: true, filename: safeFilename });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error saving landscape";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
