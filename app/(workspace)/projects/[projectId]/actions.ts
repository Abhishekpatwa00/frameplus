"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  deleteVideoAsset,
  getVideoThumbnailUrl,
} from "@/lib/media/cloudinary";

export type CreateVideoInput = {
  projectId: string;
  title: string;
  publicId: string;
  playbackUrl: string;
  durationSec: number | null;
  width: number | null;
  height: number | null;
  fps: number | null;
  fileSizeBytes: number | null;
  format: string | null;
};

export async function createVideoRecord(input: CreateVideoInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to upload videos." };
  }

  const trimmedTitle = input.title.trim();
  if (!trimmedTitle) {
    return { error: "Please enter a title for this cut." };
  }

  // Ensure the Cloudinary asset actually belongs to this project folder
  const expectedPrefix = `frameplus/projects/${input.projectId}/`;
  if (!input.publicId.startsWith(expectedPrefix)) {
    return { error: "Invalid media asset reference." };
  }

  const { data: video, error: videoError } = await supabase
    .from("videos")
    .insert({
      project_id: input.projectId,
      title: trimmedTitle,
      status: "in_progress",
      created_by: user.id,
    })
    .select("id")
    .single();

  if (videoError || !video) {
    return { error: videoError?.message ?? "Could not save video record." };
  }

  const thumbnailUrl = getVideoThumbnailUrl(input.publicId);

  const safeFps =
    input.fps !== null &&
    Number.isFinite(input.fps) &&
    input.fps > 0 &&
    input.fps <= 240
      ? Number(input.fps.toFixed(2))
      : null;

  const { error: versionError } = await supabase.from("video_versions").insert({
    video_id: video.id,
    version_number: 1,
    public_id: input.publicId,
    playback_url: input.playbackUrl,
    thumbnail_url: thumbnailUrl,
    duration_sec: input.durationSec,
    width: input.width,
    height: input.height,
    fps: safeFps,
    file_size_bytes: input.fileSizeBytes,
    format: input.format,
    uploaded_by: user.id,
  });

  if (versionError) {
    // Roll back the parent row if v1 fails to insert
    await supabase.from("videos").delete().eq("id", video.id);
    return { error: versionError.message };
  }

  revalidatePath(`/projects/${input.projectId}`);
  return { videoId: video.id };
}

export async function deleteVideo(projectId: string, videoId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized." };
  }

  const { data: versions, error: fetchError } = await supabase
    .from("video_versions")
    .select("public_id")
    .eq("video_id", videoId);

  if (fetchError) {
    return { error: fetchError.message };
  }

  // Delete database record first so RLS confirms the user is allowed to delete
  const { error: deleteError } = await supabase
    .from("videos")
    .delete()
    .eq("id", videoId)
    .eq("project_id", projectId);

  if (deleteError) {
    return { error: deleteError.message };
  }

  // Clean up Cloudinary assets in parallel after authorized DB delete
  if (versions && versions.length > 0) {
    await Promise.allSettled(
      versions.map((v) => deleteVideoAsset(v.public_id))
    );
  }

  revalidatePath(`/projects/${projectId}`);
  return { success: true };
}
