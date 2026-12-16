'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'

export type AuthActionResult = {
  error?: string
  message?: string
}

const DEFAULT_REDIRECT = '/dashboard'

function getSafeRedirect(rawNext?: FormDataEntryValue | string | null): string {
  const next = typeof rawNext === 'string' ? rawNext.trim() : ''
  if (next.startsWith('/') && !next.startsWith('//')) {
    return next
  }
  return DEFAULT_REDIRECT
}

async function getOrigin(): Promise<string> {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')
  }
  const h = await headers()
  const origin = h.get('origin')
  if (origin) return origin

  const host = h.get('x-forwarded-host') ?? h.get('host')
  const proto = h.get('x-forwarded-proto') ?? 'http'
  return host ? `${proto}://${host}` : 'http://localhost:3000'
}

export async function login(formData: FormData): Promise<AuthActionResult | void> {
  const supabase = await createClient()

  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  const next = getSafeRedirect(formData.get('next'))

  if (!email || !password) {
    return { error: 'Email and password are required.' }
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  redirect(next)
}

export async function signInWithGoogle(
  rawNext?: string
): Promise<AuthActionResult | void> {
  const supabase = await createClient()
  const origin = await getOrigin()
  const next = getSafeRedirect(rawNext)

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  })

  if (error) {
    return { error: error.message }
  }

  if (data.url) {
    redirect(data.url)
  }

  return { error: 'Unable to start Google sign-in. Please try again.' }
}

export async function loginWithGoogle(
  rawNext?: string
): Promise<AuthActionResult | void> {
  return signInWithGoogle(rawNext)
}

export async function signup(formData: FormData): Promise<AuthActionResult | void> {
  const supabase = await createClient()
  const origin = await getOrigin()

  const fullName = String(formData.get('fullName') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  const next = getSafeRedirect(formData.get('next'))

  if (!fullName || !email || !password) {
    return { error: 'Please fill in all fields.' }
  }

  if (password.length < 8) {
    return { error: 'Password must be at least 8 characters long.' }
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  })

  if (error) {
    return { error: error.message }
  }

  // Supabase returns an empty identities array when an email already exists (with confirmation enabled)
  if (data.user && data.user.identities?.length === 0) {
    return { error: 'An account with this email already exists. Try signing in.' }
  }

  // If email confirmation is enabled in Supabase, no session is created yet
  if (!data.session) {
    redirect(
      '/auth/signin?message=' +
        encodeURIComponent('Check your email to confirm your account before signing in.')
    )
  }

  revalidatePath('/', 'layout')
  redirect(next)
}

export async function resetPassword(
  formData: FormData
): Promise<AuthActionResult> {
  const supabase = await createClient()
  const origin = await getOrigin()

  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  if (!email) {
    return { error: 'Please enter your email address.' }
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/auth/reset-password`,
  })

  if (error) {
    return { error: error.message }
  }

  return {
    message: 'If an account exists for that email, a password reset link has been sent.',
  }
}

export async function updatePassword(
  formData: FormData
): Promise<AuthActionResult | void> {
  const supabase = await createClient()

  const password = String(formData.get('password') ?? '')
  const confirmPassword = String(formData.get('confirmPassword') ?? '')

  if (password.length < 8) {
    return { error: 'Password must be at least 8 characters long.' }
  }

  if (confirmPassword && password !== confirmPassword) {
    return { error: 'Passwords do not match.' }
  }

  const { error } = await supabase.auth.updateUser({ password })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  redirect(
    '/auth/signin?message=' +
      encodeURIComponent('Password updated successfully. Please sign in.')
  )
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/auth/signin')
}
