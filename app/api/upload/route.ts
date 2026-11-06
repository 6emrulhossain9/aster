import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getSessionUser } from "@/lib/session";

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

const VIDEO_TYPES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

const MAX_IMAGE = 8 * 1024 * 1024;
const MAX_VIDEO = 50 * 1024 * 1024;

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to upload media." }, { status: 401 });
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose a file to upload." }, { status: 400 });
  }

  const extension = IMAGE_TYPES[file.type] ?? VIDEO_TYPES[file.type];
  if (!extension) {
    return NextResponse.json(
      { error: "Use a JPG, PNG, WebP, AVIF, GIF, MP4, WebM, or MOV file." },
      { status: 415 },
    );
  }

  const isVideo = file.type in VIDEO_TYPES;
  const limit = isVideo ? MAX_VIDEO : MAX_IMAGE;
  if (file.size > limit) {
    return NextResponse.json(
      {
        error: isVideo
          ? "That video is over 50 MB. Try a shorter clip."
          : "That image is over 8 MB. Try a smaller one.",
      },
      { status: 413 },
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const folder = path.join(process.cwd(), "public", "uploads", user.id);
  const fileName = `${randomUUID()}.${extension}`;

  try {
    await fs.mkdir(folder, { recursive: true });
    await fs.writeFile(path.join(folder, fileName), bytes);
  } catch {
    return NextResponse.json(
      {
        error:
          "Uploads are unavailable in this environment. The local preview stores media on disk.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({
    url: `/uploads/${user.id}/${fileName}`,
    type: isVideo ? "video" : "image",
    size: file.size,
    alt: "",
  });
}
