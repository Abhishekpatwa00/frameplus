import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  FolderKanban,
  Layers,
  Link2,
  UploadCloud,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/marketing/site-header";
import { ReviewPreview } from "@/components/marketing/review-preview";
import { Reveal } from "@/components/reveal";
import { createClient } from "@/lib/supabase/server";

const CAPABILITIES = [
  {
    icon: Clock,
    title: "Frame-accurate notes",
    description:
      "Every comment anchors directly to its exact timecode so editors never guess which shot a note means.",
  },
  {
    icon: Layers,
    title: "Stacked cut versions",
    description:
      "Keep v1, v2, and the final color pass in one stack with their open notes and status right beside each cut.",
  },
  {
    icon: Link2,
    title: "One calm review link",
    description:
      "Share progress cleanly across editors, producers, and clients instead of scattering timestamps in chat threads.",
  },
];

const WORKFLOW_STEPS = [
  {
    number: "01",
    icon: UploadCloud,
    title: "Create a project & drop a cut",
    description:
      "Organize work by client or campaign and upload your latest draft directly into its project space.",
  },
  {
    number: "02",
    icon: Clock,
    title: "Collect pinned feedback",
    description:
      "Reviewers scrub the timeline, pin concise notes to the frame, and resolve threads as changes land.",
  },
  {
    number: "03",
    icon: CheckCircle2,
    title: "Stack the revision & lock",
    description:
      "Upload the next cut to the same project, compare feedback history, and sign off with confidence.",
  },
];

const SHORTCUTS = [
  { keys: ["Space"], label: "Play or pause" },
  { keys: ["←", "→"], label: "Nudge playhead" },
  { keys: ["D"], label: "Switch theme" },
];

