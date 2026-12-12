"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

import { api } from "@/lib/api";
import { trackEvent } from "@/lib/analytics";

export default function SignupPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [acceptedPolicies, setAcceptedPolicies] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState("");
  useEffect(() => {
    trackEvent("signup_opened");
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setErrorText("");

    trackEvent("signup_submit");

    try {
      await api.post("/auth/register", {
        email,
        username,
        password,
      });

      trackEvent("signup_success");

      router.push(
        `/verify-email?email=${encodeURIComponent(email)}`
      );
    } catch (error: any) {
      const detail =
        error?.response?.data?.detail ||
        error?.message ||
        "Registration failed. Please try again.";

        trackEvent("signup_failed", {
          reason: String(detail),
        });

      setErrorText(String(detail));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="cf-entry-page">
      <div className="relative w-full max-w-md">

        <div className="cf-panel cf-feature cf-entry-card">
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="cf-entry-mark">

              <Image
                src="/logo.svg"
                alt="CodeForge"
                width={130}
                height={130}
                priority
                className="relative z-10 drop-shadow-[0_0_16px_rgba(139,92,246,0.38)]"
              />
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[var(--cf-text)]">
              Sign up
            </h1>

            <p className="mt-3 max-w-[290px] text-sm leading-6 text-[var(--cf-text)]/55">
              Create your CodeForge account and start building verified progress.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-[var(--cf-text)]/70">
                Email
              </label>

              <input
                type="email"
                id="email" autoComplete="email" value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-[var(--cf-text)] outline-none transition duration-200 placeholder:text-[var(--cf-text)]/25 focus:border-violet-400/40 focus:bg-white/[0.05] focus:shadow-[0_0_0_4px_rgba(139,92,246,0.08)]"
              />
            </div>

            <div>
              <label htmlFor="username" className="mb-2 block text-sm font-medium text-[var(--cf-text)]/70">
                Username
              </label>

              <input
                type="text"
                id="username" autoComplete="username" value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                placeholder="Your username"
                className="w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-[var(--cf-text)] outline-none transition duration-200 placeholder:text-[var(--cf-text)]/25 focus:border-violet-400/40 focus:bg-white/[0.05] focus:shadow-[0_0_0_4px_rgba(139,92,246,0.08)]"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium text-[var(--cf-text)]/70">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password" autoComplete="new-password" value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Create a password"
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 pr-12 text-[var(--cf-text)] outline-none transition duration-200 placeholder:text-[var(--cf-text)]/25 focus:border-violet-400/40 focus:bg-white/[0.05] focus:shadow-[0_0_0_4px_rgba(139,92,246,0.08)]"
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/45 transition hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <label className="flex items-start gap-3 rounded-2xl border border-white/8 bg-white/[0.02] px-4 py-3 text-sm text-white/65">
              <input
                type="checkbox"
                checked={acceptedPolicies}
                onChange={(e) => setAcceptedPolicies(e.target.checked)}
                className="mt-1"
              />

              <span>
                I agree to the{" "}
                <Link
                  href="/legal/terms"
                  className="text-[#8b5cf6] hover:text-white"
                >
                  Terms of Service
                </Link>
                ,{" "}
                <Link
                  href="/legal/privacy"
                  className="text-[#8b5cf6] hover:text-white"
                >
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link
                  href="/legal/refund"
                  className="text-[#8b5cf6] hover:text-white"
                >
                  Refund Policy
                </Link>
              </span>
            </label>

            {errorText ? (
              <div role="alert" className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {errorText}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading || !acceptedPolicies}
              className="cf-primary-action w-full rounded-2xl px-4 py-3.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-60"
            >

              <span className="relative z-10">
                {loading ? "Creating account..." : "Create account"}
              </span>
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-[var(--cf-text)]/55">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-violet-300 transition hover:text-violet-200"
              >
                Log in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
