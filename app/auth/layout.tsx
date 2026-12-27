import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-background">
      {/* Subtle ambient lime-sky gradient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="fp-orb-a absolute -left-24 -top-28 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,var(--gradient-lime),transparent_68%)] blur-3xl" />
        <div className="fp-orb-b absolute -right-24 top-8 h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,var(--gradient-sky),transparent_68%)] blur-3xl" />
      </div>

      {/* Minimal top bar */}
      <header className="relative z-20 flex h-16 shrink-0 items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Back to Frame+ home"
        >
          <img
            src="/logo.png"
            alt="Frame+"
            className="h-9 w-auto object-contain"
          />
        </Link>
        <ThemeToggle />
      </header>

      {/* Main auth form */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 pb-24 pt-6 sm:pb-28">
        <div className="fp-enter w-full max-w-sm">{children}</div>
      </main>

      {/* Bottom brand wave artwork */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-0 select-none overflow-hidden"
      >
        <img
          src="/auth-wave.png"
          alt=""
          className="hidden h-auto max-h-40 w-full object-cover object-top dark:block"
        />
        <img
          src="/auth-wave-light.png"
          alt=""
          className="block h-auto max-h-40 w-full object-cover object-top dark:hidden"
        />
      </div>
    </div>
  );
}
