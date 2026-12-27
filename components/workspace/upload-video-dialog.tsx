"use client";

import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import { Film, Loader2, Upload, X } from "lucide-react";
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
import { createVideoRecord } from "@/app/(workspace)/projects/[projectId]/actions";

const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024; // 100 MB
const ALLOWED_MIME_TYPES = new Set([
  "video/mp4",
  "video/quicktime",
  "video/webm",
]);

type UploadStage = "idle" | "signing" | "uploading" | "saving";

interface CloudinaryUploadResponse {
  public_id: string;
  secure_url: string;
  duration?: number;
  width?: number;
  height?: number;
  frame_rate?: number;
  bytes?: number;
  format?: string;
}

interface UploadVideoDialogProps {
  projectId: string;
  label?: string;
  size?: "default" | "sm" | "lg";
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function stripExtension(filename: string) {
  return filename.replace(/\.[^/.]+$/, "");
}

export function UploadVideoDialog({
  projectId,
  label = "Upload cut",
  size = "default",
}: UploadVideoDialogProps) {
  const router = useRouter();
  const baseId = useId();
  const titleInputId = `${baseId}-title`;
  const fileInputId = `${baseId}-file`;

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const xhrRef = useRef<XMLHttpRequest | null>(null);

  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [stage, setStage] = useState<UploadStage>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const isBusy = stage !== "idle";

  function resetState() {
    xhrRef.current?.abort();
    xhrRef.current = null;
    setFile(null);
    setTitle("");
    setIsDragging(false);
    setStage("idle");
    setProgress(0);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      if (stage === "saving") return; // Avoid closing during DB write
      resetState();
    }
    setOpen(nextOpen);
  }

  function selectFile(selected: File | undefined) {
    if (!selected) return;
    setError(null);

    if (!ALLOWED_MIME_TYPES.has(selected.type)) {
      setError("Unsupported format. Upload an MP4, MOV, or WebM file.");
      return;
    }

    if (selected.size > MAX_FILE_SIZE_BYTES) {
      setError("File exceeds the 100 MB upload limit.");
      return;
    }

    setFile(selected);
    if (!title.trim()) {
      setTitle(stripExtension(selected.name));
    }
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    selectFile(e.target.files?.[0]);
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    if (!isBusy) setIsDragging(true);
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    if (isBusy) return;
    selectFile(e.dataTransfer.files?.[0]);
  }

  function uploadToCloudinary(
    targetFile: File,
    signed: {
      signature: string;
      timestamp: number;
      folder: string;
      cloudName: string;
      apiKey: string;
    }
  ): Promise<CloudinaryUploadResponse> {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append("file", targetFile);
      formData.append("api_key", signed.apiKey);
      formData.append("timestamp", String(signed.timestamp));
      formData.append("signature", signed.signature);
      formData.append("folder", signed.folder);

      const xhr = new XMLHttpRequest();
      xhrRef.current = xhr;

      xhr.open(
        "POST",
        `https://api.cloudinary.com/v1_1/${signed.cloudName}/video/upload`
      );

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          setProgress(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onload = () => {
        xhrRef.current = null;
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve(JSON.parse(xhr.responseText) as CloudinaryUploadResponse);
          } catch {
            reject(new Error("Invalid response from Cloudinary."));
          }
        } else {
          try {
            const parsed = JSON.parse(xhr.responseText);
            reject(
              new Error(parsed?.error?.message ?? "Cloudinary upload failed.")
            );
          } catch {
            reject(new Error("Cloudinary upload failed."));
          }
        }
      };

      xhr.onerror = () => {
        xhrRef.current = null;
        reject(new Error("Network error during upload."));
      };

      xhr.onabort = () => {
        xhrRef.current = null;
        reject(new Error("UPLOAD_ABORTED"));
      };

