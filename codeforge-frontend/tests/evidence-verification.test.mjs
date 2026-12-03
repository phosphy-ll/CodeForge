import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildEvidenceRequest, readEvidenceResult, evidenceStatusLabel, evidenceErrorMessage,
  DEMO_COMMIT, DEMO_RUN,
} from "../src/lib/evidence-verification.ts";

const evidence = {
  strategy: "github", state: "evidence_found", message: "Commit exists",
  evidence_confirmed: true, details: { repository: "phosphy-ll/CodeForge" },
  task_verified: false, grading_state: "not_graded", score: null, points_awarded: 0,
};

test("commit request contains only the selected strategy and URL", () => {
  assert.deepEqual(buildEvidenceRequest("github", DEMO_COMMIT, DEMO_RUN), {
    strategy: "github", submission_link: DEMO_COMMIT,
  });
});
test("CI request includes a numeric run ID", () => {
  assert.deepEqual(buildEvidenceRequest("automated_tests", DEMO_COMMIT, DEMO_RUN), {
    strategy: "automated_tests", submission_link: DEMO_COMMIT, workflow_run_id: Number(DEMO_RUN),
  });
});
test("manual mode sends neither URL nor workflow ID", () => {
  assert.deepEqual(buildEvidenceRequest("manual", DEMO_COMMIT, DEMO_RUN), { strategy: "manual" });
});
test("missing URL and invalid run IDs are rejected", () => {
  assert.throws(() => buildEvidenceRequest("github", "", ""));
  for (const runId of ["0", "-1", "1.5", "1e3", "abc", "100000000000001"]) {
    assert.throws(() => buildEvidenceRequest("automated_tests", DEMO_COMMIT, runId));
  }
});
test("confirmed evidence is displayed without task verification or a score", () => {
  assert.equal(readEvidenceResult(evidence, "github").evidence_confirmed, true);
  assert.equal(evidenceStatusLabel("evidence_found"), "Evidence confirmed");
  assert.equal(evidence.task_verified, false);
  assert.equal(evidence.score, null);
});
test("responses claiming a grade, points, or task verification are refused", () => {
  for (const change of [{ task_verified: true }, { score: 75 }, { points_awarded: 10 }, { grading_state: "graded" }]) {
    assert.throws(() => readEvidenceResult({ ...evidence, ...change }, "github"));
  }
});
test("mismatched strategy and contradictory evidence are refused", () => {
  assert.throws(() => readEvidenceResult(evidence, "manual"));
  assert.throws(() => readEvidenceResult({ ...evidence, state: "not_found" }, "github"));
  assert.throws(() => readEvidenceResult({ ...evidence, state: "unknown" }, "github"));
});
test("a genuine manual review requirement remains ungraded", () => {
  const manual = { ...evidence, strategy: "manual", state: "requires_review", evidence_confirmed: false, details: {} };
  assert.equal(readEvidenceResult(manual, "manual").state, "requires_review");
  assert.equal(evidenceStatusLabel("requires_review"), "Human review required");
});
test("upstream failures and throttling have honest user-facing explanations", () => {
  assert.match(evidenceErrorMessage(503), /unavailable/);
  assert.match(evidenceErrorMessage(429), /Too many/);
  assert.match(evidenceErrorMessage(), /No verification result/);
});
