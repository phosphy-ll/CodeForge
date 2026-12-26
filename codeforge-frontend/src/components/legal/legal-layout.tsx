"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Shield, FileText, Receipt } from "lucide-react";

interface LegalLayoutProps {
  title: string;
  updatedAt: string;
  children: React.ReactNode;
}

const legalLinks = [
  {
    href: "/legal/terms",
    label: "Terms",
    icon: FileText,
  },
  {
    href: "/legal/privacy",
    label: "Privacy",
    icon: Shield,
  },
  {
    href: "/legal/refund",
    label: "Refund",
    icon: Receipt,
  },
];

export function LegalLayout({
  title,
  updatedAt,
  children,
}: LegalLayoutProps) {
  const pathname = usePathname();

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:px-8 md:py-14">
      <div>
        {/* top */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="cf-feature min-w-0 flex-1 p-5 sm:p-8">
            <Link
              href="/subscription"
              className="inline-flex items-center gap-2 rounded-2xl border border-chrome/10 bg-sheen/[0.03] px-4 py-2 text-sm font-bold text-[var(--cf-text-secondary)] backdrop-blur-xl transition hover:border-[var(--cf-primary)]/40 hover:bg-[var(--cf-primary)]/10 hover:text-[var(--cf-accent)]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>

            <div className="mt-8">
              <p className="text-xs font-black uppercase tracking-[0.38em] text-[var(--cf-accent)]">
                Legal
              </p>

              <h1 className="mt-4 text-4xl font-black tracking-tight text-[var(--cf-text)] md:text-6xl">
                {title}
              </h1>

              <p className="mt-5 max-w-2xl text-sm leading-7 text-[var(--cf-text-secondary)] md:text-base">
                Important information regarding the use of CodeForge,
                subscriptions, user rights, platform responsibilities,
                and data handling.
              </p>

              <div className="mt-5 inline-flex items-center rounded-full border border-chrome/10 bg-sheen/[0.03] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--cf-text-muted)]">
                Last updated • {updatedAt}
              </div>
            </div>
          </div>

          {/* desktop nav */}
          <aside className="hidden lg:sticky lg:top-8 lg:block">
            <div className="cf-panel w-[15.0rem] p-4">
              <p className="px-3 pb-3 text-xs font-black uppercase tracking-[0.22em] text-[var(--cf-text-muted)]">
                Documents
              </p>

              <nav aria-label="Legal documents" className="space-y-2">
                {legalLinks.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={pathname === item.href ? "page" : undefined}
                      className="group flex items-center gap-3 rounded-2xl border border-transparent px-4 py-3 text-sm font-bold text-[var(--cf-text-secondary)] transition hover:border-[var(--cf-primary)]/30 hover:bg-[var(--cf-primary)]/10 hover:text-[var(--cf-accent)]"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-chrome/10 bg-sheen/[0.03] transition group-hover:border-[var(--cf-primary)]/30 group-hover:bg-[var(--cf-primary)]/10">
                        <Icon className="h-4 w-4" />
                      </div>

                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </aside>
        </div>

        {/* mobile nav */}
        <nav aria-label="Legal documents" className="mt-8 flex flex-wrap gap-2 lg:hidden">
          {legalLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className="shrink-0 rounded-2xl border border-chrome/10 bg-sheen/[0.03] px-4 py-3 text-xs font-black uppercase tracking-[0.14em] text-[var(--cf-text-secondary)] backdrop-blur-xl transition hover:border-[var(--cf-primary)]/40 hover:text-[var(--cf-accent)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* content */}
        <div className="mt-8 lg:pr-[17.5rem]">
          <article className="cf-panel legal-content space-y-10 p-5 text-[15px] leading-8 sm:p-7 md:p-10 md:text-base md:leading-9 lg:p-14">
            {children}
          </article>

          {/* footer */}
          <footer className="mt-8 border-t border-chrome/10 pt-6">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-black text-[var(--cf-text)]">
                  CodeForge
                </p>

                <p className="mt-2 max-w-xl text-xs leading-6 text-[var(--cf-text-muted)]">
                  Proof-based execution platform for developers.
                  Learn through real implementation, verification,
                  and practical progression.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                {legalLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--cf-text-muted)] transition hover:text-[var(--cf-accent)]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <p className="mt-6 text-center text-(length:--cf-note) leading-6 text-[var(--cf-text-muted)]">
              This page is provided for transparency and does not replace
              independent legal advice.
            </p>
          </footer>
        </div>
      </div>
      {/* typography */}
    </main>
  );
}
