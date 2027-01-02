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

  const [scrollTrigger, setScrollTrigger] = useState(0);



  const pauseVideo = useCallback(() => {
    const el = videoRef.current;
    if (el && !el.paused) {
      el.pause();
    }
  }, []);


  const [activeCommentIds, setActiveCommentIds] = useState<string[]>([]);


  const seekTo = useCallback((seconds: number, commentIds?: string[]) => {
    const el = videoRef.current;
    if (!el) return;

    el.pause();
    const maxTime = Number.isFinite(el.duration) ? el.duration : seconds;
    const clamped = Math.min(maxTime, Math.max(0, seconds));

    el.currentTime = clamped;
    setCurrentTime(clamped);

    if (commentIds && commentIds.length > 0) {
      setActiveCommentIds(commentIds);
      setScrollTrigger((n) => n + 1);
    }
  }, []);

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <VideoPlayer
        videoRef={videoRef}
        version={activeVersion}
        comments={initialComments}
        currentTime={currentTime}
        activeCommentIds={activeCommentIds}
        onTimeChange={setCurrentTime}
        onSelectComments={seekTo}
      />

      <CommentPanel
        projectId={projectId}
        videoId={videoId}
        versionId={activeVersion.id}
        fps={activeVersion.fps}
        currentTime={currentTime}
        comments={initialComments}
        activeCommentIds={activeCommentIds}
        scrollTrigger={scrollTrigger}
        onSeek={seekTo}
        onPauseVideo={pauseVideo}
      />
    </div>
  );
}
