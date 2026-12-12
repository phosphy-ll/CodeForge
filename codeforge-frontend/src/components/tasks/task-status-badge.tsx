type TaskStatusBadgeProps = {
  status: string;
};

const statusMap: Record<string, string> = {
  available: "bg-sheen/5 text-ink-secondary border-chrome/10",
  in_progress: "bg-special-fill/10 text-special border-special-line/20",
  submitted: "bg-highlight-fill/10 text-highlight border-highlight-line/20",
  verified: "bg-positive-fill/10 text-positive border-positive-line/20",
  failed: "bg-negative-fill/10 text-negative border-negative-line/20",
  needs_revision: "bg-warning-fill/10 text-warning border-warning-line/20",
  skipped: "bg-sheen/5 text-ink-quiet border-chrome/10",
  locked: "bg-sheen/5 text-ink-quiet border-chrome/10",
};

export default function TaskStatusBadge({ status }: TaskStatusBadgeProps) {
  const classes = statusMap[status] ?? "bg-sheen/5 text-ink-muted border-chrome/10";

  return (
    <span
      className={[
        "inline-flex items-center rounded-2xl border px-3 py-1 text-xs font-medium capitalize",
        classes,
      ].join(" ")}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}