      xhr.send(formData);
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file) {
      setError("Select a video file first.");
      return;
    }

    const finalTitle = title.trim() || stripExtension(file.name);
    setError(null);
    setProgress(0);
    setStage("signing");

    try {
      // 1. Request signed upload params from Next.js API
      const signRes = await fetch("/api/uploads/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          fileSize: file.size,
          mimeType: file.type,
        }),
      });

      const signed = await signRes.json();
      if (!signRes.ok) {
        throw new Error(signed?.error ?? "Could not authorize upload.");
      }

      // 2. Upload file directly to Cloudinary
      setStage("uploading");
      const asset = await uploadToCloudinary(file, signed);

      // 3. Save video + v1 metadata in Supabase
      setStage("saving");
      const saved = await createVideoRecord({
        projectId,
        title: finalTitle,
        publicId: asset.public_id,
        playbackUrl: asset.secure_url,
        durationSec: typeof asset.duration === "number" ? asset.duration : null,
        width: typeof asset.width === "number" ? asset.width : null,
        height: typeof asset.height === "number" ? asset.height : null,
        fps: typeof asset.frame_rate === "number" ? asset.frame_rate : null,
        fileSizeBytes:
          typeof asset.bytes === "number" ? asset.bytes : file.size,
        format: asset.format ?? null,
      });

      if (saved.error) {
        throw new Error(saved.error);
      }

      resetState();
      setOpen(false);
      router.refresh();
    } catch (err) {
      if (err instanceof Error && err.message === "UPLOAD_ABORTED") {
        setStage("idle");
        setProgress(0);
        return;
      }
      setStage("idle");
      setError(
        err instanceof Error ? err.message : "Upload failed. Try again."
      );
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
        className="fp-press gap-1.5 rounded-full font-medium"
      >
        <Upload className="h-4 w-4" />
        {label}
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="rounded-3xl border border-border/80 bg-card/95 backdrop-blur-md sm:max-w-lg">
          <DialogHeader>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/15  text-foreground">
              <Upload className="h-5 w-5" />
            </div>
            <DialogTitle>Upload a new cut</DialogTitle>
            <DialogDescription>
              MP4, MOV, or WebM up to{" "}
              <span className="font-mono tabular-nums">100 MB</span>. Saves as{" "}
              <span className="font-mono tabular-nums">v1</span> in this
              project.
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

          <form onSubmit={handleSubmit} className="grid gap-4 py-2">
            {/* Hidden Native File Input */}
            <input
              ref={fileInputRef}
              id={fileInputId}
              type="file"
              accept="video/mp4,video/quicktime,video/webm"
              onChange={handleFileChange}
              disabled={isBusy}
              className="sr-only"
            />

            {/* Drag & Drop Zone / Selected File Card */}
            {!file ? (
              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`fp-surface-gradient flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-9 text-center transition-[border-color,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isDragging
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/60"
                }`}
              >
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-border/70 bg-card text-foreground">
                  <Upload className="h-5 w-5" />
                </div>
                <p className="text-sm font-medium text-foreground">
                  Drop a video file here, or click to browse
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  MP4, MOV, or WebM · Max{" "}
                  <span className="font-mono tabular-nums">100 MB</span>
                </p>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-muted/40 px-3.5 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-foreground">
                    <Film className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {file.name}
                    </p>
                    <p className="font-mono text-xs tabular-nums text-muted-foreground">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>

                {!isBusy && (
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    aria-label="Remove file"
                    className="fp-press flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-[background-color,color,transform] duration-150 hover:bg-muted hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}

            {/* Cut Title */}
            <div className="grid gap-1.5">
              <Label htmlFor={titleInputId} className="text-xs font-medium">
                Cut title
              </Label>
              <Input
                id={titleInputId}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Launch teaser rough cut"
                disabled={isBusy}
                required
                className="h-9 rounded-xl border border-input/70 bg-background/80 px-3"
              />
            </div>

            {/* Live Upload Progress Bar */}
            {isBusy && (
              <div className="space-y-2 rounded-2xl border border-border/70 bg-muted/30 p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">
                    {stage === "signing" && "Preparing secure upload..."}
                    {stage === "uploading" && "Uploading to media engine..."}
                    {stage === "saving" && "Saving cut metadata..."}
                  </span>
                  <span className="font-mono tabular-nums text-muted-foreground">
                    {stage === "saving" ? "100%" : `${progress}%`}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#84e600] to-sky-400 transition-transform duration-150"
                    style={{
                      transform: `scaleX(${(stage === "saving" ? 100 : progress) / 100})`,
                    }}
                  />
                </div>
              </div>
            )}

            <DialogFooter className="gap-2 pt-2 sm:gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => handleOpenChange(false)}
                disabled={stage === "saving"}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!file || isBusy}
                className="rounded-full px-5"
              >
                {isBusy ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {stage === "saving" ? "Saving..." : "Uploading..."}
                  </>
                ) : (
                  "Upload cut"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
