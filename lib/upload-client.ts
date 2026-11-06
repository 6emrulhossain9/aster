export type UploadResult =
  | { ok: true; url: string; type: "image" | "video" }
  | { ok: false; error: string };

export async function uploadFile(file: File): Promise<UploadResult> {
  const formData = new FormData();
  formData.append("file", file);
  try {
    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
    const payload = (await response.json()) as {
      url?: string;
      type?: "image" | "video";
      error?: string;
    };
    if (!response.ok || !payload.url || !payload.type) {
      return {
        ok: false,
        error: payload.error ?? "That upload did not go through. Try again.",
      };
    }
    return { ok: true, url: payload.url, type: payload.type };
  } catch {
    return {
      ok: false,
      error: "We could not reach the upload service. Check your connection.",
    };
  }
}
