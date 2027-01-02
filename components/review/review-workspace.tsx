"use client";

import { useCallback, useRef, useState } from "react";
import {
  formatTimecode,
  type ReviewComment,
  type ReviewVersion,
} from "@/lib/review";

type ReviewWorkspaceProps = {
  projectId: string;
  videoId: string;
  videoTitle: string;
  activeVersion: ReviewVersion;
  initialComments: ReviewComment[];
  currentUserId: string | null;
};

export function ReviewWorkspace({
  activeVersion,
  initialComments,
}: ReviewWorkspaceProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentTime, setCurrentTime] = useState(0);

  const seekTo = useCallback((seconds: number) => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = Math.max(0, seconds);
    setCurrentTime(el.currentTime);
  }, []);

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      {/* Left: Video Stage (we'll replace the native controls with VideoPlayer next) */}
      <section className="flex min-h-0 flex-1 flex-col bg-stage">
        <div className="relative flex min-h-0 flex-1 items-center justify-center p-4">
          <video
            ref={videoRef}
            src={activeVersion.playback_url}
            poster={activeVersion.thumbnail_url}
            controls
            playsInline
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            className="max-h-full max-w-full rounded-xl bg-black shadow-lg"
          />
        </div>
        <div className="flex items-center justify-between border-t border-white/10 px-4 py-2 font-mono text-xs tabular-nums text-white/70">
          <span>{formatTimecode(currentTime, activeVersion.fps)}</span>
          <span>
            {activeVersion.width && activeVersion.height
              ? `${activeVersion.width}×${activeVersion.height}`
              : "Video ready"}
          </span>
        </div>
      </section>

      {/* Right: Comment Sidebar Shell */}
      <aside className="flex h-80 w-full shrink-0 flex-col border-t border-border/60 bg-background lg:h-auto lg:w-96 lg:border-l lg:border-t-0">
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
          <h2 className="text-sm font-semibold text-foreground">Comments</h2>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            {initialComments.length}
          </span>
        </div>
        <div className="flex flex-1 items-center justify-center p-6 text-center text-xs text-muted-foreground">
          {initialComments.length === 0
            ? "No review notes yet. Comment composer coming next."
            : `${initialComments.length} comment(s) loaded.`}
        </div>
      </aside>
    </div>
  );
}
