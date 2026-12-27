"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FolderPlus, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createProject } from "@/app/(workspace)/projects/actions";

interface CreateProjectDialogProps {
  label?: string;
  size?: "default" | "sm" | "lg";
}

export function CreateProjectDialog({
  label = "New project",
  size = "default",
}: CreateProjectDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const formElement = e.currentTarget;
      const formData = new FormData(formElement);
      const result = await createProject(formData);

      if (result?.error) {
        setError(result.error);
        return;
      }

      formElement.reset();
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        size={size}
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        className="gap-1.5 rounded-full px-4 font-medium"
      >
        <Plus className="h-4 w-4" />
        {label}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-3xl border border-border/80 bg-card/95 backdrop-blur-md sm:max-w-md">
          <DialogHeader>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/15 text-foreground">
              <FolderPlus className="h-5 w-5" />
            </div>
            <DialogTitle>Create a new project</DialogTitle>
            <DialogDescription>
              Organize video cuts, version stacks, and frame-accurate feedback in
              one workspace.
            </DialogDescription>
          </DialogHeader>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {error}
            </div>
          )}

          {/* DialogFooter lives inside the form so submit always fires */}
          <form onSubmit={handleSubmit} className="grid gap-4 py-2">
            <div className="grid gap-1.5">
              <Label htmlFor="project-name" className="text-xs font-medium">
                Project name
              </Label>
              <Input
                id="project-name"
                name="name"
                placeholder="e.g. Q3 Product Launch Film"
                disabled={isLoading}
                className="h-9 rounded-xl border border-input/70 bg-background/80 px-3"
                autoFocus
                required
              />
            </div>

            <div className="grid gap-1.5">
              <Label
                htmlFor="project-description"
                className="text-xs font-medium"
              >
                Description{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </Label>
              <textarea
                id="project-description"
                name="description"
                rows={3}
                disabled={isLoading}
                placeholder="Client notes, aspect ratio targets, or delivery deadlines..."
                className="flex w-full rounded-xl border border-input/70 bg-background/80 px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <DialogFooter className="gap-2 pt-2 sm:gap-2">
              <Button
                type="button"
                variant="ghost"
                className="rounded-full"
                onClick={() => setOpen(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="rounded-full px-5"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create project"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
