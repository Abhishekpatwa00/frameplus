"use client";

import * as React from "react";
import {
  Check,
  Film,
  MessageSquare,
  Pause,
  Play,
  Send,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { cn } from "@/lib/utils";

type CutNote = {
  id: string;
  author: string;
  initials: string;
  timestamp: number; // seconds
  body: string;
  resolved: boolean;
  tone: "lime" | "sky" | "amber";
};

type CutVersion = {
  id: string;
  label: string;
  fileName: string;
  duration: number;
  status: string;
  statusColor: string;
  uploadedAt: string;
  sceneLabel: string;
  canvasStyle: string;
  notes: CutNote[];
};

const INITIAL_VERSIONS: CutVersion[] = [
  {
    id: "v3",
    label: "v3",
    fileName: "Launch_Film_v3_Color.mp4",
    duration: 84,
    status: "In review",
    statusColor: "bg-sky-400",
    uploadedAt: "2 hours ago",
    sceneLabel: "Scene 04 · Rooftop dusk wide",
    canvasStyle:
      "radial-gradient(60% 70% at 22% 28%, rgba(132, 230, 0, 0.34), transparent 68%), radial-gradient(65% 75% at 82% 72%, rgba(56, 189, 248, 0.36), transparent 66%), linear-gradient(145deg, #10191e 0%, #16242b 52%, #0e161a 100%)",
    notes: [
      {
        id: "n-31",
        author: "Maya Lin",
        initials: "ML",
        timestamp: 14,
        body: "Hold the wide shot 12 frames longer before the match cut.",
        resolved: false,
        tone: "lime",
      },
      {
        id: "n-32",
        author: "Devin Brooks",
        initials: "DB",
        timestamp: 38,
        body: "Shadows feel clean now. Slight warm lift on the jacket?",
        resolved: false,
        tone: "sky",
      },
      {
        id: "n-33",
        author: "Priya Nair",
        initials: "PN",
        timestamp: 64,
        body: "End-card tracking looks sharp on both desktop and mobile.",
        resolved: true,
        tone: "amber",
      },
    ],
  },
  {
    id: "v2",
    label: "v2",
    fileName: "Launch_Film_v2_Pacing.mp4",
    duration: 88,
    status: "Changes requested",
    statusColor: "bg-amber-400",
    uploadedAt: "Yesterday",
    sceneLabel: "Scene 02 · Studio table glide",
    canvasStyle:
      "radial-gradient(58% 68% at 75% 24%, rgba(251, 191, 36, 0.28), transparent 68%), radial-gradient(65% 70% at 18% 76%, rgba(56, 189, 248, 0.32), transparent 68%), linear-gradient(150deg, #141a1e 0%, #1b2830 55%, #11171b 100%)",
    notes: [
      {
        id: "n-21",
        author: "Devin Brooks",
        initials: "DB",
        timestamp: 21,
        body: "Trim the pause right before the music drop by half a second.",
        resolved: true,
        tone: "amber",
      },
      {
        id: "n-22",
        author: "Maya Lin",
        initials: "ML",
        timestamp: 52,
        body: "Swap B-roll shot here to the steadicam take from roll B.",
        resolved: true,
        tone: "lime",
      },
    ],
  },
  {
    id: "v1",
    label: "v1",
    fileName: "Launch_Film_v1_Assembly.mp4",
    duration: 96,
    status: "Archived",
    statusColor: "bg-slate-400",
    uploadedAt: "3 days ago",
    sceneLabel: "Rough assembly · Full timeline",
    canvasStyle:
      "radial-gradient(55% 65% at 30% 65%, rgba(45, 212, 191, 0.26), transparent 68%), radial-gradient(55% 65% at 76% 32%, rgba(148, 163, 184, 0.2), transparent 65%), linear-gradient(145deg, #13191d 0%, #192429 52%, #0f1519 100%)",
    notes: [
      {
        id: "n-11",
        author: "Priya Nair",
        initials: "PN",
        timestamp: 11,
        body: "Great opening rhythm. Ready to bring in the sound bed for v2.",
        resolved: true,
        tone: "sky",
      },
    ],
  },
];

function formatTimecode(totalSeconds: number) {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  const frames = Math.floor((clamped % 1) * 24);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}:${String(frames).padStart(2, "0")}`;
}

function formatShortTime(totalSeconds: number) {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

const PIN_TONE_CLASS: Record<CutNote["tone"], string> = {
  lime: "bg-[#84e600] text-[#141b1f]",
  sky: "bg-sky-400 text-[#0f172a]",
  amber: "bg-amber-400 text-[#1c1917]",
};

export function ReviewPreview() {
  const [versions, setVersions] = React.useState<CutVersion[]>(INITIAL_VERSIONS);
  const [activeVersionId, setActiveVersionId] = React.useState("v3");
  const [currentTime, setCurrentTime] = React.useState(14.3);
  const [playing, setPlaying] = React.useState(false);
  const [draft, setDraft] = React.useState("");
  const trackRef = React.useRef<HTMLDivElement | null>(null);

  const activeVersion =
    versions.find((v) => v.id === activeVersionId) ?? versions[0];
  const progressPct = Math.min(
    100,
    Math.max(0, (currentTime / activeVersion.duration) * 100)
  );

  React.useEffect(() => {
    if (!playing) return;
    let frameId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setCurrentTime((prev) => {
        const next = prev + dt;
        return next >= activeVersion.duration ? 0 : next;
      });
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [playing, activeVersion.duration]);

  function selectVersion(id: string) {
    const target = versions.find((v) => v.id === id);
    if (!target || id === activeVersionId) return;
    setActiveVersionId(id);
    setPlaying(false);
    setCurrentTime(target.notes[0]?.timestamp ?? 0);
  }

  function scrubTo(clientX: number) {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    setCurrentTime(ratio * activeVersion.duration);
  }

  function toggleResolved(noteId: string) {
    setVersions((prev) =>
      prev.map((version) =>
        version.id !== activeVersionId
          ? version
          : {
              ...version,
              notes: version.notes.map((note) =>
                note.id === noteId
                  ? { ...note, resolved: !note.resolved }
                  : note
              ),
            }
      )
    );
  }

  function handleAddNote(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;

    const newNote: CutNote = {
      id: `n-${Date.now()}`,
      author: "You",
      initials: "YO",
      timestamp: currentTime,
      body: trimmed,
      resolved: false,
      tone: "lime",
    };

    setVersions((prev) =>
      prev.map((version) =>
        version.id !== activeVersionId
          ? version
          : {
              ...version,
              notes: [...version.notes, newNote].sort(
                (a, b) => a.timestamp - b.timestamp
              ),
            }
      )
    );
    setDraft("");
  }

  const activeNote = activeVersion.notes.find(
    (note) => Math.abs(note.timestamp - currentTime) < 2.2
  );

  return (
    <div className="relative mx-auto w-full max-w-5xl">
      {/* Subtle aura directly under the studio stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-6 -bottom-8 top-10 rounded-[2.5rem] bg-[radial-gradient(60%_65%_at_25%_70%,var(--gradient-lime),transparent_70%),radial-gradient(55%_60%_at_80%_30%,var(--gradient-sky),transparent_72%)] opacity-80 blur-2xl"
      />

      <div className="relative overflow-hidden rounded-3xl border border-foreground/12 bg-stage text-[#f4f6ed] shadow-[0_28px_70px_-30px_rgba(20,27,31,0.55)]">
        {/* Top studio bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#84e600]/15 text-[#84e600]">
              <Film className="size-3.5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-[#f4f6ed] sm:text-sm">
                {activeVersion.fileName}
              </p>
              <p className="truncate text-[11px] text-[#9cb0b9]">
                {activeVersion.uploadedAt} · {activeVersion.status}
              </p>
            </div>
          </div>

          {/* Version stack selector */}
          <div
            role="tablist"
            aria-label="Cut versions"
            className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1"
          >
            {versions.map((version) => {
              const selected = version.id === activeVersionId;
              return (
                <button
                  key={version.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => selectVersion(version.id)}
                  className={cn(
                    "fp-press inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-[background-color,color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84e600]",
                    selected
                      ? "bg-[#84e600] text-[#141b1f]"
                      : "text-[#b6c6ce] hover:text-white"
                  )}
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      selected ? "bg-[#141b1f]" : version.statusColor
                    )}
                  />
                  {version.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main split stage: Player + Notes */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px]">
          {/* Video stage */}
          <div className="flex flex-col border-b border-white/10 lg:border-b-0 lg:border-r">
            <div
              key={activeVersion.id}
              style={{ backgroundImage: activeVersion.canvasStyle }}
              className="fp-stage-swap relative flex aspect-[16/9] w-full flex-col justify-between overflow-hidden p-5 sm:p-6"
            >
              {/* Subtle framing ticks */}
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-black/25 px-3 py-1 text-[11px] font-medium text-white/85 backdrop-blur-sm">
                  <span
                    className={cn("size-1.5 rounded-full", activeVersion.statusColor)}
                  />
                  {activeVersion.sceneLabel}
                </span>
                <span className="rounded-md border border-white/12 bg-black/25 px-2 py-0.5 font-mono text-[11px] tabular-nums text-white/75 backdrop-blur-sm">
                  24 fps
                </span>
              </div>

              {/* Minimal visual waveform silhouette */}
              <div
                aria-hidden="true"
                className="pointer-events-none flex h-16 items-end justify-center gap-1.5 opacity-70 sm:h-20"
              >
                {[
                  22, 42, 34, 58, 72, 46, 30, 64, 86, 52, 40, 74, 92, 60, 48,
                  32, 66, 78, 44, 28, 52, 68, 38, 24,
                ].map((height, index) => {
                  const barPct = (index / 23) * 100;
                  const passed = barPct <= progressPct;
                  return (
                    <span
                      key={index}
                      style={{ height: `${height}%` }}
                      className={cn(
                        "w-1 rounded-full transition-colors duration-200 sm:w-1.5",
                        passed ? "bg-[#84e600]" : "bg-white/22"
                      )}
                    />
                  );
                })}
              </div>

              {/* Bottom caption / active pinned note pill */}
              <div className="flex min-h-10 items-end justify-between gap-4">
                {activeNote ? (
                  <div className="flex max-w-md items-center gap-2.5 rounded-2xl border border-white/14 bg-black/45 px-3 py-2 text-xs text-white backdrop-blur-md">
                    <span
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold",
                        PIN_TONE_CLASS[activeNote.tone]
                      )}
                    >
                      {activeNote.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-white">
                        {activeNote.body}
                      </p>
                      <p className="font-mono text-[10px] tabular-nums text-white/65">
                        {activeNote.author} · {formatShortTime(activeNote.timestamp)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <span className="text-xs text-white/55">
                    Click a pin or scrub the timeline to inspect a frame note.
                  </span>
                )}
              </div>
            </div>

            {/* Timeline & transport bar */}
            <div className="flex flex-col gap-3 bg-[#10161a] px-4 py-3.5 sm:px-5">
              {/* Scrub track */}
              <div
                ref={trackRef}
                role="slider"
                tabIndex={0}
                aria-label="Preview timeline"
                aria-valuemin={0}
                aria-valuemax={activeVersion.duration}
                aria-valuenow={Math.round(currentTime)}
                onClick={(e) => scrubTo(e.clientX)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") {
                    setCurrentTime((t) =>
                      Math.min(activeVersion.duration, t + 2)
                    );
                  } else if (e.key === "ArrowLeft") {
                    setCurrentTime((t) => Math.max(0, t - 2));
                  } else if (e.key === " ") {
                    e.preventDefault();
                    setPlaying((p) => !p);
                  }
                }}
                className="group relative flex h-6 cursor-pointer items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84e600] rounded-sm"
              >
                <div className="relative h-1.5 w-full rounded-full bg-white/14">
                  <div
                    style={{ width: `${progressPct}%` }}
                    className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#84e600] to-sky-400"
                  />
                  {/* Note pins */}
                  {activeVersion.notes.map((note) => {
                    const leftPct = Math.min(
                      98,
                      Math.max(2, (note.timestamp / activeVersion.duration) * 100)
                    );
                    return (
                      <button
                        key={note.id}
                        type="button"
                        aria-label={`Jump to note by ${note.author} at ${formatShortTime(note.timestamp)}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setPlaying(false);
                          setCurrentTime(note.timestamp);
                        }}
                        style={{ left: `${leftPct}%` }}
                        className={cn(
                          "absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#10161a] transition-transform duration-150 hover:scale-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84e600]",
                          note.resolved ? "opacity-45" : "opacity-100",
                          PIN_TONE_CLASS[note.tone]
                        )}
                      />
                    );
                  })}
                  {/* Playhead thumb */}
                  <span
                    style={{ left: `${progressPct}%` }}
                    className="pointer-events-none absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-sm ring-2 ring-[#84e600]"
                  />
                </div>
              </div>

              {/* Transport controls */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Step back 5 seconds"
                    onClick={() => setCurrentTime((t) => Math.max(0, t - 5))}
                    className="fp-press inline-flex size-7 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <SkipBack className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={playing ? "Pause preview" : "Play preview"}
                    onClick={() => setPlaying((p) => !p)}
                    className="fp-press inline-flex size-8 items-center justify-center rounded-full bg-[#84e600] text-[#141b1f] transition-colors hover:bg-[#95f01a]"
                  >
                    {playing ? (
                      <Pause className="size-3.5" />
                    ) : (
                      <Play className="size-3.5 translate-x-[0.5px]" />
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label="Step forward 5 seconds"
                    onClick={() =>
                      setCurrentTime((t) =>
                        Math.min(activeVersion.duration, t + 5)
                      )
                    }
                    className="fp-press inline-flex size-7 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <SkipForward className="size-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                  <span className="text-white">{formatTimecode(currentTime)}</span>
                  <span className="text-white/35">/</span>
                  <span className="text-white/55">
                    {formatShortTime(activeVersion.duration)}:00
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right review notes panel */}
          <aside className="flex flex-col justify-between bg-[#131a1f]">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2 text-xs font-medium text-white">
                <MessageSquare className="size-3.5 text-[#84e600]" />
                <span>Frame notes</span>
              </div>
              <span className="font-mono text-[11px] tabular-nums text-[#9cb0b9]">
                {activeVersion.notes.filter((n) => !n.resolved).length} open
              </span>
            </div>

            <div className="flex max-h-[280px] flex-1 flex-col gap-2 overflow-y-auto p-3 lg:max-h-[340px]">
              {activeVersion.notes.map((note) => {
                const isNear = Math.abs(note.timestamp - currentTime) < 2.2;
                return (
                  <div
                    key={note.id}
                    className={cn(
                      "rounded-2xl border p-3 transition-[background-color,border-color,opacity] duration-150",
                      isNear
                        ? "border-[#84e600]/45 bg-[#84e600]/[0.07]"
                        : "border-white/8 bg-white/[0.025] hover:border-white/16",
                      note.resolved && "opacity-60"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPlaying(false);
                          setCurrentTime(note.timestamp);
                        }}
                        className="inline-flex items-center gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84e600] rounded-sm"
                      >
                        <span
                          className={cn(
                            "flex size-5 items-center justify-center rounded-full text-[9px] font-semibold",
                            PIN_TONE_CLASS[note.tone]
                          )}
                        >
                          {note.initials}
                        </span>
                        <span className="text-xs font-medium text-white">
                          {note.author}
                        </span>
                        <span className="rounded bg-white/8 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-[#84e600]">
                          {formatShortTime(note.timestamp)}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleResolved(note.id)}
                        aria-label={
                          note.resolved
                            ? "Reopen note"
                            : "Mark note as resolved"
                        }
                        className={cn(
                          "fp-press inline-flex size-6 items-center justify-center rounded-full border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84e600]",
                          note.resolved
                            ? "border-[#84e600]/50 bg-[#84e600] text-[#141b1f]"
                            : "border-white/15 text-white/50 hover:border-white/35 hover:text-white"
                        )}
                      >
                        <Check className="size-3" />
                      </button>
                    </div>
                    <p
                      className={cn(
                        "mt-2 text-xs leading-relaxed text-[#d4dfe5]",
                        note.resolved && "line-through decoration-white/30"
                      )}
                    >
                      {note.body}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Interactive add note box */}
            <form
              onSubmit={handleAddNote}
              className="border-t border-white/10 p-3"
            >
              <label htmlFor="preview-note-input" className="sr-only">
                Add a demo frame note at {formatShortTime(currentTime)}
              </label>
              <div className="flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] py-1 pl-3 pr-1 transition-colors focus-within:border-[#84e600]/55">
                <input
                  id="preview-note-input"
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Note at ${formatShortTime(currentTime)}...`}
                  className="min-w-0 flex-1 bg-transparent text-xs text-white placeholder:text-[#7c929d] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Pin demo note"
                  disabled={!draft.trim()}
                  className="fp-press inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-[#84e600] text-[#141b1f] transition-opacity disabled:opacity-35"
                >
                  <Send className="size-3" />
                </button>
              </div>
            </form>
          </aside>
        </div>
      </div>
    </div>
  );
}
