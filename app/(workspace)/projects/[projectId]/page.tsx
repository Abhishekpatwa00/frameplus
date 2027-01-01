import Link from "next/link";
import { notFound } from "next/navigation";
import { Film, Play } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { DeleteVideoButton } from "@/components/workspace/delete-video-button";
import { UploadVideoDialog } from "@/components/workspace/upload-video-dialog";
import { createClient } from "@/lib/supabase/server";
import {
  formatDuration,
  STATUS_CONFIG,
  type VideoStatus,
} from "@/lib/videos";

type VideoVersionRow = {
  id: string;
  version_number: number;
  thumbnail_url: string;
  duration_sec: number | null;
  width: number | null;
  height: number | null;
};

type VideoRow = {
  id: string;
  title: string;
  status: string;
  created_at: string;
  video_versions: VideoVersionRow[] | null;
};

function getLatestVersion(
  versions: VideoVersionRow[] | null
): VideoVersionRow | null {
  if (!versions || versions.length === 0) return null;

  return [...versions].sort(
    (a, b) => b.version_number - a.version_number
  )[0];
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const supabase = await createClient();

  const [{ data: project, error: projectError }, { data: videos, error: videosError }] =
    await Promise.all([
    supabase
      .from("projects")
      .select("id, name, description")
      .eq("id", projectId)
      .maybeSingle(),
    supabase
      .from("videos")
      .select(
        `
        id,
        title,
        status,
        created_at,
        video_versions!video_versions_video_id_fkey (
          id,
          version_number,
          thumbnail_url,
          duration_sec,
          width,
          height
        )
      `
      )
      .eq("project_id", projectId)
      .order("created_at", { ascending: false }),
  ]);

  if (projectError) console.error("projectError:", projectError);
  if (videosError) console.error("videosError:", videosError);

  const videoList = (videos ?? []) as VideoRow[];
  const needsReviewCount = videoList.filter(
    (v) => v.status === "needs_review"
  ).length;

  return (
    <>
      {/* Pinned Workspace Header */}
      <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border/60 bg-background/80 px-4 backdrop-blur-md sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <SidebarTrigger className="-ml-1 shrink-0" />
          <Separator orientation="vertical" className="mr-1 h-4 self-center" />
          <Breadcrumb className="min-w-0">
            <BreadcrumbList>
              <BreadcrumbItem className="hidden sm:inline-flex">
                <BreadcrumbLink render={<Link href="/dashboard" />}>
                  Projects
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden sm:inline-flex" />
              <BreadcrumbItem className="min-w-0">
                <BreadcrumbPage className="truncate font-medium">
                  {project.name}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <UploadVideoDialog projectId={project.id} size="sm" />
      </header>

      {/* Scrollable Project Canvas */}
      <div className="relative min-h-0 flex-1 overflow-y-auto">
        {/* Soft top-edge ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(50%_90%_at_16%_0%,var(--gradient-lime),transparent_72%),radial-gradient(45%_85%_at_86%_0%,var(--gradient-sky),transparent_74%)] opacity-50"
        />

        <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-7 px-4 py-7 sm:px-6 sm:py-8 lg:px-8">
          {/* Project Heading + clean inline summary */}
          <section className="flex flex-col justify-between gap-5 border-b border-border/60 pb-6 sm:flex-row sm:items-end">
            <div className="min-w-0 space-y-1.5">
              <h1 className="truncate text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-3xl">
                {project.name}
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {project.description ||
                  "Upload cuts, stack versions, and collect frame-accurate review notes."}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-6 text-sm">
              <div>
                <span className="block text-xs text-muted-foreground">
                  Total cuts
                </span>
                <span className="font-mono text-lg font-semibold tabular-nums text-foreground">
                  {videoList.length}
                </span>
              </div>
              <span
                aria-hidden="true"
                className="hidden h-8 w-px bg-border/80 sm:block"
              />
              <div>
                <span className="block text-xs text-muted-foreground">
                  Needs review
                </span>
                <span className="font-mono text-lg font-semibold tabular-nums text-foreground">
                  {needsReviewCount}
                </span>
              </div>
            </div>
          </section>

          {/* Empty State or Video Grid */}
          {videoList.length === 0 ? (
            <section className="fp-surface-gradient flex flex-col items-center justify-center rounded-3xl border border-dashed border-border/80 bg-card/50 px-6 py-16 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-border/70 bg-background/85 text-foreground backdrop-blur-sm">
                <Film className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold tracking-[-0.02em] text-foreground">
                No cuts in this project yet
              </h2>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
                Upload your first cut to start stacking versions and collecting
                frame-accurate review notes.
              </p>
              <div className="mt-6">
                <UploadVideoDialog
                  projectId={project.id}
                  label="Upload first cut"
                />
              </div>
            </section>
          ) : (
            <section
              aria-label="Project cuts"
              className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {videoList.map((video) => {
                const latestVersion = getLatestVersion(video.video_versions);
                const status =
                  STATUS_CONFIG[video.status as VideoStatus] ??
                  STATUS_CONFIG.in_progress;
                const watchHref = `/projects/${project.id}/videos/${video.id}`;

                return (
                  <article
                    key={video.id}
                    className="fp-hover-lift group relative flex flex-col overflow-hidden rounded-3xl border border-border/75 bg-card/90 hover:border-foreground/20 hover:shadow-[0_18px_40px_-28px_rgba(20,27,31,0.35)]"
                  >
                    {/* 16:9 Cinema Stage Thumbnail */}
                    <Link
                      href={watchHref}
                      className="relative block aspect-video w-full overflow-hidden border-b border-border/50 bg-stage focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                    >
                      {latestVersion?.thumbnail_url ? (
                        <img
                          src={latestVersion.thumbnail_url}
                          alt={video.title}
                          className="fp-media-zoom h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground/60">
                          <Film className="h-7 w-7" />
                        </div>
                      )}

                      {/* Subtle Center Play Cue on Hover */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                      >
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                          <Play className="ml-0.5 h-5 w-5 fill-current" />
                        </span>
                      </div>

                      {/* Version Badge */}
                      {latestVersion && (
                        <span className="absolute left-3 top-3 rounded-full bg-black/65 px-2.5 py-0.5 font-mono text-xs tabular-nums text-white backdrop-blur-sm">
                          v{latestVersion.version_number}
                        </span>
                      )}

                      {/* Duration Pill */}
                      <span className="absolute bottom-3 right-3 rounded-full bg-black/65 px-2.5 py-0.5 font-mono text-xs tabular-nums text-white backdrop-blur-sm">
                        {formatDuration(latestVersion?.duration_sec ?? null)}
                      </span>
                    </Link>

                    {/* Card Body */}
                    <div className="flex flex-1 flex-col justify-center px-4 pb-3 pt-4">
                      <Link
                        href={watchHref}
                        className="block truncate text-base font-semibold tracking-tight text-foreground transition-colors duration-150 hover:text-muted-foreground focus-visible:outline-none focus-visible:underline"
                      >
                        {video.title}
                      </Link>
                    </div>

                    {/* Card Footer */}
                    <div className="flex min-h-12 items-center justify-between gap-2 border-t border-border/45 px-4 py-2">
                      <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: status.color }}
                            aria-hidden="true"
                          />
                          {status.label}
                        </span>

                        {latestVersion?.height && (
                          <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
                            {latestVersion.height}p
                          </span>
                        )}
                      </div>

                      <div className="shrink-0">
                        <DeleteVideoButton
                          projectId={project.id}
                          videoId={video.id}
                          videoTitle={video.title}
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          )}
        </div>
      </div>
    </>
  );
}
