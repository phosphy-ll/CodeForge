"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { isAxiosError } from "axios";
import { AlertTriangle, CheckCircle2, Clock, Target } from "lucide-react";

import { api } from "@/lib/api";
import {
  buildEvidenceRequest, DEMO_COMMIT, DEMO_RUN, evidenceErrorMessage,
  evidenceStatusLabel, readEvidenceResult,
} from "@/lib/evidence-verification";
import type { EvidenceResult, EvidenceStrategy } from "@/lib/evidence-verification";

const methods: { id: EvidenceStrategy; name: string; index: string; description: string }[] = [
  { id: "github", name: "GitHub commit", index: "01", description: "Confirm that a public commit exists." },
  { id: "automated_tests", name: "GitHub Actions", index: "02", description: "Match a successful CI run to its commit." },
  { id: "manual", name: "Manual review", index: "03", description: "Show when a human decision is needed." },
];

const panel = "rounded-[28px] border border-[var(--cf-border)] bg-[var(--cf-card)] p-5 sm:p-7";
const field = "w-full rounded-2xl border border-[var(--cf-border)] bg-[var(--cf-bg-secondary)] px-4 py-3 text-sm text-[var(--cf-text)] outline-none transition focus:border-[var(--cf-primary)] disabled:opacity-60";
const secondaryButton = "rounded-xl border border-[var(--cf-border)] px-3 py-2 text-xs font-bold text-[var(--cf-text-secondary)] transition hover:border-[var(--cf-primary)] hover:text-[var(--cf-text)] disabled:opacity-50";

