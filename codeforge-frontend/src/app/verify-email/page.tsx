"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { trackEvent } from "@/lib/analytics";

export default function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const emailFromUrl = searchParams.get("email") || "";

  const [email, setEmail] = useState(emailFromUrl);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [errorText, setErrorText] = useState("");
  const [successText, setSuccessText] = useState("");


  useEffect(() => {
    trackEvent("email_verify_opened");
  }, []);
  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = window.setTimeout(() => {
      setCooldown((value) => value - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setErrorText("");
    setSuccessText("");

    trackEvent("email_verify_submit");

    try {
      await api.post("/auth/verify-email-code", {
        email,
        code,
      });

      setSuccessText("Email verified. Redirecting to login...");

      trackEvent("email_verified");

      window.setTimeout(() => {
        router.replace("/login?verified=1");
      }, 900);
    } catch (error: any) {
      const detail =
        error?.response?.data?.detail ||
        error?.message ||
        "Verification failed.";
        trackEvent("email_verify_failed", {
          reason: String(detail),
        });

      setErrorText(String(detail));
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (!email || cooldown > 0) return;

    setResending(true);
    setErrorText("");
    setSuccessText("");

    try {
      await api.post("/auth/resend-verification-code", {
        email,
      });

      setSuccessText("New verification code sent.");
      trackEvent("email_verify_code_resent");
      setCooldown(45);
    } catch (error: any) {
      const detail =
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to resend code.";
        trackEvent("email_verify_resend_failed", {
          reason: String(detail),
        });

      setErrorText(String(detail));
    } finally {
      setResending(false);
    }
  }

  return (
    <main className="cf-entry-page">
      <div className="cf-panel cf-feature cf-entry-card">

        <div className="relative z-10">
          <div className="mb-8 text-center">
            <p className="text-xs font-black uppercase tracking-[0.24em] text-special">
              CodeForge
            </p>

            <h1 className="mt-3 text-2xl font-black tracking-tight">
              Verify your email
            </h1>

            <p className="mt-3 text-sm leading-6 text-ink-muted">
              Enter the 6-digit code we sent to your email. The code expires in 15 minutes.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-ink-muted">
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-2xl border border-chrome/10 bg-sheen/[0.03] px-4 py-3.5 text-ink-strong outline-none placeholder:text-ink-quiet focus:border-special-line/40"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-ink-muted">
                Verification code
              </label>

              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                required
                placeholder="123456"
                className="w-full rounded-2xl border border-chrome/10 bg-sheen/[0.03] px-4 py-4 text-center text-2xl font-black tracking-[0.35em] text-ink-strong outline-none placeholder:text-ink-quiet focus:border-special-line/40"
              />
            </div>

            {errorText ? (
              <div role="alert" className="rounded-2xl border border-negative-line/20 bg-negative-fill/10 px-4 py-3 text-sm text-negative">
                {errorText}
              </div>
            ) : null}

            {successText ? (
              <div role="status" className="cf-verified rounded-2xl border px-4 py-3 text-sm">
                {successText}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading || code.length !== 6}
              className="cf-primary-action w-full rounded-2xl px-4 py-3.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Verifying..." : "Verify email"}
            </button>
          </form>

          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={handleResend}
              disabled={resending || cooldown > 0 || !email}
              className="text-sm font-bold text-special transition hover:text-ink-strong disabled:cursor-not-allowed disabled:opacity-50"
            >
              {resending
                ? "Sending..."
                : cooldown > 0
                ? `Resend code in ${cooldown}s`
                : "Resend verification code"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}