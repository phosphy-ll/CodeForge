"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

import { api } from "@/lib/api";
import { saveTokens } from "@/lib/auth";

import BootScreen from "@/components/system/boot-screen";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState("");
  const [booting, setBooting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setErrorText("");

    try {
      const response = await api.post("/auth/login/json", {
        email,
        password,
      });

      saveTokens(response.data.access_token, response.data.refresh_token);

      setBooting(true);
    } catch (error: any) {
      const detail =
        error?.response?.data?.detail ||
        error?.message ||
        "Login failed. Please try again.";

      setErrorText(String(detail));
      setLoading(false);
    }
  }

  return (
    <>
      {booting ? (
        <BootScreen onComplete={() => router.replace("/dashboard")} />
      ) : null}

      <div className="cf-entry-page">
        <div className="relative w-full max-w-md">

          <div className="cf-panel cf-feature cf-entry-card">
            <div className="mb-8 flex flex-col items-center text-center">
              <div className="cf-entry-mark">
                <Image
                  src="/logo.svg"
                  alt="CodeForge"
                  width={110}
                  height={110}
                  priority
                  className="relative z-10"
                />
              </div>

              <h1 className="text-2xl font-black tracking-tight text-[var(--cf-text)]">
                Log in
              </h1>

              <p className="mt-3 max-w-[18.125rem] text-sm leading-6 text-[var(--cf-text-secondary)]">
                Continue execution. Progress waits for no one.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-[var(--cf-text-secondary)]">
                  Email
                </label>

                <input
                  type="email"
                  id="email" autoComplete="email" value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full rounded-2xl border border-chrome/10 bg-sheen/[0.03] px-4 py-3.5 text-[var(--cf-text)] outline-none transition duration-200 placeholder:text-[var(--cf-text)]/25 focus:border-special-line/40 focus:bg-sheen/[0.05] focus:shadow-[0_0_0_4px_rgba(139,92,246,0.08)]"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-semibold text-[var(--cf-text-secondary)]">
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password" autoComplete="current-password" value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Your password"
                    className="w-full rounded-2xl border border-chrome/10 bg-sheen/[0.03] px-4 py-3.5 pr-12 text-[var(--cf-text)] outline-none transition duration-200 placeholder:text-[var(--cf-text)]/25 focus:border-special-line/40 focus:bg-sheen/[0.05] focus:shadow-[0_0_0_4px_rgba(139,92,246,0.08)]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-quiet transition hover:text-ink-strong"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {errorText ? (
                <div role="alert" className="rounded-2xl border border-negative-line/20 bg-negative-fill/10 px-4 py-3 text-sm text-negative">
                  {errorText}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="cf-primary-action w-full rounded-2xl px-4 py-3.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-60"
              >

                <span className="relative z-10">
                  {loading ? "Authenticating..." : "Log in"}
                </span>
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-[var(--cf-text-secondary)]">
                Don&apos;t have an account?{" "}
                <Link
                  href="/signup"
                  className="font-bold text-[var(--cf-accent)] transition hover:opacity-80"
                >
                  Sign up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
