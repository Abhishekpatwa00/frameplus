"use client";

import { useEffect, useState, useTransition } from "react";
import { Loader2, Trash2, X } from "lucide-react";
import { deleteVideo } from "@/app/(workspace)/projects/[projectId]/actions";

interface DeleteVideoButtonProps {
  projectId: string;
  videoId: string;
  videoTitle: string;
}

export function DeleteVideoButton({
  projectId,
  videoId,
  videoTitle,
}: DeleteVideoButtonProps) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!confirming || isPending) return;
    const timer = setTimeout(() => setConfirming(false), 4000);
    return () => clearTimeout(timer);
  }, [confirming, isPending]);

  function handleConfirmDelete() {
    setError(null);
    startTransition(async () => {
      const result = await deleteVideo(projectId, videoId);
      if (result?.error) {
        setError(result.error);
        setConfirming(false);
      }
    });
  }

  if (confirming) {
    return (
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={handleConfirmDelete}
          disabled={isPending}
          aria-label={`Confirm delete ${videoTitle}`}
          className="fp-press inline-flex h-7 items-center gap-1.5 rounded-full border border-destructive/30 bg-destructive/15 px-2.5 text-xs font-medium text-destructive transition-[background-color,opacity,transform] duration-150 hover:bg-destructive/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-60"
        >
          {isPending ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Deleting...
            </>
          ) : (
            "Delete?"
          )}
        </button>

        <button
          type="button"
          onClick={() => setConfirming(false)}
          disabled={isPending}
          aria-label="Cancel delete"
          className="fp-press inline-flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-[background-color,color,transform] duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      {error && (
        <span role="alert" title={error} className="text-xs text-destructive">
          Failed
        </span>
      )}

      <button
        type="button"
        onClick={() => {
          setError(null);
          setConfirming(true);
        }}
        aria-label={`Delete ${videoTitle}`}
        title="Delete cut"
        className="fp-press inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-[background-color,color,transform] duration-150 hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
