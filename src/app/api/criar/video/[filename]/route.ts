import { NextResponse } from "next/server";
import { mkdir, stat, open, writeFile } from "fs/promises";
import path from "path";
import prisma from "@/lib/prisma";

export async function GET(
  req: Request,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await context.params;
    const safeName = path.basename(filename);
    const filePath = path.join(process.cwd(), "public", "uploads", safeName);
    let fileStat;
    try {
      fileStat = await stat(filePath);
    } catch {
      const backup = await prisma.globalSetting.findUnique({
        where: { key: `criar_video_file:${safeName}` },
      });
      if (!backup?.value) {
        return NextResponse.json({ error: "Vídeo não encontrado" }, { status: 404 });
      }
      const restored = Buffer.from(backup.value, "base64");
      await mkdir(path.dirname(filePath), { recursive: true });
      await writeFile(filePath, restored);
      fileStat = await stat(filePath);
    }
    const fileSize = fileStat.size;

    const ext = path.extname(safeName).toLowerCase();
    const contentType =
      ext === ".webm"
        ? "video/webm"
        : ext === ".mov"
        ? "video/quicktime"
        : "video/mp4";

    const range = req.headers.get("range");
    if (range) {
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : Math.min(start + 1024 * 1024 - 1, fileSize - 1);
      const chunkSize = end - start + 1;

      const fh = await open(filePath, "r");
      const buffer = Buffer.alloc(chunkSize);
      await fh.read(buffer, 0, chunkSize, start);
      await fh.close();

      return new NextResponse(buffer, {
        status: 206,
        headers: {
          "Content-Range": `bytes ${start}-${end}/${fileSize}`,
          "Accept-Ranges": "bytes",
          "Content-Length": String(chunkSize),
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=31536000",
        },
      });
    }

    const fh = await open(filePath, "r");
    const buffer = Buffer.alloc(fileSize);
    await fh.read(buffer, 0, fileSize, 0);
    await fh.close();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Length": String(fileSize),
        "Accept-Ranges": "bytes",
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000",
      },
    });
  } catch {
    return NextResponse.json({ error: "Vídeo não encontrado" }, { status: 404 });
  }
}
