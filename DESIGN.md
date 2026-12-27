# Frame+ Design System & UI Guide

Use this guide whenever building or updating UI in **Frame+** so every new screen, component, and interaction stays visually and technically consistent with the existing design.

---

## 1. Visual Direction & Personality

- **Aesthetic**: Clean, calm, minimal studio workspace tailored for video review (uploads, stacked versions, frame-accurate comments).
- **Signature feel**: Soft alabaster-sage light canvas (`#f8f9f0`) and deep cinema slate dark canvas (`#1b2429`) paired with the **Frame+** electric lime brand accent (`#84e600` / `oklch(0.841 0.238 128.85)`) and cool sky (`#38bdf8`) for airy radial gradients.
- **Restraint first**:
  - Keep surfaces quiet and border-led; use ambient gradients softly as atmosphere (hero backdrop, empty states, closing CTA, thumbnail stages), **not** stamped onto every card.
  - Prefer open hairline layouts (`border-t border-border/60`) over rows of identical shadowed SaaS boxes.
  - Avoid cliché AI defaults: no purple/pink neon gradients, no warm cream + terracotta, no tracked ALL-CAPS eyebrow labels above every heading, no single colored/italic accent word inside headlines, and no `→` arrows appended to button text.

---

## 2. Color Tokens (`app/globals.css`)

