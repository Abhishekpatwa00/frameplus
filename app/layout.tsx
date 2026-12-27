import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";

import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { cn } from "@/lib/utils";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: {
    default: "Frame+ — Frame-accurate video review",
    template: "%s · Frame+",
  },
  description:
    "Upload video cuts, stack versions, and collect clear frame-accurate review notes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "scroll-smooth antialiased",
        inter.variable,
        fontMono.variable,
        "font-sans"
      )}
    >
      <body className="min-h-dvh bg-background text-foreground selection:bg-primary/30 selection:text-foreground">
        <ThemeProvider>
          <div className="isolate min-h-dvh">{children}</div>
        </ThemeProvider>
      </body>
    </html>
  );
}
