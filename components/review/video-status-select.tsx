"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Loader2 } from "lucide-react";
import { updateVideoStatus } from "@/app/(workspace)/projects/[projectId]/videos/[videoId]/actions";
import { STATUS_CONFIG, type VideoStatus } from "@/lib/videos";

type VideoStatusSelectProps = {
  projectId: string;
  videoId: string;
  initialStatus: VideoStatus;
};

const STATUS_OPTIONS = Object.entries(STATUS_CONFIG) as [
  VideoStatus,
  (typeof STATUS_CONFIG)[VideoStatus],
][];

export function VideoStatusSelect({
  projectId,
  videoId,
  initialStatus,
}: VideoStatusSelectProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<VideoStatus>(initialStatus);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setStatus(initialStatus);
  }, [initialStatus]);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const current = STATUS_CONFIG[status] ?? STATUS_CONFIG.in_progress;

  async function handleSelect(nextStatus: VideoStatus) {
    setOpen(false);
    if (nextStatus === status || saving) return;

    const previousStatus = status;
    setStatus(nextStatus);
    setSaving(true);
    setError(null);

    const result = await updateVideoStatus({
      projectId,
      videoId,
      status: nextStatus,
    });

    setSaving(false);

    if (result.error) {
      setStatus(previousStatus);
      setError(result.error);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={saving}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        title={error ?? "Change video status"}
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors ${
          error
            ? "border-destructive/60 bg-destructive/10 text-destructive"
            : "border-border/70 bg-card text-foreground hover:border-foreground/25 hover:bg-muted/50"
        }`}
      >
        {saving ? (
          <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
        ) : (
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: current.color }}
            aria-hidden="true"
          />
        )}
        <span>{current.label}</span>
        <ChevronDown className="h-3 w-3 text-muted-foreground" />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label="Video status"
          className="absolute right-0 z-30 mt-1.5 w-48 overflow-hidden rounded-2xl border border-border/80 bg-popover p-1 shadow-lg"
        >
          {STATUS_OPTIONS.map(([key, config]) => {
            const isSelected = key === status;
            return (
              <li key={key} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => void handleSelect(key)}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors ${
                    isSelected
                      ? "bg-muted font-medium text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: config.color }}
                      aria-hidden="true"
                    />
                    {config.label}
                  </span>
                  {isSelected && <Check className="h-3.5 w-3.5 text-foreground" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
