import Link from "next/link";
import { notFound } from "next/navigation";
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
import { ReviewWorkspace } from "@/components/review/review-workspace";
import { createClient } from "@/lib/supabase/server";
import { STATUS_CONFIG, type VideoStatus } from "@/lib/videos";
import type {
  ReviewAuthor,
  ReviewComment,
  ReviewVersion,
} from "@/lib/review";

type RawCommentRow = Omit<ReviewComment, "author"> & {
  author: ReviewAuthor | ReviewAuthor[] | null;
};

export default async function WatchVideoPage({
  params,
}: {
  params: Promise<{ projectId: string; videoId: string }>;
}) {
  const { projectId, videoId } = await params;
  const supabase = await createClient();

  const [
    {
      data: { user },
    },
    { data: project },
    { data: video, error: videoError },
  ] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from("projects")
      .select("id, name")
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
          playback_url,
          thumbnail_url,
          duration_sec,
          width,
          height,
          fps,
          format,
          created_at
        )
      `
      )
      .eq("id", videoId)
      .eq("project_id", projectId)
      .maybeSingle(),
  ]);

  if (videoError) console.error("watch videoError:", videoError);
  if (!project || !video) {
    notFound();
  }

  const versions = [...((video.video_versions ?? []) as ReviewVersion[])].sort(
    (a, b) => b.version_number - a.version_number
  );
  const activeVersion = versions[0] ?? null;

  let comments: ReviewComment[] = [];

  if (activeVersion) {
    const { data: rawComments, error: commentsError } = await supabase
      .from("comments")
      .select(
        `
        id,
        version_id,
        parent_id,
        author_user_id,
        guest_name,
        body,
        timestamp_ms,
        frame_number,
        is_resolved,
        created_at,
        author:users!author_user_id (
          id,
          full_name,
          username,
          email,
          avatar_key
        )
      `
      )
      .eq("version_id", activeVersion.id)
      .order("timestamp_ms", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: true });

    if (commentsError) console.error("watch commentsError:", commentsError);

    comments = ((rawComments ?? []) as RawCommentRow[]).map((row) => ({
      ...row,
      author: Array.isArray(row.author) ? (row.author[0] ?? null) : row.author,
    }));
  }

  const status =
    STATUS_CONFIG[video.status as VideoStatus] ?? STATUS_CONFIG.in_progress;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {/* Pinned Watch Header */}
      <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border/60 bg-background/85 px-4 backdrop-blur-md sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <SidebarTrigger className="-ml-1 shrink-0" />
          <Separator orientation="vertical" className="mr-1 h-4 self-center" />
          <Breadcrumb className="min-w-0">
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:inline-flex">
                <BreadcrumbLink render={<Link href="/dashboard" />}>
                  Projects
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:inline-flex" />
              <BreadcrumbItem className="hidden sm:inline-flex">
                <BreadcrumbLink
                  render={<Link href={`/projects/${project.id}`} />}
                  className="max-w-44 truncate"
                >
                  {project.name}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden sm:inline-flex" />
              <BreadcrumbItem className="min-w-0">
                <BreadcrumbPage className="truncate font-medium">
                  {video.title}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        {/* Version + Status Pill */}
        <div className="flex shrink-0 items-center gap-2.5 text-xs">
          {activeVersion && (
            <span className="rounded-full border border-border/70 bg-muted/60 px-2.5 py-1 font-mono tabular-nums text-foreground">
              v{activeVersion.version_number}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card px-2.5 py-1 text-muted-foreground">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: status.color }}
              aria-hidden="true"
            />
            {status.label}
          </span>
        </div>
      </header>

      {/* Split Review Workspace */}
      {activeVersion ? (
        <ReviewWorkspace
          projectId={project.id}
          videoId={video.id}
          videoTitle={video.title}
          activeVersion={activeVersion}
          initialComments={comments}
          currentUserId={user?.id ?? null}
        />
      ) : (
        <div className="flex flex-1 items-center justify-center p-8 text-sm text-muted-foreground">
          No video versions found for this cut.
        </div>
      )}
    </div>
  );
}