Always reference semantic Tailwind classes (`bg-background`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-card`, `bg-primary`, etc.) instead of hardcoding colors, except inside the always-dark video review stage (`bg-stage`).

### Light Theme (`:root`)
| Token | Value | Role |
| --- | --- | --- |
| `--background` | `#f8f9f0` | Page canvas |
| `--foreground` | `#212c31` | Primary text / headings |
| `--card` / `--popover` | `#ffffff` | Elevated cards, dialogs, menus |
| `--primary` | `oklch(0.841 0.238 128.85)` | Primary CTAs, active states (~`#84e600`) |
| `--primary-foreground` | `#172024` | Text on primary buttons |
| `--secondary` | `#ecefe2` | Subtle secondary surfaces |
| `--muted` | `#eef0e4` | Soft fill / hover background |
| `--muted-foreground` | `#54646b` | Secondary copy, metadata |
| `--accent` | `#e5e9d9` | Subtle active highlights |
| `--border` | `#dadfcf` | Hairline rules & card borders |
| `--input` | `#d2d7c6` | Form input borders |
| `--ring` | `oklch(0.648 0.2 131.684)` | Focus rings |
| `--sidebar` | `#f1f3e6` | Workspace sidebar surface |
| `--stage` | `#141b1f` | Always-dark cinema video stage |

### Dark Theme (`.dark`)
| Token | Value | Role |
| --- | --- | --- |
| `--background` | `#1b2429` | Page canvas |
| `--foreground` | `#f4f6ed` | Primary text / headings |
| `--card` / `--popover` | `#222d33` | Elevated cards, dialogs, menus |
| `--primary` | `oklch(0.79 0.23 129.6)` | Primary CTAs, active states |
| `--primary-foreground` | `#141b1f` | Text on primary buttons |
| `--secondary` | `#28353c` | Subtle secondary surfaces |
| `--muted` | `#26333a` | Soft fill / hover background |
| `--muted-foreground` | `#9cb0b9` | Secondary copy, metadata |
| `--accent` | `#2c3a42` | Subtle active highlights |
| `--border` | `rgb(244 246 237 / 11%)` | Hairline rules & card borders |
| `--input` | `rgb(244 246 237 / 15%)` | Form input borders |
| `--ring` | `oklch(0.79 0.23 129.6)` | Focus rings |
| `--sidebar` | `#161e22` | Workspace sidebar surface |
| `--stage` | `#0f1518` | Always-dark cinema video stage |

### Status Tokens
| Token | Light | Dark | Usage |
| --- | --- | --- | --- |
| `--status-progress` | `#0284c7` | `#38bdf8` | In review / active progress |
| `--status-review` | `#d97706` | `#f59e0b` | Changes requested / awaiting review |
| `--status-approved` | `#16a34a` | `#4ade80` | Approved / locked |

### Ambient Gradient Tokens
| Token | Light | Dark |
| --- | --- | --- |
| `--gradient-lime` | `rgba(132, 230, 0, 0.22)` | `rgba(132, 230, 0, 0.14)` |
| `--gradient-sky` | `rgba(56, 189, 248, 0.2)` | `rgba(56, 189, 248, 0.15)` |
| `--gradient-teal` | `rgba(45, 212, 191, 0.16)` | `rgba(45, 212, 191, 0.1)` |

Dark mode is toggled via class (`.dark`) with `next-themes`. Users can click `<ThemeToggle />` or press `D` (outside typing targets). Always verify every new UI works cleanly in **both** light and dark themes.

---

## 3. Typography

Loaded once in `app/layout.tsx`:
- **Sans / Headings (`--font-sans` / `--font-heading`)**: `Inter` (via `--font-inter`)
- **Monospace (`--font-mono`)**: `Geist_Mono` (via `--font-geist-mono`)

### Usage Rules
- **Headlines**: Tight negative tracking (`tracking-[-0.035em]` on hero H1, `tracking-[-0.025em]` on section/page H2/H1), sentence case, `font-semibold`.
- **Body copy**: `leading-relaxed`, readable line lengths (`max-w-lg` to `max-w-2xl`), muted secondary color (`text-muted-foreground`).
- **Monospace (`font-mono tabular-nums`)**: Reserve strictly for **real tabular/technical data**—timecodes (`00:14:08`), frame rates (`24 fps`), numeric counts, step indices (`01`–`03`), and keyboard shortcuts (`<kbd>`). Do **not** use monospace for decorative labels.
- **Copy tone**: Plain, direct, sentence case, active verbs (`Create project`, `Sign in`, `Open workspace`, `Delete?`). No hype filler.

---

## 4. Gradients

Keep gradients soft, diffused, and rooted in lime + sky + teal:
- **Utility class**: `.fp-surface-gradient` applies the three-point radial lime/sky/teal wash (great for empty states, closing CTA bands, and showcase frames).
- **Hero / auth ambient orbs**: Soft blurred circles (`blur-3xl`, `pointer-events-none`, `aria-hidden="true"`) using `bg-[radial-gradient(circle,var(--gradient-lime),transparent_68%)]` and `--gradient-sky`.
- **Workspace page header accent**: Faint top-edge radial fade (`h-56` to `h-64`, `opacity-50` to `opacity-55`) behind the heading only.
- **Video timeline accent**: `bg-gradient-to-r from-[#84e600] to-sky-400` on the playhead progress bar.
- **Brand assets**:
  - `<BrandLogo className="h-6 | h-7" />` (`components/brand-logo.tsx`): renders `/logo.png` cropped tightly to its visible wordmark bounds (`2000×2000` PNG contains large vertical padding). Always use `<BrandLogo />` instead of raw `<img src="/logo.png" />`.
  - `/icon.png`: Frame+ square app icon.
  - `/auth-wave.png` (dark) & `/auth-wave-light.png` (light): fixed bottom wave artwork on `/auth/*` (`max-h-40 w-full object-cover object-top`).

---

## 5. Motion & Interaction System

Motion should feel **crisp, calm, and lightweight**—no heavy animation libraries are installed (`framer-motion` / `motion` are intentionally not used). Stick to pure CSS compositor-only properties (`transform`, `opacity`).

### Easing Tokens (`app/globals.css`)
```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);       /* UI entrances, press, transitions */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);   /* On-screen movement */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);    /* Drawers / sheets */
```

### Reusable CSS Motion Classes
| Class | Purpose | Behavior |
| --- | --- | --- |
| `.fp-orb-a` / `.fp-orb-b` | Ambient hero/auth gradient drift | Slow `translate3d` + subtle `scale` (20s / 24s alternate) |
| `.fp-enter` | First-load hero / auth entrance | Fade + `translate3d(0, 14px, 0)`, `560ms var(--ease-out)` (stagger `0`–`210ms`) |
| `.fp-stage-swap` | Version / view switch inside a container | Fade + `scale(0.985)` → `1`, `240ms var(--ease-out)` |
| `.fp-reveal` | Below-the-fold scroll reveal | Used via `<Reveal delayMs={...}>`; sets `data-visible="true"` via `IntersectionObserver` |
| `.fp-press` | Tactile button/icon press feedback | `active:scale(0.97)`, `150ms var(--ease-out)` |
| `.fp-hover-lift` | Subtle card lift (e.g. project & video cards) | `-2px` Y lift gated behind `@media (hover: hover) and (pointer: fine)` |
| `.fp-media-zoom` | Subtle thumbnail zoom inside `.group` cards | `scale(1.025)` gated behind `@media (hover: hover) and (pointer: fine)` |

### Hard Motion Rules
- **Never** use `transition: all` — list explicit properties (e.g. `transition-[background-color,border-color,color,transform]`).
- **Never** animate from `scale(0)` — start from `scale(0.95)`–`scale(0.985)` + `opacity: 0`.
- **Never** use `ease-in` on UI interactions.
- Keep UI interaction durations **under 300ms** (150ms press, 150–240ms state changes).
- Gate hover transforms behind `@media (hover: hover) and (pointer: fine)`.
- Always preserve the `@media (prefers-reduced-motion: reduce)` fallbacks (stops orb drift, switches entrances/reveals to gentle opacity-only fades).

---

## 6. Radii, Surfaces & Elevation

Consistent rounded geometry with airy hairline borders:
- **Buttons / CTAs / toggles / nav pills**: `rounded-full`
- **Inputs / textareas / icon boxes / alerts**: `rounded-xl` or `rounded-2xl`
- **Cards / dialogs / empty states / studio preview / showcase frames**: `rounded-3xl`
- **Sticky headers & frosted cards**: `bg-background/80 backdrop-blur-md` (or `bg-card/85 backdrop-blur-md` on auth cards), paired with `border-border/60`–`border-border/80`.
- **Shadows**: Avoid heavy drop shadows on small cards. Reserve soft tinted shadow solely for hero focal surfaces (e.g. `shadow-[0_28px_70px_-30px_rgba(20,27,31,0.55)]` on the dark review stage, `shadow-[0_24px_60px_-32px_rgba(20,27,31,0.28)]` on auth cards).

---

## 7. Key Files & Reusable Components

- `app/layout.tsx` — Root layout (fonts, metadata, `<ThemeProvider>`, single `<html>`/`<body>`).
- `app/globals.css` — Tailwind v4 `@theme inline` tokens, light/dark variables, gradient & motion classes.
- `components/brand-logo.tsx` — Cropped Frame+ wordmark component ensuring uniform heights without header overflow.
- `components/theme-toggle.tsx` — Accessible light/dark toggle button (`useSyncExternalStore`, zero hydration flash).
- `components/reveal.tsx` — Zero-rerender `IntersectionObserver` scroll-reveal wrapper (`<Reveal delayMs={65}>`).
- `components/marketing/site-header.tsx` — Sticky blurred navbar, auth-aware CTA, responsive mobile menu.
- `components/marketing/review-preview.tsx` — Interactive studio player preview (scrub bar, pins, `v1`/`v2`/`v3` switcher, play/pause, resolve & demo note input).
- `app/(marketing)/page.tsx` — Landing page (hero, interactive preview, open capabilities grid, 3-step sequence, workspace split, closing CTA, footer).
- `app/auth/layout.tsx` — Shared frosted auth shell with ambient orbs, minimal header, and bottom wave artwork.
- `app/auth/signin/page.tsx`, `app/auth/signup/page.tsx`, `app/auth/error/errorpage.tsx` — Auth flows preserving all Supabase actions.
- `components/sidebar-left.tsx` — Workspace sidebar with real Frame+ navigation, recent projects list, theme toggle, user initials, and working `signOut` action.
- `components/workspace/create-project-dialog.tsx` & `upload-video-dialog.tsx` — Matching frosted `rounded-3xl` modals with `bg-primary/15` icon badge, `h-9 rounded-xl` inputs, `text-xs font-medium` labels, compositor-only `scaleX` progress bar, and `rounded-full` pill footer buttons.
- `components/workspace/delete-project-button.tsx` & `delete-video-button.tsx` — Matching two-step inline confirmation buttons (`h-8 w-8 rounded-full` idle icon → soft `bg-destructive/15 border-destructive/30` `Delete?` pill + `X` cancel + 4s auto-reset).
- `app/(workspace)/layout.tsx`, `app/(workspace)/dashboard/page.tsx`, & `app/(workspace)/projects/[projectId]/page.tsx` — Unified workspace shell (`h-14` sticky header, `h-4 self-center` vertical separator, `max-w-6xl` canvas, inline `font-mono` stat counters, `rounded-3xl` card grid with `min-h-12` footers).

---

## 8. Implementation Conventions (Next.js 16 + Base UI + React 19)

1. **Single root `<html>`/`<body>`**: Never put `<html>`, `<body>`, or `<ThemeProvider>` inside nested route-group layouts (`(marketing)`, `(workspace)`, `auth`).
2. **Base UI `render` prop**: This project uses `@base-ui/react` (`shadcn` `base-rhea` style), **not** Radix UI. Use `render={<Link href="..." />}` on `<Button>`, `<SidebarMenuButton>`, and `<BreadcrumbLink>` instead of `asChild`.
3. **Tailwind v4 tokens**: Define theme tokens inside `@theme inline` in `app/globals.css`. Avoid `tailwind.config.*`.
4. **React 19 ESLint purity rules**:
   - Do **not** call `setState` synchronously inside `useEffect` (use `useSyncExternalStore` for client-only values like `mounted` or `window.location.search`, or update DOM attributes directly like `Reveal` does).
   - Do **not** call `Date.now()` directly inside a component render body (move it into a helper outside the component).
5. **Project workspace & video player stages**: When building out the real cut uploader and video player inside `app/(workspace)/projects/[projectId]/`, mirror the dark cinema stage aesthetics from `components/marketing/review-preview.tsx` (`bg-stage`, `rounded-3xl`, subtle `#84e600` active pins/playhead, `font-mono tabular-nums` timecodes, clean right-side frame notes rail).

---

## 9. Prompt Snippet for Gemini

Copy and paste this when asking Gemini to add or modify UI:

> Follow `DESIGN.md` strictly: keep the Frame+ minimal aesthetic (`#f8f9f0` light / `#1b2429` dark / `#141b1f` video stage / electric lime `#84e600` primary / soft sky `#38bdf8` gradient accents), semantic CSS tokens from `app/globals.css`, Inter + Geist Mono (`font-mono tabular-nums` only for timecodes, counts, and shortcuts), soft radial gradients (no neon/purple or shadowed SaaS card clutter), lightweight compositor-only CSS motion (`--ease-out`, `.fp-press`, `.fp-reveal`, `.fp-hover-lift`, reduced-motion safe, no `transition-all`), and Base UI `render={<Link />}` props instead of `asChild`. Never add nested `<html>`/`<body>` tags in route layouts and respect React 19 lint rules (no sync `setState` in `useEffect`, no `Date.now()` in render).
