import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getSessionUser } from "@/lib/session";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";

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
  const fileName = `${user.id}/${randomUUID()}.${extension}`;

  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminSupabase();
      const upload = await supabase.storage.from("media").upload(fileName, bytes, {
        contentType: file.type,
        cacheControl: "31536000",
        upsert: false,
      });
      if (upload.error) {
        return NextResponse.json(
          { error: "That upload did not go through. Try a smaller file." },
          { status: 502 },
        );
      }
      const { data } = supabase.storage.from("media").getPublicUrl(fileName);
      return NextResponse.json({
        url: data.publicUrl,
        type: isVideo ? "video" : "image",
        size: file.size,
        alt: "",
      });
    } catch {
      return NextResponse.json(
        { error: "The media service is unavailable. Try again shortly." },
        { status: 503 },
      );
    }
  }

  const { promises: fs } = await import("node:fs");
  const path = await import("node:path");
  const folder = path.join(process.cwd(), "public", "uploads", user.id);
  const localName = `${randomUUID()}.${extension}`;

  try {
    await fs.mkdir(folder, { recursive: true });
    await fs.writeFile(path.join(folder, localName), bytes);
  } catch {
    return NextResponse.json(
      {
        error:
          "Uploads are unavailable right now. Try again later.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({
    url: `/uploads/${user.id}/${localName}`,
    type: isVideo ? "video" : "image",
    size: file.size,
    alt: "",
  });
}
