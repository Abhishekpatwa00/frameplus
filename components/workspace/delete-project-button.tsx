"use client";

import { useEffect, useState, useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteProject } from "@/app/(workspace)/projects/actions";

export function DeleteProjectButton({ projectId }: { projectId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setConfirming(false), 3000);
    return () => clearTimeout(timer);
  }, [confirming]);

  function handleClick() {
    if (!confirming) {
      setConfirming(true);
      return;
    }

    startTransition(async () => {
      await deleteProject(projectId);
      setConfirming(false);
    });
  }

  return (
    <Button
      type="button"
      variant={confirming ? "destructive" : "ghost"}
      size={confirming ? "sm" : "icon"}
      onClick={handleClick}
      disabled={isPending}
      aria-label="Delete project"
      className={
        confirming
          ? "h-7 px-2.5 text-xs"
          : "h-7 w-7 text-muted-foreground opacity-70 transition-opacity hover:text-destructive group-hover:opacity-100"
      }
    >
      {isPending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : confirming ? (
        "Delete?"
      ) : (
        <Trash2 className="h-3.5 w-3.5" />
      )}
    </Button>
  );
}
