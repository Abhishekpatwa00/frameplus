"use client"

import { createContext, useContext, useMemo, type ReactNode } from "react"
import { useParams } from "next/navigation";

export type WorkspaceUser = {
  id: string,
  email: string,
  name: string,
  avatarUrl : string | null,
}

export type WorkspaceProject = {
  id: string,
  name: string;
  description: string | null;
  owner_id: string;
  created_at: string;
}

type WorkspaceContextValue = {
  user: WorkspaceUser;
  projects: WorkspaceProject[] | null;
  activeProject: WorkspaceProject | null;
  isActiveProjectOwner: boolean;
};


const WorkspaceContext = createContext<WorkspaceContextValue | null>(null)

export function WorkspaceProvider({
  user,
  projects,
  children
}: {
    user: WorkspaceUser,
    projects: WorkspaceProject[] | null,
    children: ReactNode
  }) {
  const params = useParams<{ projectId?: string }>()
  const activeProjectId = typeof params?.projectId === "string" ? params.projectId : null;

  const value = useMemo(() => {
      const activeProject =
        projects?.find((project) => project.id === activeProjectId) ?? null;

      return {
        user,
        projects,
        activeProject,
        isActiveProjectOwner: activeProject
          ? activeProject.owner_id === user.id
          : false,
      };
  }, [user, projects, activeProjectId]);

  return (
      <WorkspaceContext.Provider value={value}>
        {children}
      </WorkspaceContext.Provider>
    );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace must be used inside a WorkspaceProvider");
  }
  return context;
}

export function useCurrentUser() {
  return useWorkspace().user;
}

export function useProjects() {
  const { projects, activeProject, isActiveProjectOwner } = useWorkspace();
  return { projects, activeProject, isActiveProjectOwner };
}
