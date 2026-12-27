"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInWithGoogle, signup } from "../actions";

const emptySubscribe = () => () => {};

function isNextRedirect(err: unknown): boolean {
  if (typeof err !== "object" || err === null) return false;
  const digest = (err as { digest?: unknown }).digest;
  return typeof digest === "string" && digest.startsWith("NEXT_REDIRECT");
}

function parseQuery(search: string) {
  const params = new URLSearchParams(search);
  const rawNext = params.get("next");
  const safeNext =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : "/dashboard";
  return {
    nextUrl: safeNext,
    urlError: params.get("error"),
    urlMessage: params.get("message"),
  };
}

export default function SignUpPage() {
  const search = useSyncExternalStore(
    emptySubscribe,
    () => window.location.search,
    () => ""
  );
  const { nextUrl, urlError, urlMessage } = parseQuery(search);

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [dismissedUrlBanner, setDismissedUrlBanner] = useState(false);

  const displayError = error ?? (!dismissedUrlBanner ? urlError : null);
  const displayNotice = notice ?? (!dismissedUrlBanner ? urlMessage : null);

  async function signupUser(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setDismissedUrlBanner(true);
    setError(null);
    setNotice(null);
    setIsLoading(true);

    const form = new FormData(e.currentTarget);
    form.set("next", nextUrl);

    try {
      const result = await signup(form);
      if (result?.error) {
        setError(result.error);
        setIsLoading(false);
      }
    } catch (err) {
      if (isNextRedirect(err)) return;
      setError(
        "Something went wrong while creating your account. Please try again."
      );
      setIsLoading(false);
    }
  }

  async function handleGoogleSignup() {
    setDismissedUrlBanner(true);
    setError(null);
    setNotice(null);
    setIsGoogleLoading(true);

    try {
      const result = await signInWithGoogle(nextUrl);
      if (result?.error) {
        setError(result.error);
        setIsGoogleLoading(false);
      }
    } catch (err) {
      if (isNextRedirect(err)) return;
      setError("Could not start Google sign-up. Please try again.");
      setIsGoogleLoading(false);
    }
  }

  const busy = isLoading || isGoogleLoading;

  return (
    <div className="w-full rounded-3xl border border-border/80 bg-card/85 p-6 shadow-[0_24px_60px_-32px_rgba(20,27,31,0.28)] backdrop-blur-md sm:p-7">
      <div className="space-y-1.5">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Create your account
        </h1>
        <p className="text-sm text-muted-foreground">
          Start organizing cuts and collecting clear frame notes.
        </p>
      </div>

      {displayNotice && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-primary/35 bg-primary/10 px-3 py-2.5 text-sm text-foreground"
        >
          {displayNotice}
        </div>
      )}

      {displayError && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-destructive/35 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
        >
          {displayError}
        </div>
      )}

      <form id="signup-form" onSubmit={signupUser} className="mt-5 space-y-4">
        <div className="grid gap-1.5">
          <Label
            htmlFor="fullName"
            className="text-xs font-medium text-foreground"
          >
            Full name
          </Label>
          <Input
            id="fullName"
            name="fullName"
            type="text"
            placeholder="Alex Rivera"
            autoComplete="name"
            disabled={busy}
            className="h-9 rounded-xl border border-input/70 bg-background/80 px-3"
            required
          />
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="email" className="text-xs font-medium text-foreground">
            Email
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="you@studio.com"
            autoComplete="email"
            disabled={busy}
            className="h-9 rounded-xl border border-input/70 bg-background/80 px-3"
            required
          />
        </div>

        <div className="grid gap-1.5">
          <Label
            htmlFor="password"
            className="text-xs font-medium text-foreground"
          >
            Password
          </Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              minLength={8}
              className="h-9 rounded-xl border border-input/70 bg-background/80 px-3 pr-10"
              disabled={busy}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              disabled={busy}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          <p className="text-xs text-muted-foreground">
            Use at least 8 characters.
          </p>
        </div>

        <Button
          type="submit"
          size="lg"
          className="h-9 w-full rounded-full font-medium"
          disabled={busy}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating account...
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>

      <div className="my-4 flex items-center gap-3">
        <span className="h-px flex-1 bg-border/80" />
        <span className="text-[11px] text-muted-foreground">or</span>
        <span className="h-px flex-1 bg-border/80" />
      </div>

      <Button
        type="button"
        variant="outline"
        size="lg"
        className="h-9 w-full rounded-full bg-background/70 font-medium"
        onClick={handleGoogleSignup}
        disabled={busy}
      >
        {isGoogleLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Redirecting...
          </>
        ) : (
          <>
            <svg
              className="mr-2 h-4 w-4"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                fill="currentColor"
                d="M21.35 11.1h-9.18v2.92h5.27c-.23 1.5-1.76 4.4-5.27 4.4-3.17 0-5.76-2.62-5.76-5.85s2.59-5.85 5.76-5.85c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.79 4.2 14.69 3.3 12.17 3.3 7.21 3.3 3.2 7.31 3.2 12.27s4.01 8.97 8.97 8.97c5.18 0 8.61-3.64 8.61-8.77 0-.59-.06-1.04-.14-1.37z"
              />
            </svg>
            Continue with Google
          </>
        )}
      </Button>

      <div className="mt-5 text-center text-xs text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/auth/signin"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </div>
    </div>
  );
}
