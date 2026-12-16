"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login, loginWithGoogle, resetPassword } from "../actions";

function isNextRedirect(err: unknown): boolean {
  if (typeof err !== "object" || err === null) return false;
  const digest = (err as { digest?: unknown }).digest;
  return typeof digest === "string" && digest.startsWith("NEXT_REDIRECT");
}

export default function SignInPage() {
  const [forgetMode, setForgetMode] = useState(false);
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [nextUrl, setNextUrl] = useState("/dashboard");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const next = params.get("next");
    const urlError = params.get("error");
    const message = params.get("message");

    // Block external URLs to prevent open-redirect attacks
    if (next && next.startsWith("/") && !next.startsWith("//")) {
      setNextUrl(next);
    }
    if (urlError) setError(urlError);
    if (message) setNotice(message);
  }, []);

  function toggleForgetMode(enable: boolean) {
    setForgetMode(enable);
    setError(null);
    setNotice(null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setIsLoading(true);

    const form = new FormData(e.currentTarget);

    try {
      if (forgetMode) {
        const result = await resetPassword(form);
        if (result?.error) {
          setError(result.error);
        } else {
          setNotice(
            result?.message ??
              "If an account exists for that email, a password reset link has been sent."
          );
        }
        setIsLoading(false);
        return;
      }

      form.set("next", nextUrl);
      const result = await login(form);
      if (result?.error) {
        setError(result.error);
        setIsLoading(false);
      }
    } catch (err) {
      if (isNextRedirect(err)) return;
      setError("Something went wrong. Please try again.");
      setIsLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError(null);
    setNotice(null);
    setIsGoogleLoading(true);

    try {
      const result = await loginWithGoogle(nextUrl);
      if (result?.error) {
        setError(result.error);
        setIsGoogleLoading(false);
      }
    } catch (err) {
      if (isNextRedirect(err)) return;
      setError("Could not start Google sign-in. Please try again.");
      setIsGoogleLoading(false);
    }
  }

  const busy = isLoading || isGoogleLoading;

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div>
        <img
          src="/logo.png"
          alt="FrameNote logo"
          className="w-[160px] h-16 object-cover"
        />
      </div>

      <div className="w-full flex justify-center">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>
              {forgetMode ? "Reset your password" : "Login to your account"}
            </CardTitle>
            <CardDescription>
              {forgetMode
                ? "Enter your email and we'll send you a reset link"
                : "Enter your email below to login to your account"}
            </CardDescription>
            <CardAction>
              {forgetMode ? (
                <Button
                  type="button"
                  variant="link"
                  onClick={() => toggleForgetMode(false)}
                  disabled={busy}
                >
                  Back to Login
                </Button>
              ) : (
                <Button variant="link" render={<a href="/auth/signup" />}>
                  Sign Up
                </Button>
              )}
            </CardAction>
          </CardHeader>

          <CardContent>
            {notice && (
              <div
                role="status"
                className="mb-4 rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-foreground"
              >
                {notice}
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {error}
              </div>
            )}

            <form id="login-form" onSubmit={handleSubmit}>
              <div className="flex flex-col gap-5">
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="m@example.com"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={busy}
                    required
                  />
                </div>

                {!forgetMode && (
                  <div className="grid gap-2">
                    <div className="flex items-center">
                      <Label htmlFor="password">Password</Label>
                      <button
                        type="button"
                        onClick={() => toggleForgetMode(true)}
                        disabled={busy}
                        className="ml-auto inline-block text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                      >
                        Forgot your password?
                      </button>
                    </div>
                    <div className="relative">
                      <Input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        className="pr-10"
                        disabled={busy}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        disabled={busy}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </form>
          </CardContent>

          <CardFooter className="flex-col gap-2">
            <Button
              type="submit"
              form="login-form"
              className="w-full"
              disabled={busy}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {forgetMode ? "Sending link..." : "Signing in..."}
                </>
              ) : forgetMode ? (
                "Send Reset Link"
              ) : (
                "Login"
              )}
            </Button>

            {!forgetMode && (
              <>
                <div className="relative my-1 flex w-full items-center">
                  <span className="w-full border-t border-border" />
                  <span className="px-2 text-xs uppercase text-muted-foreground">
                    or
                  </span>
                  <span className="w-full border-t border-border" />
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={handleGoogleLogin}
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
                      Login with Google
                    </>
                  )}
                </Button>
              </>
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