export default async function LandingPage() {
  let isAuthenticated = false;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isAuthenticated = Boolean(user);
  } catch {
    isAuthenticated = false;
  }

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-background">
      <SiteHeader isAuthenticated={isAuthenticated} />

      <main className="flex-1">
        {/* Hero Section with soft ambient lime-sky gradient wash */}
        <section className="relative pb-20 pt-14 sm:pb-28 sm:pt-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-24 bottom-0 overflow-hidden"
          >
            <div className="fp-orb-a absolute left-[8%] top-0 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,var(--gradient-lime),transparent_68%)] blur-3xl" />
            <div className="fp-orb-b absolute right-[6%] top-12 h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,var(--gradient-sky),transparent_68%)] blur-3xl" />
            <div className="absolute left-1/2 top-64 h-[380px] w-[620px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,var(--gradient-teal),transparent_72%)] blur-3xl" />
          </div>

          <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h1
                className="fp-enter text-4xl font-semibold tracking-[-0.035em] text-foreground sm:text-6xl sm:leading-[1.06]"
                style={{ animationDelay: "0ms" }}
              >
                Review every cut, down to the exact frame.
              </h1>

              <p
                className="fp-enter mx-auto mt-5 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg"
                style={{ animationDelay: "70ms" }}
              >
                A quiet workspace for video teams to upload cuts, stack
                versions, and turn scattered feedback into clear frame notes.
              </p>

              <div
                className="fp-enter mt-8 flex flex-wrap items-center justify-center gap-3"
                style={{ animationDelay: "130ms" }}
              >
                {isAuthenticated ? (
                  <Button
                    size="lg"
                    className="h-10 rounded-full px-6 text-sm font-medium shadow-sm"
                    render={<Link href="/dashboard" />}
                  >
                    Open workspace
                  </Button>
                ) : (
                  <>
                    <Button
                      size="lg"
                      className="h-10 rounded-full px-6 text-sm font-medium shadow-sm"
                      render={<Link href="/auth/signup" />}
                    >
                      Start reviewing free
                    </Button>
                    <Button
                      variant="outline"
                      size="lg"
                      className="h-10 rounded-full bg-background/70 px-6 text-sm font-medium backdrop-blur-sm"
                      render={<Link href="/auth/signin" />}
                    >
                      Sign in
                    </Button>
                  </>
                )}
              </div>
            </div>

            {/* Signature interactive studio preview */}
            <div
              id="preview"
              className="fp-enter mt-14 scroll-mt-24 sm:mt-16"
              style={{ animationDelay: "210ms" }}
            >
              <ReviewPreview />
            </div>
          </div>
        </section>

        {/* Open hairline capabilities grid */}
        <section
          id="features"
          className="scroll-mt-20 border-t border-border/60 py-20 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal className="max-w-xl">
              <h2 className="text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-3xl">
                Built to keep the edit moving.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                No cluttered dashboards or noisy threads—just the essentials
                your cut needs between rough draft and final sign-off.
              </p>
            </Reveal>

            <div className="mt-12 grid grid-cols-1 gap-10 border-t border-border/60 pt-10 md:grid-cols-3 md:gap-8">
              {CAPABILITIES.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Reveal
                    key={item.title}
                    delayMs={idx * 65}
                    className="flex flex-col gap-3"
                  >
                    <div className="flex size-9 items-center justify-center rounded-xl border border-border/80 bg-card/80 text-foreground">
                      <Icon className="size-4" />
                    </div>
                    <h3 className="text-base font-semibold tracking-tight text-foreground">
                      {item.title}
                    </h3>
                    <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Real 3-step sequence */}
        <section
          id="workflow"
          className="scroll-mt-20 border-t border-border/60 py-20 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-lg">
                <h2 className="text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-3xl">
                  From rough assembly to picture lock.
                </h2>
              </div>
              <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
                A predictable three-step rhythm for every video in production.
              </p>
            </Reveal>

            <div className="relative mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
              {WORKFLOW_STEPS.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <Reveal
                    key={step.number}
                    delayMs={idx * 70}
                    className="relative flex flex-col gap-4 border-t border-border/80 pt-6"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs tabular-nums text-muted-foreground">
                        {step.number}
                      </span>
                      <Icon className="size-4 text-muted-foreground" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-base font-semibold tracking-tight text-foreground">
                        {step.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Split workspace overview */}
        <section className="border-t border-border/60 py-20 sm:py-24">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.08fr]">
            <Reveal className="space-y-6">
              <div className="space-y-3">
                <h2 className="text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-3xl">
                  Organized projects without the noise.
                </h2>
                <p className="max-w-md text-base leading-relaxed text-muted-foreground">
                  Every campaign lives inside a clean project space with fast
                  navigation, light and dark modes, and zero visual clutter so
                  your footage stays the focus.
                </p>
              </div>

              <div className="flex flex-col gap-2.5 border-t border-border/60 pt-5">
                {SHORTCUTS.map((shortcut) => (
                  <div
                    key={shortcut.label}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-muted-foreground">
                      {shortcut.label}
                    </span>
                    <span className="flex items-center gap-1">
                      {shortcut.keys.map((key) => (
                        <kbd
                          key={key}
                          className="rounded-md border border-border bg-card px-2 py-0.5 font-mono text-[11px] font-medium text-foreground"
                        >
                          {key}
                        </kbd>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delayMs={80}>
              <div className="fp-surface-gradient overflow-hidden rounded-3xl border border-border/80 bg-card/70 p-5 sm:p-7">
                <div className="space-y-3 rounded-2xl border border-border/70 bg-background/90 p-4 backdrop-blur-sm">
                  <div className="flex items-center justify-between border-b border-border/60 pb-3">
                    <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                      <FolderKanban className="size-4 text-muted-foreground" />
                      <span>Active projects</span>
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                      3 cuts
                    </span>
                  </div>

                  {[
                    {
                      name: "Autumn Launch Film",
                      meta: "v3 · 2 open notes",
                      dot: "bg-sky-500",
                    },
                    {
                      name: "Product Teaser 30s",
                      meta: "v2 · Ready to lock",
                      dot: "bg-[#84e600]",
                    },
                    {
                      name: "Founder Story Cut",
                      meta: "v1 · Awaiting review",
                      dot: "bg-amber-500",
                    },
                  ].map((project) => (
                    <div
                      key={project.name}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border/50 bg-card/80 px-3.5 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`size-2 shrink-0 rounded-full ${project.dot}`}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">
                            {project.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {project.meta}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                        24 fps
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Closing CTA with soft radial gradient */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal>
              <div className="fp-surface-gradient relative overflow-hidden rounded-3xl border border-border/80 bg-card/60 px-6 py-14 text-center sm:px-12 sm:py-16">
                <h2 className="mx-auto max-w-lg text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
                  Ready for your next cut?
                </h2>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Set up your Frame+ workspace in under a minute and keep every
                  revision clear from day one.
                </p>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <Button
                    size="lg"
                    className="h-10 rounded-full px-6 text-sm font-medium"
                    render={
                      <Link href={isAuthenticated ? "/dashboard" : "/auth/signup"} />
                    }
                  >
                    {isAuthenticated ? "Go to dashboard" : "Create free workspace"}
                  </Button>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-border/60 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Frame+"
              className="h-7 w-auto object-contain"
            />
            <span className="text-xs text-muted-foreground">
              Frame-accurate video review
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-muted-foreground">
            <a
              href="#preview"
              className="transition-colors hover:text-foreground"
            >
              Preview
            </a>
            <a
              href="#features"
              className="transition-colors hover:text-foreground"
            >
              Features
            </a>
            <Link
              href="/auth/signin"
              className="transition-colors hover:text-foreground"
            >
              Sign in
            </Link>
            <Link
              href="/auth/signup"
              className="transition-colors hover:text-foreground"
            >
              Sign up
            </Link>
            <span className="hidden sm:inline">
              Press{" "}
              <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                D
              </kbd>{" "}
              for theme
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