export default function VerificationPage() {
  const [strategy, setStrategy] = useState<EvidenceStrategy>("github");
  const [link, setLink] = useState("");
  const [runId, setRunId] = useState("");
  const [result, setResult] = useState<EvidenceResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const inFlight = useRef(false);

  function clearResult() {
    setResult(null);
    setError("");
  }

  function selectMethod(next: EvidenceStrategy) {
    if (inFlight.current) return;
    setStrategy(next);
    clearResult();
  }

  function loadExample(invalid = false) {
    if (inFlight.current) return;
    setLink(invalid ? "https://example.com/owner/repo/commit/abcdefa" : DEMO_COMMIT);
    setRunId(DEMO_RUN);
    clearResult();
  }

  async function checkEvidence(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    clearResult();
    let payload;
    try {
      payload = buildEvidenceRequest(strategy, link, runId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid input.");
      return;
    }
    inFlight.current = true;
    setLoading(true);
    try {
      const response = await api.post<unknown>("/verification/check-evidence", payload, { timeout: 15000 });
      setResult(readEvidenceResult(response.data, strategy));
    } catch (err) {
      setError(isAxiosError(err) ? evidenceErrorMessage(err.response?.status) :
        err instanceof Error ? err.message : evidenceErrorMessage());
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }

  const confirmed = result?.evidence_confirmed === true;
  const needsReview = result?.state === "requires_review";
  const StatusIcon = confirmed ? CheckCircle2 : needsReview ? Clock : AlertTriangle;
  const statusColor = confirmed ? "text-emerald-400" : needsReview ? "text-amber-400" : "text-[var(--cf-text)]";
  const repository = typeof result?.details.repository === "string" ? result.details.repository : null;
  const commit = typeof result?.details.commit === "string" ? result.details.commit : null;
  const returnedRun = typeof result?.details.run_id === "number" ? result.details.run_id : null;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="relative overflow-hidden rounded-[34px] border border-[var(--cf-border)] bg-[var(--cf-card)] p-6 sm:p-9">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(139,92,246,0.24),transparent_55%)]" />
        <div className="relative">
          <p className="text-xs font-black uppercase tracking-[0.25em] text-[var(--cf-accent)]">CodeForge / Verification Lab</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-[var(--cf-text)] sm:text-5xl">Evidence is not a grade.</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--cf-text-secondary)]">
            Inspect real GitHub evidence through the Strategy-based verification API. A confirmed commit or CI run does not complete a task or award progress points.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-bold">
            {["Authenticated checks", "Read-only results", "No automatic grading"].map((item) => (
              <span key={item} className="rounded-full border border-[var(--cf-border)] bg-[var(--cf-bg-secondary)] px-3 py-1.5 text-[var(--cf-text-secondary)]">{item}</span>
            ))}
          </div>
        </div>
      </header>

      <section aria-label="Choose verification method" className="grid gap-3 sm:grid-cols-3">
        {methods.map((method) => (
          <button key={method.id} type="button" aria-pressed={strategy === method.id}
            disabled={loading} onClick={() => selectMethod(method.id)}
            className={"min-w-0 rounded-[24px] border p-5 text-left transition disabled:opacity-70 " +
              (strategy === method.id
                ? "border-[var(--cf-primary)] bg-[var(--cf-primary)]/10 shadow-[0_0_24px_var(--cf-glow)]"
                : "border-[var(--cf-border)] bg-[var(--cf-card)] hover:border-[var(--cf-primary)]")}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-black tracking-widest text-[var(--cf-accent)]">STRATEGY {method.index}</span>
              {strategy === method.id && <CheckCircle2 className="h-5 w-5 text-[var(--cf-accent)]" />}
            </div>
            <h2 className="mt-3 text-xl font-black text-[var(--cf-text)]">{method.name}</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--cf-text-secondary)]">{method.description}</p>
          </button>
        ))}
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <section className={panel}>
          <p className="text-xs font-black uppercase tracking-widest text-[var(--cf-accent)]">01 / Request</p>
          <h2 className="mt-2 text-2xl font-black text-[var(--cf-text)]">Check evidence</h2>
          <form onSubmit={checkEvidence} className="mt-5 space-y-4">
            {strategy !== "manual" ? (
              <>
                <label htmlFor="commit-url" className="block text-sm font-bold text-[var(--cf-text)]">Public commit URL</label>
                <input id="commit-url" type="text" autoComplete="off" spellCheck={false} required maxLength={500}
                  className={field} value={link} disabled={loading} placeholder="https://github.com/owner/repo/commit/sha"
                  onChange={(event) => { setLink(event.target.value); clearResult(); }} />
                {strategy === "automated_tests" && (
                  <>
                    <label htmlFor="workflow-run" className="block text-sm font-bold text-[var(--cf-text)]">Workflow run ID</label>
                    <input id="workflow-run" type="text" inputMode="numeric" autoComplete="off" required maxLength={15}
                      className={field} value={runId} disabled={loading} placeholder="44665779399"
                      onChange={(event) => { setRunId(event.target.value); clearResult(); }} />
                    <p className="text-xs leading-5 text-[var(--cf-text-muted)]">Use the numeric ID from the Actions run URL. CodeForge compares the run with the repository and commit.</p>
                  </>
                )}
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={loading} className={secondaryButton} onClick={() => loadExample()}>Load real example</button>
                  <button type="button" disabled={loading} className={secondaryButton} onClick={() => loadExample(true)}>Load invalid URL</button>
                </div>
                <p className="text-xs leading-5 text-[var(--cf-text-muted)]">Examples fill the fields only. Results come from the API when you run a check.</p>
              </>
            ) : (
              <div className="rounded-2xl border border-[var(--cf-border)] bg-[var(--cf-bg-secondary)] p-4 text-sm leading-6 text-[var(--cf-text-secondary)]">
                This strategy reports that a human review is required. It does not create a review request, submit a task, or assign a grade.
              </div>
            )}
            <button type="submit" disabled={loading} className="w-full rounded-2xl bg-[var(--cf-primary)] px-4 py-3.5 text-sm font-black text-white shadow-[0_0_20px_var(--cf-glow)] transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60">
              {loading ? "Checking evidence..." : "Run evidence check"}
            </button>
          </form>
          <div className="mt-5 border-t border-[var(--cf-border)] pt-4">
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--cf-text-muted)]">API endpoint</p>
            <code className="mt-2 block break-all text-xs text-[var(--cf-accent)]">POST /api/v1/verification/check-evidence</code>
          </div>
        </section>

        <section aria-live="polite" aria-busy={loading} className={panel}>
          <p className="text-xs font-black uppercase tracking-widest text-[var(--cf-accent)]">02 / Response</p>
          <h2 className="mt-2 text-2xl font-black text-[var(--cf-text)]">Verification result</h2>

          {error ? (
            <div role="alert" className="mt-5 flex items-start gap-3 rounded-2xl border border-red-500/35 bg-red-500/10 p-4">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
              <div><p className="font-bold text-[var(--cf-text)]">Check not completed</p><p className="mt-1 text-sm leading-6 text-[var(--cf-text-secondary)]">{error}</p></div>
            </div>
          ) : result ? (
            <>
              <div className="mt-5 rounded-2xl border border-[var(--cf-border)] bg-[var(--cf-bg-secondary)] p-4">
                <div className={"flex items-center gap-2 text-lg font-black " + statusColor}>
                  <StatusIcon className="h-6 w-6 shrink-0" /> {evidenceStatusLabel(result.state)}
                </div>
                <p className="mt-2 text-sm leading-6 text-[var(--cf-text-secondary)]">{result.message}</p>
                <code className="mt-3 inline-block break-all rounded-lg border border-[var(--cf-border)] px-2 py-1 text-xs text-[var(--cf-accent)]">{result.state}</code>
              </div>
              {(repository || commit || returnedRun !== null) && (
                <dl className="mt-4 space-y-3 text-sm">
                  {repository && <div><dt className="text-xs font-bold text-[var(--cf-text-muted)]">Repository</dt><dd className="break-all text-[var(--cf-text)]">{repository}</dd></div>}
                  {commit && <div><dt className="text-xs font-bold text-[var(--cf-text-muted)]">Commit SHA</dt><dd className="break-all font-mono text-xs text-[var(--cf-text)]">{commit}</dd></div>}
                  {returnedRun !== null && <div><dt className="text-xs font-bold text-[var(--cf-text-muted)]">Actions run ID</dt><dd className="text-[var(--cf-text)]">{returnedRun}</dd></div>}
                </dl>
              )}
            </>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-[var(--cf-border)] p-6 text-center">
              <Clock className="mx-auto h-7 w-7 text-[var(--cf-accent)]" />
              <p className="mt-3 font-bold text-[var(--cf-text)]">{loading ? "Waiting for API response" : "No check yet"}</p>
              <p className="mt-2 text-sm text-[var(--cf-text-secondary)]">{loading ? "No result is assumed until the API responds." : "Select a strategy and run a real check."}</p>
            </div>
          )}

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[var(--cf-border)] bg-[var(--cf-bg-secondary)] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--cf-text-muted)]">Evidence confirmed</p>
              <p className={"mt-2 text-2xl font-black " + (confirmed ? "text-emerald-400" : "text-[var(--cf-text)]")}>{result ? (confirmed ? "Yes" : "No") : "—"}</p>
            </div>
            <div className="rounded-2xl border border-[var(--cf-border)] bg-[var(--cf-bg-secondary)] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--cf-text-muted)]">Task verified</p>
              <p className="mt-2 text-2xl font-black text-[var(--cf-text)]">{result ? "No" : "—"}</p>
            </div>
            <div className="rounded-2xl border border-[var(--cf-border)] bg-[var(--cf-bg-secondary)] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--cf-text-muted)]">Score</p>
              <p className="mt-2 text-lg font-black text-[var(--cf-text)]">{result ? "Not graded" : "—"}</p>
            </div>
            <div className="rounded-2xl border border-[var(--cf-border)] bg-[var(--cf-bg-secondary)] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--cf-text-muted)]">Points awarded</p>
              <p className="mt-2 text-2xl font-black text-[var(--cf-text)]">{result ? result.points_awarded : "—"}</p>
            </div>
          </div>

          {result && (
            <details className="mt-5 rounded-2xl border border-[var(--cf-border)] bg-[var(--cf-bg-secondary)] p-4">
              <summary className="cursor-pointer text-sm font-bold text-[var(--cf-accent)]">View raw API response</summary>
              <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap break-all text-xs leading-5 text-[var(--cf-text-secondary)]">{JSON.stringify(result, null, 2)}</pre>
            </details>
          )}
        </section>
      </div>

      <section className={panel}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[var(--cf-accent)]">
              <Target className="h-5 w-5" /><p className="text-xs font-black uppercase tracking-widest">03 / Grading boundary</p>
            </div>
            <h2 className="mt-2 text-xl font-black text-[var(--cf-text)]">Two independent decisions</h2>
          </div>
          <Link href="/submissions" className="rounded-xl border border-[var(--cf-border)] px-4 py-3 text-sm font-bold text-[var(--cf-accent)] hover:border-[var(--cf-primary)]">Open submission history</Link>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[var(--cf-border)] p-4">
            <p className="font-black text-[var(--cf-text)]">Evidence inspection</p>
            <p className="mt-2 text-sm leading-6 text-[var(--cf-text-secondary)]">GitHub and CI confirm external metadata. Manual mode reports the need for human review. None of these operations modifies a task.</p>
          </div>
          <div className="rounded-2xl border border-[var(--cf-border)] p-4">
            <p className="font-black text-[var(--cf-text)]">Actual task assessment</p>
            <p className="mt-2 text-sm leading-6 text-[var(--cf-text-secondary)]">The existing submission and authorized review flow evaluates task requirements, assigns a score and updates progress when appropriate.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
