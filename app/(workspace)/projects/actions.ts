'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export type ProjectActionResult = {
  error?: string
  projectId?: string
}

export async function createProject(
  formData: FormData
): Promise<ProjectActionResult> {
  // 1. Connect to Supabase and verify the user
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'You must be signed in to create a project.' }
  }

  // 2. Pull and validate inputs from the form
  const name = String(formData.get('name') ?? '').trim()
  const description = String(formData.get('description') ?? '').trim()

  if (!name) {
    return { error: 'Project name is required.' }
  }

  // 3. Insert into public.projects (columns must match your SQL table)
  const { data: project, error } = await supabase
    .from('projects')
    .insert({
      owner_id: user.id,
      name,
      description: description || null,
    })
    .select('id')
    .single()

  if (error) {
    return { error: error.message }
  }

  // 4. Tell Next.js to re-fetch /dashboard so the new card appears
  revalidatePath('/dashboard')

  return { projectId: project.id }
}

export async function deleteProject(
  projectId: string
): Promise<ProjectActionResult> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'You must be signed in to delete a project.' }
  }

  if (!projectId?.trim()) {
    return { error: 'You must have a valid project id to delete it.' }
  }

  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', projectId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')

  return {}
}
