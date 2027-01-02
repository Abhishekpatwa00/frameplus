"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type RefObject,
} from "react";
import {
  Maximize,
  Minimize,
  Pause,
  Play,
  StepBack,
  StepForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  formatTimecode,
  formatTimestampMs,
  getEffectiveFps,
  type ReviewComment,
  type ReviewVersion,
} from "@/lib/review";

const PLAYBACK_RATES = [0.5, 1, 1.5, 2] as const;
type PlaybackRate = (typeof PLAYBACK_RATES)[number];

type VideoPlayerProps = {
  videoRef: RefObject<HTMLVideoElement | null>;
  version: ReviewVersion;
  comments: ReviewComment[];
  currentTime: number;
  activeCommentId: string | null;
  onTimeChange: (seconds: number) => void;
  onSelectComment: (seconds: number, commentId: string) => void;
};

export function VideoPlayer({
  videoRef,
  version,
  comments,
  currentTime,
  activeCommentId,
  onTimeChange,
  onSelectComment,
}: VideoPlayerProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(version.duration_sec ?? 0);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<PlaybackRate>(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isScrubbing, setIsScrubbing] = useState(false);

  const effectiveFps = getEffectiveFps(version.fps);

  const togglePlay = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;

    if (el.paused) {
      void el.play();
    } else {
      el.pause();
    }
  }, [videoRef]);

  const stepFrame = useCallback(
    (direction: -1 | 1) => {
      const el = videoRef.current;
      if (!el) return;

      el.pause();
      const maxTime = Number.isFinite(el.duration) ? el.duration : duration;
      const frameStep = 1 / effectiveFps;
      const nextTime = Math.min(
        maxTime,
        Math.max(0, el.currentTime + direction * frameStep)
      );

      el.currentTime = nextTime;
      onTimeChange(nextTime);
    },
    [videoRef, duration, effectiveFps, onTimeChange]
  );

  const toggleMute = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;

    const nextMuted = !el.muted;
    el.muted = nextMuted;
    setIsMuted(nextMuted);
  }, [videoRef]);

  const cyclePlaybackRate = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;

    const currentIndex = PLAYBACK_RATES.indexOf(playbackRate);
    const nextRate = PLAYBACK_RATES[(currentIndex + 1) % PLAYBACK_RATES.length];
    el.playbackRate = nextRate;
    setPlaybackRate(nextRate);
  }, [videoRef, playbackRate]);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    } else {
      void stageRef.current?.requestFullscreen().catch(() => {});
    }
  }, []);

  // Keep fullscreen icon synced if user exits via Esc
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  // Keyboard shortcuts (ignored while typing in comment box or inputs)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      switch (e.key) {
        case " ":
        case "k":
        case "K":
          e.preventDefault();
          togglePlay();
          break;
        case "ArrowLeft":
          e.preventDefault();
          stepFrame(-1);
          break;
        case "ArrowRight":
          e.preventDefault();
          stepFrame(1);
          break;
        case "m":
        case "M":
          e.preventDefault();
          toggleMute();
          break;
        case "f":
        case "F":
          e.preventDefault();
          toggleFullscreen();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [togglePlay, stepFrame, toggleMute, toggleFullscreen]);

  // Convert horizontal pointer position on the scrub bar into seconds
  const seekFromClientX = useCallback(
    (clientX: number) => {
      const track = progressRef.current;
      const el = videoRef.current;
      if (!track || !el || duration <= 0) return;

      const rect = track.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      const nextTime = ratio * duration;

      el.currentTime = nextTime;
      onTimeChange(nextTime);
    },
    [videoRef, duration, onTimeChange]
  );

  const handleTrackPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsScrubbing(true);
    seekFromClientX(e.clientX);
  };

  const handleTrackPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isScrubbing) return;
    seekFromClientX(e.clientX);
  };

  const handleTrackPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!isScrubbing) return;
    setIsScrubbing(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const progressPercent =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const pinnedComments =
    duration > 0
      ? comments.filter(
          (c): c is ReviewComment & { timestamp_ms: number } =>
            c.timestamp_ms !== null
        )
      : [];

  return (
    <section
      ref={stageRef}
      onContextMenu={(e) => e.preventDefault()}
      className="flex min-h-0 flex-1 flex-col bg-stage select-none"
    >
      {/* Video Stage + Download-Protected Click-to-Play Overlay */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center p-4">
        <video
          ref={videoRef}
          src={version.playback_url}
          poster={version.thumbnail_url}
          playsInline
          controlsList="nodownload"
          disablePictureInPicture
          disableRemotePlayback
          draggable={false}
          onContextMenu={(e) => e.preventDefault()}
          onLoadedMetadata={(e) => {
            const mediaDuration = e.currentTarget.duration;
            if (Number.isFinite(mediaDuration) && mediaDuration > 0) {
              setDuration(mediaDuration);
            }
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          onTimeUpdate={(e) => onTimeChange(e.currentTarget.currentTime)}
          onSeeked={(e) => onTimeChange(e.currentTarget.currentTime)}
          className="max-h-full max-w-full rounded-xl bg-black shadow-lg"
        />

        <button
          type="button"
          aria-label={isPlaying ? "Pause video" : "Play video"}
          onClick={togglePlay}
          onContextMenu={(e) => e.preventDefault()}
          className="absolute inset-0 flex cursor-pointer items-center justify-center bg-transparent focus-visible:outline-none"
        >
          {!isPlaying && (
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/95 text-primary-foreground shadow-lg transition-transform hover:scale-105">
              <Play className="ml-0.5 h-6 w-6 fill-current" />
            </span>
          )}
        </button>
      </div>

      {/* Bottom Controls + Scrub Bar */}
      <div className="flex flex-col gap-2.5 border-t border-white/10 bg-black/45 px-4 py-3 text-white backdrop-blur-sm">
        {/* Scrub Track + Timeline Comment Pins */}
        <div
          ref={progressRef}
          role="slider"
          aria-label="Seek video timeline"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          onPointerDown={handleTrackPointerDown}
          onPointerMove={handleTrackPointerMove}
          onPointerUp={handleTrackPointerUp}
          onPointerCancel={handleTrackPointerUp}
          className="group relative flex h-5 cursor-pointer touch-none items-center"
        >
          {/* Background Rail */}
          <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/20 transition-all group-hover:h-2">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Playhead Thumb */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-black bg-primary shadow"
            style={{ left: `${progressPercent}%` }}
          />

          {/* Comment Pins */}
          {pinnedComments.map((comment) => {
            const leftPercent = Math.min(
              100,
              Math.max(0, (comment.timestamp_ms / 1000 / duration) * 100)
            );
            const isActive = comment.id === activeCommentId;
            const preview =
              comment.body.length > 48
                ? `${comment.body.slice(0, 48)}...`
                : comment.body;

            return (
              <button
                key={comment.id}
                type="button"
                title={`${formatTimestampMs(comment.timestamp_ms)} — ${preview}`}
                aria-label={`Jump to comment at ${formatTimestampMs(comment.timestamp_ms)}`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectComment(comment.timestamp_ms / 1000, comment.id);
                }}
                style={{ left: `${leftPercent}%` }}
                className={`absolute top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/80 transition-transform hover:scale-125 ${
                  isActive
                    ? "h-3.5 w-3.5 scale-125 bg-white ring-2 ring-primary"
                    : comment.is_resolved
                      ? "h-2.5 w-2.5 bg-emerald-400/80"
                      : "h-2.5 w-2.5 bg-amber-400"
                }`}
              />
            );
          })}
        </div>

        {/* Transport Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Left: Play, Frame Step, Timecode */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={togglePlay}
              title={isPlaying ? "Pause (Space)" : "Play (Space)"}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/15"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="ml-0.5 h-4 w-4 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={() => stepFrame(-1)}
              title="Previous frame (←)"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/15 hover:text-white"
            >
              <StepBack className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => stepFrame(1)}
              title="Next frame (→)"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/15 hover:text-white"
            >
              <StepForward className="h-4 w-4" />
            </button>

            <span className="ml-2 font-mono text-xs tabular-nums text-white/85">
              {formatTimecode(currentTime, version.fps)}
              <span className="text-white/45">
                {" "}
                / {formatTimecode(duration, version.fps)}
              </span>
            </span>
          </div>

          {/* Right: Resolution, Speed, Mute, Fullscreen */}
          <div className="flex items-center gap-1.5">
            {version.width && version.height && (
              <span className="mr-1 hidden rounded-md bg-white/10 px-2 py-0.5 font-mono text-[11px] tabular-nums text-white/75 sm:inline-block">
                {version.width}×{version.height}
              </span>
            )}

            <button
              type="button"
              onClick={cyclePlaybackRate}
              title="Change playback speed"
              className="rounded-lg px-2 py-1 font-mono text-xs tabular-nums text-white/85 transition-colors hover:bg-white/15 hover:text-white"
            >
              {playbackRate}x
            </button>

            <button
              type="button"
              onClick={toggleMute}
              title={isMuted ? "Unmute (M)" : "Mute (M)"}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/15 hover:text-white"
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              title={isFullscreen ? "Exit fullscreen (F)" : "Fullscreen (F)"}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/15 hover:text-white"
            >
              {isFullscreen ? (
                <Minimize className="h-4 w-4" />
              ) : (
                <Maximize className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
