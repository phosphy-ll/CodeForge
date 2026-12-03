export type EvidenceStrategy = "github" | "automated_tests" | "manual";
export type EvidenceState = "evidence_found" | "not_found" | "invalid_evidence" | "requires_review";

export type EvidenceRequest = {
  strategy: EvidenceStrategy;
  submission_link?: string;
  workflow_run_id?: number;
};

export type EvidenceResult = {
  strategy: EvidenceStrategy;
  state: EvidenceState;
  message: string;
  evidence_confirmed: boolean;
  details: Record<string, unknown>;
  task_verified: false;
  grading_state: "not_graded";
  score: null;
  points_awarded: 0;
};

// A real public commit and the successful Week 12 Actions run for that commit.
export const DEMO_COMMIT = "https://github.com/phosphy-ll/CodeForge/commit/cdd58de07bf5638142186528eaba35b7972c8800";
export const DEMO_RUN = "44665779399";

export function buildEvidenceRequest(
  strategy: EvidenceStrategy, link: string, runId: string,
): EvidenceRequest {
  if (strategy === "manual") return { strategy };
  const submission_link = link.trim();
  if (!submission_link || submission_link.length > 500) {
    throw new Error("Enter a commit URL of up to 500 characters.");
  }
  if (strategy === "github") return { strategy, submission_link };
  const workflow_run_id = Number(runId.trim());
  if (!/^\d+$/.test(runId.trim()) || !Number.isSafeInteger(workflow_run_id) ||
      workflow_run_id < 1 || workflow_run_id > 100_000_000_000_000) {
    throw new Error("Enter a valid numeric GitHub Actions run ID.");
  }
  return { strategy, submission_link, workflow_run_id };
}

export function readEvidenceResult(data: unknown, expected: EvidenceStrategy): EvidenceResult {
  if (!data || typeof data !== "object") throw new Error("Unexpected verification response.");
  const value = data as Record<string, unknown>;
  const allowed = expected === "manual"
    ? ["requires_review"]
    : ["evidence_found", "not_found", "invalid_evidence"];
  if (value.strategy !== expected || !allowed.includes(String(value.state)) ||
      typeof value.message !== "string" ||
      value.evidence_confirmed !== (value.state === "evidence_found") ||
      value.task_verified !== false || value.grading_state !== "not_graded" ||
      value.score !== null || value.points_awarded !== 0 ||
      !value.details || typeof value.details !== "object" || Array.isArray(value.details)) {
    throw new Error("Unexpected evidence response. No verification result is displayed.");
  }
  return value as unknown as EvidenceResult;
}

export function evidenceStatusLabel(state: EvidenceState): string {
  switch (state) {
    case "evidence_found": return "Evidence confirmed";
    case "not_found": return "Evidence not found";
    case "invalid_evidence": return "Evidence rejected";
    case "requires_review": return "Human review required";
  }
}

export function evidenceErrorMessage(status?: number): string {
  switch (status) {
    case 401: return "Your session expired. Sign in and try again.";
    case 403: return "You do not have permission to perform this check.";
    case 422: return "Check the URL and workflow run ID, then try again.";
    case 429: return "Too many checks. Wait a minute before trying again.";
    case 503: return "GitHub is unavailable. No evidence was confirmed; try again later.";
    default: return "Could not complete the check. No verification result is available.";
  }
}
