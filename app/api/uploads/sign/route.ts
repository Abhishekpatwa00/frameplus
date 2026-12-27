import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { signVideoUpload } from "@/lib/media/cloudinary";

const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024; // 100 MB (Cloudinary free tier cap)
const ALLOWED_MIME_TYPES = new Set([
  "video/mp4",
  "video/quicktime",
  "video/webm",
]);

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { projectId, fileSize, mimeType } = body as {
      projectId?: string;
      fileSize?: number;
      mimeType?: string;
    };

    if (!projectId) {
      return NextResponse.json(
        { error: "Missing projectId" },
        { status: 400 }
      );
    }

    if (typeof fileSize !== "number" || fileSize <= 0) {
      return NextResponse.json(
        { error: "Invalid file size" },
        { status: 400 }
      );
    }

    if (fileSize > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Video exceeds the 100 MB upload limit." },
        { status: 400 }
      );
    }

    if (!mimeType || !ALLOWED_MIME_TYPES.has(mimeType)) {
      return NextResponse.json(
        { error: "Unsupported format. Upload MP4, MOV, or WebM." },
        { status: 400 }
      );
    }

    // Confirm the project exists and is accessible under RLS
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .maybeSingle();

    if (projectError || !project) {
      return NextResponse.json(
        { error: "Project not found or access denied." },
        { status: 403 }
      );
    }

    const signed = signVideoUpload(project.id);
    return NextResponse.json(signed);
  } catch (err) {
    console.error("Failed to sign Cloudinary upload:", err);
    return NextResponse.json(
      { error: "Could not initialize upload." },
      { status: 500 }
    );
  }
}
