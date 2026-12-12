"use client";

import { TaskCard as TaskCardType } from "@/lib/tasks";
import TaskStatusBadge from "@/components/tasks/task-status-badge";

type TaskCardProps = {
  task: TaskCardType;
  onOpen?: (task: TaskCardType) => void;
  onSkip?: (task: TaskCardType) => void;
};

export default function TaskCard({ task, onOpen, onSkip }: TaskCardProps) {
  return (
    <article className="rounded-3xl border border-chrome/10 bg-sheen/[0.03] p-5 transition-all duration-300 hover:border-special-line/20 hover:bg-sheen/[0.045]">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold text-ink-strong">{task.title}</h3>
            <TaskStatusBadge status={task.status} />
            <span className="rounded-2xl border border-chrome/10 bg-shade/20 px-3 py-1 text-xs text-ink-muted">
              {task.is_required ? "Required" : "Optional"}
            </span>
          </div>

          <p className="mt-3 line-clamp-3 text-sm leading-6 text-ink-muted">
            {task.description || "No description yet."}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <MetaBadge label="Difficulty" value={task.difficulty ? `${task.difficulty}/5` : "—"} />
          <MetaBadge
            label="Time"
            value={task.estimated_minutes ? `${task.estimated_minutes} min` : "—"}
          />
          <MetaBadge label="Reward" value={`${task.reward_points} pts`} />
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <InfoBox label="Attempts" value={`${task.attempts_used} used`} sub={`${task.attempts_left} left`} />
        <InfoBox label="Failed" value={String(task.failed_attempts)} sub="Rejected attempts" />
        <InfoBox
          label="Last result"
          value={task.last_submission_status ? task.last_submission_status.replaceAll("_", " ") : "No submissions"}
          sub={
            task.last_submission_score !== null
              ? `Score: ${task.last_submission_score}`
              : "No score yet"
          }
        />
        <InfoBox
          label="Verification"
          value={capitalize(task.verification_type)}
          sub={capitalize(task.task_type)}
        />
      </div>

      {task.unlock_condition_text ? (
        <div className="mt-4 rounded-2xl border border-warning-line/15 bg-warning-fill/5 px-4 py-3 text-sm text-warning">
          Locked reason: {task.unlock_condition_text}
        </div>
      ) : null}

      {task.last_submission_feedback ? (
        <div className="mt-4 rounded-2xl border border-chrome/10 bg-shade/20 px-4 py-3">
          <p className="text-xs uppercase tracking-[0.18em] text-ink-quiet">Latest feedback</p>
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-ink-muted">
            {task.last_submission_feedback}
          </p>
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          onClick={() => onOpen?.(task)}
          disabled={!task.can_submit}
          className={[
            "rounded-2xl px-4 py-3 text-sm font-semibold transition-all duration-300",
            task.can_submit
              ? "bg-special-fill/15 text-special ring-1 ring-special-line/20 hover:bg-special-fill/25 hover:text-ink-strong"
              : "cursor-not-allowed bg-sheen/5 text-ink-quiet ring-1 ring-chrome/5",
          ].join(" ")}
        >
          {task.status === "needs_revision" || task.status === "failed" ? "Retry task" : "Open task"}
        </button>

        {task.can_skip ? (
          <button
            onClick={() => onSkip?.(task)}
            className="rounded-2xl bg-sheen/5 px-4 py-3 text-sm font-semibold text-ink-muted ring-1 ring-chrome/10 transition-all duration-300 hover:bg-sheen/10 hover:text-ink-strong"
          >
            Skip
          </button>
        ) : null}

        {task.can_request_manual_review ? (
          <button
            className="rounded-2xl bg-shade/20 px-4 py-3 text-sm font-semibold text-ink-muted ring-1 ring-chrome/10 transition-all duration-300 hover:text-ink-strong"
          >
            Manual review
          </button>
        ) : null}
      </div>
    </article>
  );
}

function MetaBadge({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-chrome/10 bg-shade/20 px-3 py-2 text-sm">
      <span className="text-ink-quiet">{label}: </span>
      <span className="font-medium text-ink-secondary">{value}</span>
    </div>
  );
}

function InfoBox({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-2xl border border-chrome/10 bg-shade/20 px-4 py-3">
      <p className="text-xs text-ink-quiet">{label}</p>
      <p className="mt-2 text-sm font-medium capitalize text-ink-strong">{value}</p>
      <p className="mt-1 text-xs text-ink-quiet">{sub}</p>
    </div>
  );
}

function capitalize(value: string) {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}