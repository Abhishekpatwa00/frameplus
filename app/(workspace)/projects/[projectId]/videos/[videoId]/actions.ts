"use server"
import { STATUS_CONFIG, type VideoStatus } from "@/lib/videos";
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

export type ToggleResolveCommentInput = {
  projectId: string;
  videoId: string;
  commentId: string;
  nextResolved: boolean;
};



export async function toggleResolveComment(
  input: ToggleResolveCommentInput
): Promise<CommentActionResult> {
  if (!input.projectId || !input.videoId || !input.commentId) {
    return { error: "Missing project, video, or comment reference." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const now = new Date().toISOString();
  const { error } = await supabase
    .from("comments")
    .update({
      is_resolved: input.nextResolved,
      resolved_by: input.nextResolved ? user.id : null,
      resolved_at: input.nextResolved ? now : null,
      updated_at: now,
    })
    .eq("id", input.commentId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/projects/${input.projectId}/videos/${input.videoId}`);
  return {};
}

export type DeleteCommentInput = {
  projectId: string;
  videoId: string;
  commentId: string;
};

export async function deleteComment(
  input: DeleteCommentInput
): Promise<CommentActionResult> {
  if (!input.projectId || !input.videoId || !input.commentId) {
    return { error: "Missing project, video, or comment reference." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { error } = await supabase
    .from("comments")
    .delete()
    .eq("id", input.commentId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/projects/${input.projectId}/videos/${input.videoId}`);
  return {};
}

export type UpdateVideoStatusInput = {
  projectId: string;
  videoId: string;
  status: VideoStatus;
};

export async function updateVideoStatus(
  input: UpdateVideoStatusInput
): Promise<CommentActionResult> {
  if (!input.projectId || !input.videoId) {
    return { error: "Missing project or video reference." };
  }

  if (!(input.status in STATUS_CONFIG)) {
    return { error: "Invalid video status." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { error } = await supabase
    .from("videos")
    .update({ status: input.status })
    .eq("id", input.videoId)
    .eq("project_id", input.projectId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/projects/${input.projectId}/videos/${input.videoId}`);
  revalidatePath(`/projects/${input.projectId}`);
  return {};
}
