import { redirect } from "next/navigation";
import { SidebarLeft } from "@/components/sidebar-left";
import {
  WorkspaceProvider,
  type WorkspaceProject,
  type WorkspaceUser,
} from "@/components/workspace/workspace-context";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { createClient } from "@/lib/supabase/server";

export default async function WorkspaceLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/signin");
  }

  const [{ data: profile }, { data: projectList }] = await Promise.all([
    supabase.from("users").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("projects")
      .select("id, name, description, owner_id, created_at")
      .order("created_at", { ascending: false }),
  ]);

  const workspaceUser: WorkspaceUser = {
    id: user.id,
    email: user.email ?? "",
    name:
      profile?.full_name ??
      profile?.name ??
      user.user_metadata?.full_name ??
      user.user_metadata?.name ??
      user.email?.split("@")[0] ??
      "Creator",
    avatarUrl: profile?.avatar_url ?? user.user_metadata?.avatar_url ?? null,
  };

  const projects: WorkspaceProject[] = projectList ?? [];

  return (
    <WorkspaceProvider user={workspaceUser} projects={projects}>
      <SidebarProvider className="h-dvh max-h-dvh min-h-0 overflow-hidden">
        <SidebarLeft />
        <SidebarInset className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background">
          {children}
        </SidebarInset>
      </SidebarProvider>
    </WorkspaceProvider>
  );
}
