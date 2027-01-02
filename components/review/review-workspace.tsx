"use client";

import { useCallback, useRef, useState } from "react";
import { CommentPanel } from "@/components/review/comment-panel";
import { VideoPlayer } from "@/components/review/video-player";
import type { ReviewComment, ReviewVersion } from "@/lib/review";

type ReviewWorkspaceProps = {
  projectId: string;
  videoId: string;
  videoTitle: string;
  activeVersion: ReviewVersion;
  initialComments: ReviewComment[];
  currentUserId: string | null;
};

export function ReviewWorkspace({
  projectId,
  videoId,
  activeVersion,
  initialComments,
}: ReviewWorkspaceProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null);

  const pauseVideo = useCallback(() => {
    const el = videoRef.current;
    if (el && !el.paused) {
      el.pause();
    }
  }, []);

  const seekTo = useCallback((seconds: number, commentId?: string) => {
    const el = videoRef.current;
    if (!el) return;

    el.pause();
    const maxTime = Number.isFinite(el.duration) ? el.duration : seconds;
    const clamped = Math.min(maxTime, Math.max(0, seconds));

    el.currentTime = clamped;
    setCurrentTime(clamped);

    if (commentId) {
      setActiveCommentId(commentId);
    }
  }, []);

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <VideoPlayer
        videoRef={videoRef}
        version={activeVersion}
        comments={initialComments}
        currentTime={currentTime}
        activeCommentId={activeCommentId}
        onTimeChange={setCurrentTime}
        onSelectComment={seekTo}
      />

      <CommentPanel
        projectId={projectId}
        videoId={videoId}
        versionId={activeVersion.id}
        fps={activeVersion.fps}
        currentTime={currentTime}
        comments={initialComments}
        activeCommentId={activeCommentId}
        onSeek={seekTo}
        onPauseVideo={pauseVideo}
      />
    </div>
  );
}
