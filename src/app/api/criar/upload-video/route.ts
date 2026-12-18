import { NextResponse } from "next/server";
import { mkdir, readdir, stat, unlink, writeFile } from "fs/promises";
import path from "path";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "Nenhum arquivo enviado" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = path.extname(file.name) || ".mp4";
    const filename = `video-${Date.now()}${ext}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads");

    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), buffer);

    // Backup persistente no PostgreSQL para nunca perder em redeploys
    try {
      await prisma.globalSetting.upsert({
        where: { key: `criar_video_file:${filename}` },
        update: { value: buffer.toString("base64") },
        create: { key: `criar_video_file:${filename}`, value: buffer.toString("base64") },
      });
    } catch (dbErr) {
      console.error("Aviso ao salvar backup do vídeo no banco:", dbErr);
    }

    return NextResponse.json({ url: `/api/criar/video/${filename}` });
  } catch (err) {
    console.error("Erro no upload-video:", err);
    return NextResponse.json({ error: "Erro ao salvar vídeo" }, { status: 500 });
  }
}

const VIDEO_EXTS = new Set([".mp4", ".webm", ".mov", ".m4v"]);

export async function GET() {
  try {
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    const files = await readdir(uploadDir);
    const diskVideos = await Promise.all(
      files
        .filter((f) => VIDEO_EXTS.has(path.extname(f).toLowerCase()))
        .map(async (filename) => {
          const info = await stat(path.join(uploadDir, filename));
          return {
            filename,
            url: `/api/criar/video/${filename}`,
            size: info.size,
            createdAt: info.mtimeMs,
          };
        })
    );

    const map = new Map<string, { filename: string; url: string; size: number; createdAt: number }>();
    for (const v of diskVideos) map.set(v.filename, v);

    try {
      const dbRecords = await prisma.globalSetting.findMany({
        where: { key: { startsWith: "criar_video_file:" } },
        select: { key: true, updatedAt: true },
      });
      for (const rec of dbRecords) {
        const filename = rec.key.replace("criar_video_file:", "");
        if (!map.has(filename)) {
          map.set(filename, {
            filename,
            url: `/api/criar/video/${filename}`,
            size: 0,
            createdAt: rec.updatedAt.getTime(),
          });
        }
      }
    } catch {}

    const videos = Array.from(map.values()).sort((a, b) => b.createdAt - a.createdAt);
    return NextResponse.json({ videos });
  } catch (err) {
    console.error("Erro ao listar vídeos:", err);
    return NextResponse.json({ videos: [] }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const raw = searchParams.get("filename");
    if (!raw) {
      return NextResponse.json({ error: "filename obrigatório" }, { status: 400 });
    }
    const filename = path.basename(raw);
    const filePath = path.join(process.cwd(), "public", "uploads", filename);
    await unlink(filePath).catch(() => {});
    await prisma.globalSetting.deleteMany({ where: { key: `criar_video_file:${filename}` } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Erro ao excluir vídeo:", err);
    return NextResponse.json({ error: "Erro ao excluir vídeo" }, { status: 500 });
  }
}
