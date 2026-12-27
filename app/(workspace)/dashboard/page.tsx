import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  Clapperboard,
  Film,
} from "lucide-react";
import { SidebarLeft } from "@/components/sidebar-left";
import { CreateProjectDialog } from "@/components/workspace/create-project-dialog";
import { DeleteProjectButton } from "@/components/workspace/delete-project-button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { createClient } from "@/lib/supabase/server";

function formatDate(dateString: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(dateString));
}

function countRecentProjects(projects: { created_at: string }[]) {
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return projects.filter(
    (p) => new Date(p.created_at).getTime() >= sevenDaysAgo
  ).length;
}

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/signin");
  }

  const { data: projectList, error: projectError } = await supabase
    .from("projects")
    .select("id, name, description, created_at")
    .order("created_at", { ascending: false });

  const projects = projectList ?? [];

  const recentCount = countRecentProjects(projects);

  const userName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : "";

  return (
    <>
        {/* Top Workspace Bar */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-background/80 px-4 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2">
            <SidebarTrigger/>
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-8 ml-1"
            />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbPage className="line-clamp-1 font-medium">
                    Projects
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <div className="shrink-0">
            <CreateProjectDialog size="sm" />
          </div>
        </header>

        {/* Scrollable Workspace Canvas */}
        <div className="relative min-h-0 flex-1 overflow-y-auto">
          {/* Very soft top gradient accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(50%_90%_at_16%_0%,var(--gradient-lime),transparent_72%),radial-gradient(45%_85%_at_86%_0%,var(--gradient-sky),transparent_74%)] opacity-55"
          />

          <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-7 p-6 sm:p-8">
            {/* Page Heading + clean inline summary */}
            <div className="flex flex-col justify-between gap-5 border-b border-border/60 pb-6 sm:flex-row sm:items-end">
              <div className="space-y-1.5">
                <h1 className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
                  Projects
                </h1>
                <p className="text-sm text-muted-foreground">
                  Upload cuts, stack versions, and collect frame-accurate review
                  notes.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-sm">
                <div>
                  <span className="block text-xs text-muted-foreground">
                    Total projects
                  </span>
                  <span className="font-mono text-lg font-semibold tabular-nums text-foreground">
                    {projects.length}
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="hidden h-8 w-px bg-border/80 sm:block"
                />
                <div>
                  <span className="block text-xs text-muted-foreground">
                    Added this week
                  </span>
                  <span className="font-mono text-lg font-semibold tabular-nums text-foreground">
                    {recentCount}
                  </span>
                </div>
              </div>
            </div>

            {/* Error Banner */}
            {projectError && (
              <div
                role="alert"
                className="flex items-center gap-3 rounded-2xl border border-destructive/35 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>
                  Could not load your projects: {projectError.message}
                </span>
              </div>
            )}

            {/* Empty State vs. Projects Grid */}
            {!projectError && projects.length === 0 ? (
              <div className="fp-surface-gradient flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-border/80 bg-background/80 text-foreground backdrop-blur-sm">
                  <Film className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-semibold tracking-tight">
                  No projects yet
                </h2>
                <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
                  Create your first project workspace to upload video cuts,
                  share review links, and annotate frames.
                </p>
                <div className="mt-6">
                  <CreateProjectDialog label="Create your first project" />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {projects.map((project) => (
                  <article
                    key={project.id}
                    className="fp-hover-lift group relative flex flex-col overflow-hidden rounded-3xl border border-border/75 bg-card/90 hover:border-foreground/20 hover:shadow-[0_18px_40px_-28px_rgba(20,27,31,0.35)]"
                  >
                    <Link
                      href={`/projects/${project.id}`}
                      className="flex flex-1 flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {/* 16:9 Thumbnail Stage */}
                      <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden border-b border-border/50 bg-[radial-gradient(60%_75%_at_22%_20%,var(--gradient-lime),transparent_70%),radial-gradient(65%_75%_at_80%_80%,var(--gradient-sky),transparent_70%)] bg-muted/40">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border/70 bg-background/80 text-muted-foreground backdrop-blur-sm transition-colors duration-200 group-hover:text-foreground">
                          <Clapperboard className="h-5 w-5" />
                        </div>

                        <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full border border-border/60 bg-background/80 text-muted-foreground opacity-0 backdrop-blur-sm transition-opacity duration-150 group-hover:opacity-100 group-hover:text-foreground">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>

                      {/* Card Body */}
                      <div className="flex flex-1 flex-col gap-1.5 p-4 pb-3">
                        <h3 className="line-clamp-1 text-base font-semibold tracking-tight text-foreground">
                          {project.name}
                        </h3>
                        <p className="line-clamp-2 text-sm text-muted-foreground">
                          {project.description || "No description added yet."}
                        </p>
                      </div>
                    </Link>

                    {/* Card Footer */}
                    <div className="flex items-center justify-between border-t border-border/45 px-4 py-2.5">
                      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(project.created_at)}
                      </span>

                      <DeleteProjectButton projectId={project.id} />
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
      </div>

    </>

  );
}
