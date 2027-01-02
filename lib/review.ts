export type ReviewAuthor = {
  id: string;
  full_name: string | null;
  username: string | null;
  email: string;
  avatar_key: string | null;
};

export type ReviewVersion = {
  id: string;
  version_number: number;
  playback_url: string;
  thumbnail_url: string;
  duration_sec: number | null;
  width: number | null;
  height: number | null;
  fps: number | null;
  format: string | null;
  created_at: string;
};

export type ReviewComment = {
  id: string;
  version_id: string;
  parent_id: string | null;
  author_user_id: string | null;
  guest_name: string | null;
  body: string;
  timestamp_ms: number | null;
  frame_number: number | null;
  is_resolved: boolean;
  created_at: string;
  author: ReviewAuthor | null;
};

export const DEFAULT_FPS = 30;

export function getEffectiveFps(fps: number | null): number {
  return fps && Number.isFinite(fps) && fps > 0 && fps <= 240
    ? fps
    : DEFAULT_FPS;
}

/** Converts seconds -> MM:SS:FF frame-accurate timecode */
export function formatTimecode(seconds: number, fps: number | null): string {
  const safeSec = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
  const effectiveFps = getEffectiveFps(fps);
  const totalFrames = Math.floor(safeSec * effectiveFps);
  const frames = totalFrames % Math.round(effectiveFps);
  const totalSeconds = Math.floor(safeSec);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;

  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}:${String(frames).padStart(2, "0")}`;
}

/** Converts timestamp_ms -> MM:SS pill label */
export function formatTimestampMs(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms) || ms < 0) return "--:--";
  const totalSeconds = Math.floor(ms / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function secondsToFrame(seconds: number, fps: number | null): number {
  const safeSec = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
  return Math.floor(safeSec * getEffectiveFps(fps));
}

export function getAuthorDisplayName(comment: ReviewComment): string {
  return (
    comment.author?.full_name ||
    comment.author?.username ||
    comment.guest_name ||
    comment.author?.email?.split("@")[0] ||
    "Reviewer"
  );
}
