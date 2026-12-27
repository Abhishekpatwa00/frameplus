import { cn } from "@/lib/utils";

interface BrandLogoProps {
  /** Height of the visible Frame+ wordmark (e.g. "h-6", "h-7", "h-8"). */
  className?: string;
}

/**
 * Renders public/logo.png cropped tightly to its visible wordmark bounds
 * (200,676)-(1884,1196) inside the 2000x2000 canvas so heights stay uniform
 * across headers, sidebars, auth screens, and footers.
 */
export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <span
      className={cn(
        "relative block aspect-[1684/520] h-7 w-auto shrink-0 select-none overflow-hidden",
        className
      )}
    >
      <img
        src="/logo.png"
        alt="Frame+"
        className="pointer-events-none absolute left-[-11.88%] top-[-130%] h-[384.62%] w-[118.76%] max-w-none"
      />
    </span>
  );
}
