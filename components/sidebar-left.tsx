"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Film, FolderKanban, Home, LogOut } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/theme-toggle";
import { useWorkspace } from "@/components/workspace/workspace-context";
import { signOut } from "@/app/auth/actions";

function getInitials(name: string, email: string) {
  const source = name.trim() || email.trim();
  if (!source) return "U";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function SidebarLeft({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { user, projects, activeProject } = useWorkspace();

  return (
    <Sidebar className="border-r border-sidebar-border/80" {...props}>
      <SidebarHeader className="gap-5 px-3 py-3">
        <div className="flex h-12 items-center justify-between gap-2 px-1">
          <Link
            href="/dashboard"
            className="fp-press inline-flex items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            <img
              src="/logo.png"
              alt="Frame+"
              className="h-24 w-auto object-contain"
            />
          </Link>
          <ThemeToggle className="size-7 border-sidebar-border/80" />
        </div>

        <SidebarMenu className="">
          <SidebarMenuItem>
            <SidebarMenuButton
              isActive={pathname === "/dashboard"}
              render={<Link href="/dashboard" />}
              className="fp-press rounded-full"
            >
              <FolderKanban className="size-4" />
              <span>Projects</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href="/" />}
              className="fp-press rounded-full"
            >
              <Home className="size-4" />
              <span>Home</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="px-1">
        <SidebarGroup>
          <div className="flex items-center justify-between px-2 pb-1">
            <SidebarGroupLabel className="h-auto p-0 text-xs font-medium text-muted-foreground">
              Recent projects
            </SidebarGroupLabel>
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {projects?.length}
            </span>
          </div>

          <SidebarGroupContent>
            {projects?.length === 0 ? (
              <p className="px-2 py-2 text-xs text-muted-foreground/80">
                Your projects will appear here.
              </p>
            ) : (
              <SidebarMenu>
                {projects?.slice(0, 12).map((project) => {
                  const href = `/projects/${project.id}`;
                  const active = activeProject?.id === project.id;

                  return (
                    <SidebarMenuItem key={project.id}>
                      <SidebarMenuButton
                        isActive={active}
                        render={<Link href={href} />}
                        className="fp-press rounded-full"
                      >
                        <Film
                          className={
                            active
                              ? "size-4 shrink-0 text-primary"
                              : "size-4 shrink-0 text-muted-foreground"
                          }
                        />
                        <span className="truncate">{project.name}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            )}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border/70 p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar className="size-8 shrink-0">
              <AvatarFallback className="bg-primary/20 text-xs font-medium text-foreground">
                {getInitials(user.name, user.email)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-sidebar-foreground">
                {user.name || "Creator"}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {user.email}
              </p>
            </div>
          </div>

          <form action={signOut}>
            <button
              type="submit"
              title="Sign out"
              aria-label="Sign out"
              className="fp-press inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-[background-color,color,transform] duration-150 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            >
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
