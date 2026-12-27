import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage() {
  return (
    <div className="w-full rounded-3xl border border-border/80 bg-card/85 p-6 text-center shadow-[0_24px_60px_-32px_rgba(20,27,31,0.28)] backdrop-blur-md sm:p-7">
      <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-2xl bg-destructive/12 text-destructive">
        <AlertCircle className="size-5" />
      </div>
      <h1 className="text-lg font-semibold tracking-tight text-foreground">
        Authentication failed
      </h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        The sign-in link could not be verified. Please try again.
      </p>
      <div className="mt-5 flex justify-center gap-2">
        <Button
          size="lg"
          className="h-9 rounded-full px-5"
          render={<Link href="/auth/signin" />}
        >
          Back to sign in
        </Button>
      </div>
    </div>
  );
}
