import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const DEFAULT_REDIRECT = '/dashboard'

function getSafeRedirect(rawNext: string | null): string {
  if (!rawNext) return DEFAULT_REDIRECT
  const next = rawNext.trim()
  if (next.startsWith('/') && !next.startsWith('//')) {
    return next
  }
  return DEFAULT_REDIRECT
}

function getRedirectOrigin(request: Request, fallbackOrigin: string): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')
  }

  const forwardedHost = request.headers.get('x-forwarded-host')
  const forwardedProto = request.headers.get('x-forwarded-proto') ?? 'https'

  if (forwardedHost && process.env.NODE_ENV !== 'development') {
    return `${forwardedProto}://${forwardedHost}`
  }

  return fallbackOrigin
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = getSafeRedirect(searchParams.get('next'))
  const redirectOrigin = getRedirectOrigin(request, origin)

  // Handle provider-level errors (e.g., user canceled Google OAuth consent)
  const providerError =
    searchParams.get('error_description') ?? searchParams.get('error')
  if (providerError && !code) {
    return NextResponse.redirect(
      `${redirectOrigin}/auth/signin?error=${encodeURIComponent(providerError)}`
    )
  }

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      return NextResponse.redirect(`${redirectOrigin}${next}`)
    }

    return NextResponse.redirect(
      `${redirectOrigin}/auth/signin?error=${encodeURIComponent(error.message)}`
    )
  }

  return NextResponse.redirect(
    `${redirectOrigin}/auth/signin?error=${encodeURIComponent(
      'Invalid or expired verification link. Please try again.'
    )}`
  )
}
