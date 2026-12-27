export function formatDuration(seconds: number | null) {
  if (seconds == null || isNaN(seconds) || seconds < 0) {
      return "--:--";
  }

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  const formattedMins = String(mins).padStart(2, "0");
    const formattedSecs = String(secs).padStart(2, "0");

    return `${formattedMins}:${formattedSecs}`;
  }

  export type VideoStatus = "in_progress" | "needs_review" | "approved";

  export const STATUS_CONFIG: Record<
    VideoStatus,
    { label: string; color: string }
  > = {
    in_progress: {
      label: "In progress",
      color: "var(--status-progress)",
    },
    needs_review: {
      label: "Needs review",
      color: "var(--status-review)",
    },
    approved: {
      label: "Approved",
      color: "var(--status-approved)",
    },
  };
