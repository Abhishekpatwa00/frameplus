"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  Check,
  CheckCircle2,
  Clock,
  CornerDownRight,
  MessageSquare,
  SendHorizontal,
  Trash2,
  X,
} from "lucide-react";
import {
  createComment,
  deleteComment,
  toggleResolveComment,
} from "@/app/(workspace)/projects/[projectId]/videos/[videoId]/actions";
import {
  formatTimestampMs,
  getAuthorDisplayName,
  secondsToFrame,
  type ReviewComment,
} from "@/lib/review";

type FilterMode = "all" | "open" | "resolved";

type CommentPanelProps = {
  projectId: string;
  videoId: string;
  versionId: string;
  fps: number | null;
  currentTime: number;
  comments: ReviewComment[];
  activeCommentIds: string[];
  scrollTrigger: number;
  onSeek: (seconds: number, commentIds: string[]) => void;
  onPauseVideo: () => void;
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function CommentPanel({
  projectId,
  videoId,
  versionId,
  fps,
  currentTime,
  comments,
  activeCommentIds,
  scrollTrigger,
  onSeek,
  onPauseVideo,
}: CommentPanelProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [filter, setFilter] = useState<FilterMode>("all");
  const [body, setBody] = useState("");
  const [pinTimestamp, setPinTimestamp] = useState(true);
  const [replyingTo, setReplyingTo] = useState<ReviewComment | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Split flat comments array into top-level threads + chronological replies map
  const { topLevelComments, repliesByParent } = useMemo(() => {
    const parents: ReviewComment[] = [];
    const replyMap = new Map<string, ReviewComment[]>();

    for (const comment of comments) {
      if (comment.parent_id) {
        const list = replyMap.get(comment.parent_id) ?? [];
        list.push(comment);
        replyMap.set(comment.parent_id, list);
      } else {
        parents.push(comment);
      }
    }

    for (const list of replyMap.values()) {
      list.sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
    }

    return { topLevelComments: parents, repliesByParent: replyMap };
  }, [comments]);

  const [prevScrollTrigger, setPrevScrollTrigger] = useState(scrollTrigger);

    // If the clicked timeline pin is hidden by the active filter, switch to "all" before paint
    if (scrollTrigger !== prevScrollTrigger) {
      setPrevScrollTrigger(scrollTrigger);
      if (activeCommentIds.length > 0) {
        const selected = topLevelComments.filter((c) =>
          activeCommentIds.includes(c.id)
        );
        const anyHidden = selected.some(
          (c) =>
            (filter === "open" && c.is_resolved) ||
            (filter === "resolved" && !c.is_resolved)
        );
        if (anyHidden) {
          setFilter("all");
        }
      }
    }

    useEffect(() => {
      if (activeCommentIds.length === 0 || scrollTrigger === 0) return;

      const el = document.getElementById(`comment-${activeCommentIds[0]}`);
      el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, [activeCommentIds, scrollTrigger]);


  const openCount = topLevelComments.filter((c) => !c.is_resolved).length;
  const resolvedCount = topLevelComments.length - openCount;

  const visibleThreads = topLevelComments.filter((c) => {
    if (filter === "open") return !c.is_resolved;
    if (filter === "resolved") return c.is_resolved;
    return true;
  });

  const currentMs = Math.max(0, Math.round(currentTime * 1000));

  function startReply(parent: ReviewComment) {
    setReplyingTo(parent);
    setError(null);
    onPauseVideo();
    textareaRef.current?.focus();
  }

  async function submitComment() {
    const trimmed = body.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    setError(null);

    const isReply = Boolean(replyingTo);

    const result = await createComment({
      projectId,
      videoId,
      versionId,
      body: trimmed,
      timestampMs: !isReply && pinTimestamp ? currentMs : null,
      frameNumber:
        !isReply && pinTimestamp ? secondsToFrame(currentTime, fps) : null,
      parentId: replyingTo?.id ?? null,
    });

    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setBody("");
    setReplyingTo(null);
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    void submitComment();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      void submitComment();
    } else if (e.key === "Escape" && replyingTo) {
      e.preventDefault();
      setReplyingTo(null);
    }
  }

  async function handleToggleResolve(comment: ReviewComment) {
    if (busyId) return;
    setBusyId(comment.id);
    setError(null);

    const result = await toggleResolveComment({
      projectId,
      videoId,
      commentId: comment.id,
      nextResolved: !comment.is_resolved,
    });

    setBusyId(null);
    if (result.error) setError(result.error);
  }

  async function handleDelete(commentId: string) {
    if (confirmDeleteId !== commentId) {
      setConfirmDeleteId(commentId);
      return;
    }

    setBusyId(commentId);
    setError(null);

    const result = await deleteComment({
      projectId,
      videoId,
      commentId,
    });

    setBusyId(null);
    setConfirmDeleteId(null);

    if (result.error) {
      setError(result.error);
      return;
    }

    if (replyingTo?.id === commentId) {
      setReplyingTo(null);
    }
  }

  return (
    <aside className="flex h-96 w-full shrink-0 flex-col border-t border-border/60 bg-background lg:h-auto lg:w-96 lg:border-l lg:border-t-0">
      {/* Header + Filter Pills */}
      <div className="flex items-center justify-between gap-2 border-b border-border/60 px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-foreground">Comments</h2>
          <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
            {topLevelComments.length}
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-full bg-muted/70 p-0.5 text-xs">
          {(
            [
              ["all", "All"],
              ["open", `Open (${openCount})`],
              ["resolved", `Done (${resolvedCount})`],
            ] as const
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => setFilter(mode)}
              className={`rounded-full px-2.5 py-1 transition-colors ${
                filter === mode
                  ? "bg-background font-medium text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Thread List */}
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
        {visibleThreads.length === 0 ? (

          <div className="flex h-full flex-col items-center justify-center gap-2 px-6 py-10 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-border/70 bg-muted/50 text-muted-foreground">
              <MessageSquare className="h-4 w-4" />
            </div>
            <p className="text-sm font-medium text-foreground">
              {topLevelComments.length === 0
                ? "No review notes yet"
                : `No ${filter} comments`}
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {topLevelComments.length === 0
                ? "Pause on any frame and leave a timestamped note below."
                : "Switch filters above to view other notes on this cut."}
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
          {visibleThreads.map((comment) => {
            const isActive = activeCommentIds.includes(comment.id);
            const authorName = getAuthorDisplayName(comment);
            const replies = repliesByParent.get(comment.id) ?? [];
            const isReplyTarget = replyingTo?.id === comment.id;
            const isBusy = busyId === comment.id;


              return (
                <li
                  key={comment.id}
                  id={`comment-${comment.id}`}
                  className={`scroll-mt-3 rounded-2xl border p-3 transition-colors ${
                    isReplyTarget
                      ? "border-foreground/45 bg-muted/35"
                      : isActive
                        ? "border-primary/70 bg-primary/5"
                        : "border-border/70 bg-card/70 hover:border-foreground/20"
                  } ${comment.is_resolved ? "opacity-65" : ""}`}
                >
                  {/* Top Row: Author + Actions */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-[10px] font-semibold text-foreground">
                        {getInitials(authorName)}
                      </span>
                      <span className="truncate text-xs font-medium text-foreground">
                        {authorName}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggleResolve(comment)}
                        title={
                          comment.is_resolved
                            ? "Mark as unresolved"
                            : "Resolve comment"
                        }
                        className={`rounded-lg p-1 transition-colors ${
                          comment.is_resolved
                            ? "text-emerald-600 hover:bg-emerald-500/10"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        }`}
                      >
                        {comment.is_resolved ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <Check className="h-3.5 w-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDelete(comment.id)}
                        onBlur={() => {
                          if (confirmDeleteId === comment.id) {
                            setConfirmDeleteId(null);
                          }
                        }}
                        title="Delete comment"
                        className={`rounded-lg px-1.5 py-1 text-[11px] transition-colors ${
                          confirmDeleteId === comment.id
                            ? "bg-destructive/15 font-medium text-destructive"
                            : "text-muted-foreground hover:bg-muted hover:text-destructive"
                        }`}
                      >
                        {confirmDeleteId === comment.id ? (
                          "Delete?"
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Timestamp Pill */}
                  {/* Timestamp Pill */}
                  {comment.timestamp_ms !== null && (
                    <button
                      type="button"
                      onClick={() =>
                        onSeek(comment.timestamp_ms! / 1000, [comment.id])
                      }
                      className="mt-2 inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-foreground transition-colors hover:bg-primary/25"
                    >
                      <Clock className="h-3 w-3" />
                      {formatTimestampMs(comment.timestamp_ms)}
                    </button>
                  )}

                  {/* Parent Body */}
                  <p
                    className={`mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground ${
                      comment.is_resolved ? "line-through" : ""
                    }`}
                  >
                    {comment.body}
                  </p>

                  {/* Reply Trigger Row */}
                  <div className="mt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => startReply(comment)}
                      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <CornerDownRight className="h-3 w-3" />
                      Reply
                      {replies.length > 0 && (
                        <span className="font-mono text-[10px] opacity-80">
                          ({replies.length})
                        </span>
                      )}
                    </button>
                  </div>

                  {/* Nested Replies */}
                  {replies.length > 0 && (
                    <ul className="mt-2.5 space-y-2 border-l-2 border-border/70 pl-3">
                      {replies.map((reply) => {
                        const replyAuthor = getAuthorDisplayName(reply);
                        const isReplyBusy = busyId === reply.id;

                        return (
                          <li key={reply.id} className="space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-1.5">
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-[9px] font-semibold text-foreground">
                                  {getInitials(replyAuthor)}
                                </span>
                                <span className="truncate text-xs font-medium text-foreground">
                                  {replyAuthor}
                                </span>
                              </div>

                              <button
                                type="button"
                                disabled={isReplyBusy}
                                onClick={() => void handleDelete(reply.id)}
                                onBlur={() => {
                                  if (confirmDeleteId === reply.id) {
                                    setConfirmDeleteId(null);
                                  }
                                }}
                                title="Delete reply"
                                className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] transition-colors ${
                                  confirmDeleteId === reply.id
                                    ? "bg-destructive/15 font-medium text-destructive"
                                    : "text-muted-foreground hover:bg-muted hover:text-destructive"
                                }`}
                              >
                                {confirmDeleteId === reply.id ? (
                                  "Delete?"
                                ) : (
                                  <Trash2 className="h-3 w-3" />
                                )}
                              </button>
                            </div>

                            <p className="whitespace-pre-wrap break-words pl-6.5 text-xs leading-relaxed text-foreground/90">
                              {reply.body}
                            </p>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Bottom Composer */}
      <form
        onSubmit={handleFormSubmit}
        className="border-t border-border/60 bg-card/50 p-3"
      >
        {error && (
          <p className="mb-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-1.5 text-xs text-destructive">
            {error}
          </p>
        )}

        {/* Active Reply Tag Banner */}
        {replyingTo && (
          <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-border/75 bg-muted/60 px-2.5 py-1.5 text-xs">
            <div className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
              <CornerDownRight className="h-3.5 w-3.5 shrink-0 text-foreground" />
              <span className="truncate">
                Replying to{" "}
                <span className="font-medium text-foreground">
                  {getAuthorDisplayName(replyingTo)}
                </span>
              </span>
              {replyingTo.timestamp_ms !== null && (
                <span className="shrink-0 rounded-full bg-background px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-foreground">
                  {formatTimestampMs(replyingTo.timestamp_ms)}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setReplyingTo(null)}
              aria-label="Cancel reply"
              className="shrink-0 rounded-md p-0.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <textarea
          ref={textareaRef}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onFocus={onPauseVideo}
          onKeyDown={handleKeyDown}
          rows={2}
          maxLength={2000}
          placeholder={
            replyingTo
              ? `Reply to ${getAuthorDisplayName(replyingTo)}...`
              : "Leave a frame-accurate note..."
          }
          className="w-full resize-none rounded-2xl border border-border/75 bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground/40 focus:outline-none"
        />

        <div className="mt-2 flex items-center justify-between gap-2">
          {replyingTo ? (
            <span className="text-[11px] text-muted-foreground">
              Press Esc to cancel
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setPinTimestamp((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-xs tabular-nums transition-colors ${
                pinTimestamp
                  ? "border-primary/50 bg-primary/15 text-foreground"
                  : "border-border/70 bg-muted/40 text-muted-foreground"
              }`}
            >
              <Clock className="h-3 w-3" />
              {pinTimestamp ? formatTimestampMs(currentMs) : "No timestamp"}
            </button>
          )}

          <button
            type="submit"
            disabled={submitting || body.trim().length === 0}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <SendHorizontal className="h-3.5 w-3.5" />
            {submitting ? "Posting..." : replyingTo ? "Reply" : "Post"}
          </button>
        </div>
      </form>
    </aside>
  );
}
