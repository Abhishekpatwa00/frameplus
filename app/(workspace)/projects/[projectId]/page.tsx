import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Film, UploadCloud } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { createClient } from "@/lib/supabase/server";

function formatDate(dateString: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(dateString));
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const supabase = await createClient();

  const { data: project, error } = await supabase
    .from("projects")
    .select("id, name, description, created_at")
    .eq("id", projectId)
    .maybeSingle();

  if (error || !project) {
    notFound();
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-background/80 px-4 backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-2">
          <SidebarTrigger className="-ml-1 shrink-0" />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link href="/dashboard" />}>
                  Projects
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="line-clamp-1 font-medium">
                  {project.name}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <Button
          variant="ghost"
          size="sm"
          className="rounded-full text-muted-foreground"
          render={<Link href="/dashboard" />}
        >
          <ArrowLeft className="mr-1.5 size-3.5" />
          All projects
        </Button>
      </header>

      <div className="relative min-h-0 flex-1 overflow-y-auto">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(50%_90%_at_18%_0%,var(--gradient-lime),transparent_72%),radial-gradient(45%_85%_at_84%_0%,var(--gradient-sky),transparent_74%)] opacity-50"
        />

        <div className="relative mx-auto flex w-full max-w-5xl flex-col gap-6 p-6 sm:p-8">
          <div className="space-y-2 border-b border-border/60 pb-6">
            <h1 className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
              {project.name}
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground">
              {project.description || "No project description added yet."}
            </p>
            <p className="inline-flex items-center gap-1.5 pt-1 text-xs text-muted-foreground">
              <Calendar className="size-3.5" />
              Created {formatDate(project.created_at)}
            </p>
          </div>

          <div className="fp-surface-gradient flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
            <div className="mb-4 flex size-12 items-center justify-center rounded-2xl border border-border/80 bg-background/85 text-foreground backdrop-blur-sm">
              <Film className="size-5" />
            </div>
            <h2 className="text-lg font-semibold tracking-tight">
              No cuts uploaded yet
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
              This project workspace is ready. Video uploads and frame-accurate
              commenting will appear right on this stage.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-border/80 bg-background/75 px-4 py-2 text-xs font-medium text-muted-foreground">
              <UploadCloud className="size-3.5" />
              Cut uploader coming next
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
