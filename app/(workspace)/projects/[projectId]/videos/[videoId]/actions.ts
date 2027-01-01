"use server"

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
const MAX_COMMENT_LENGTH = 2000;

export type CreateCommentInput = {
  projectId: string;
  videoId: string;
  versionId: string;
  body: string;
  timestampMs: number | null;
  frameNumber: number | null;
  parentId?: string | null;
};

export type CommentActionResult = {
  id?: string;
  error?: string;
};
export async function createComment(input: CreateCommentInput): Promise<CommentActionResult> {

  const supabase = await createClient();
  if (!input.projectId || !input.videoId || !input.versionId) {
      return { error: "Missing project, video, or version reference." };
    }

  const body = input.body.trim();
  if (body.length === 0) {
      return { error: "Comment cannot be empty." };
    }

    if (body.length > MAX_COMMENT_LENGTH) {
      return {
        error: `Comment must be ${MAX_COMMENT_LENGTH} characters or fewer.`,
      };
    }

    // 3. Validate & normalize optional timestamp (integer ms for Postgres)
      let timestampMs: number | null = null;
      if (input.timestampMs !== null) {
        if (!Number.isFinite(input.timestampMs) || input.timestampMs < 0) {
          return { error: "Invalid video timestamp." };
        }
        timestampMs = Math.round(input.timestampMs);
      }

      // 4. Validate & normalize optional frame number
      let frameNumber: number | null = null;
      if (input.frameNumber !== null) {
        if (!Number.isFinite(input.frameNumber) || input.frameNumber < 0) {
          return { error: "Invalid frame number." };
        }
        frameNumber = Math.round(input.frameNumber);
      }

      // 5. Normalize optional reply parentId
      const parentId = input.parentId?.trim() || null;

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return {error:"Unauthorized"}
  }

  const { data, error } = await supabase.from("comments").insert({
    version_id: input.versionId,
    parent_id: parentId,
    author_user_id: user.id,
    body,
    timestamp_ms: timestampMs,
    frame_number: frameNumber,
    is_internal: false,
    is_resolved: false,
  }).select("id")
  .single();

  if (error) return { error: error.message }

  revalidatePath(`/projects/${input.projectId}/videos/${input.videoId}`)
  return { id: data.id };
}
