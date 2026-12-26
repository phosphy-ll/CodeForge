"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, CheckCircle2, X } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import styles from "./landing.module.css";

const flowCards = [
  {
    number: "01",
    title: "Choose a goal",
    text: "Backend, Frontend, AI, Cybersecurity, or your own custom path.",
    visual: "goal",
  },
  {
    number: "02",
    title: "Get daily tasks",
    text: "CodeForge breaks your goal into small tasks you can actually finish every day.",
    visual: "tasks",
  },
  {
    number: "03",
    title: "Build proof",
    text: "Your progress is based on completed work, not saved videos or unfinished plans.",
    visual: "proof",
  },
];

const comparison = [
  {
    label: "Tutorial habits",
    items: ["Save tutorials", "Watch tutorials", "Plan tutorials"],
    icon: X,
    className: styles.tutorialRows,
  },
  {
    label: "Execution habits",
    items: ["Ship projects", "Build consistency", "Track proof"],
    icon: Check,
    className: styles.proofRows,
  },
];

export default function LandingPage() {
  const landingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    trackEvent("landing_view");
  }, []);

  useEffect(() => {
    const landing = landingRef.current;
    const header = landing?.querySelector("header");
    if (!landing || !header) return;

    const sections = Array.from(landing.querySelectorAll(`.${styles.chapter}`));
    const updateSnap = () => {
      const availableHeight =
        document.documentElement.clientHeight - header.getBoundingClientRect().height;
      const sectionsFit = sections.every(
        (section) => section.getBoundingClientRect().height <= availableHeight + 1,
      );
      landing.toggleAttribute("data-snap-fits", sectionsFit);
    };

    const observer = new ResizeObserver(updateSnap);
    observer.observe(header);
    sections.forEach((section) => observer.observe(section));
    window.addEventListener("resize", updateSnap);
    updateSnap();

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateSnap);
    };
  }, []);

  return (
    <div ref={landingRef} className={styles.landing} id="top" tabIndex={-1}>
      <a className={styles.skipLink} href="#main-content">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <section
          className={`${styles.container} ${styles.hero}`}
          aria-labelledby="hero-heading"
        >
          <Hero />
          <ProductFrame />
        </section>

        <section
          className={`${styles.chapter} ${styles.flow}`}
          id="how-it-works"
          aria-label="How CodeForge works"
        >
          <RouteTrace />
          <div className={`${styles.container} grid gap-4 lg:grid-cols-3`}>
            {flowCards.map((card) => (
              <FlowCard key={card.title} card={card} />
            ))}
          </div>
        </section>

        <section
          className={`${styles.chapter} ${styles.execution}`}
          id="execution"
          aria-labelledby="execution-heading"
        >
          <RouteTrace />
          <div className={`${styles.container} ${styles.executionPanel} grid gap-8 rounded-[2.375rem] border p-6 md:p-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center`}>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-violet-300">
                Proof-based execution
              </p>

              <h2
                id="execution-heading"
                className="mt-5 text-4xl font-black leading-tight md:text-6xl"
              >
                Most developers already know what to learn.
                <br />
                The problem is execution.
              </h2>

              <p className="mt-6 max-w-2xl text-base leading-8 text-white/58">
                Most developers don&apos;t fail because of lack of knowledge.
                They fail because they stop executing.
              </p>
            </div>

            <div className={styles.executionGroups}>
              {comparison.map(({ label, items, icon: Icon, className }) => (
                <ul key={label} aria-label={label} role="list" className={className}>
                  {items.map((item) => (
                    <li key={item}>
                      {item}
                      <span className={styles.outcomeMark}>
                        <Icon size={17} strokeWidth={2.5} aria-hidden="true" />
                      </span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </section>

        <section
          className={styles.chapter}
          id="founding-beta"
          aria-labelledby="beta-heading"
        >
          <RouteTrace />
          <div className={`${styles.container} ${styles.beta} rounded-[2.5rem] border px-6 py-14 text-center md:px-10 md:py-20`}>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-violet-200">
                Founding beta
              </p>

              <h2
                id="beta-heading"
                className="mx-auto mt-5 max-w-4xl text-4xl font-black leading-tight text-white md:text-6xl"
              >
                Most developers don&apos;t fail because of lack of knowledge.
              </h2>

              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-white/62">
                They fail because they stop executing.
                CodeForge helps you keep moving every day.
              </p>

              <div className={`${styles.betaActions} mt-8 flex justify-center`}>
                <PrimaryLink
                  href="/signup"
                  onClick={() => trackEvent("start_free_click")}
                >
                  Generate My Roadmap
                  <ArrowRight className="ml-2 h-4 w-4" />
                </PrimaryLink>
              </div>

              <p className="mt-5 text-xs font-semibold tracking-[0.08em] text-white/56">
                AI roadmaps • Daily execution • Proof-based progress
              </p>
            </div>
          </div>
        </section>
      </main>
      <footer className={`${styles.container} ${styles.footer}`}>
        <a href="#top">Back to top</a>
        <nav aria-label="Legal">
          <Link href="/legal/terms">Terms</Link>
          <Link href="/legal/privacy">Privacy</Link>
          <Link href="/legal/refund">Refund</Link>
        </nav>
      </footer>
    </div>
  );
}

function RouteTrace() {
  return (
    <div className={styles.routeTrace} aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
  );
}

function Navbar() {
  return (
    <header className={styles.stickyHeader}>
      <div className={`${styles.container} ${styles.header}`}>
        <Link
          href="/"
          className={`${styles.brand} transition hover:opacity-80`}
        >
          <Image
            src="/logo.svg"
            alt=""
            width={68}
            height={68}
            className={`${styles.logo} rounded-2xl border border-violet-400/25 bg-white/[0.03] p-2 shadow-[0_0_28px_rgba(139,92,246,0.14)]`}
          />

          <div>
            <p className="font-black tracking-tight md:text-lg">CodeForge</p>
            <p className="hidden text-xs text-white/50 sm:block">
              Structured execution for developers
            </p>
          </div>
        </Link>

        <div className={styles.headerActions}>
          <Link
            href="/login"
            className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm font-bold text-white transition hover:bg-white/[0.06]"
          >
            Login
          </Link>

          <PrimaryLink
            href="/signup"
            onClick={() => trackEvent("start_free_click")}
          >
            Generate My Roadmap
          </PrimaryLink>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <div className={styles.heroCopy}>
      <div className="inline-flex items-center rounded-full border border-emerald-300/20 bg-emerald-300/10 px-4 py-2 text-(length:--cf-caption) font-black uppercase tracking-[0.18em] text-emerald-200">
        Beta access open
      </div>

      <h1 id="hero-heading" className="mt-7 font-black tracking-tight">
        Stop collecting tutorials.
        <br />
        <span className="bg-gradient-to-r from-white via-violet-200 to-violet-500 bg-clip-text text-transparent">
          Start building projects.
        </span>
      </h1>

      <p className="mt-7 max-w-2xl text-base leading-8 text-white/70 md:text-lg">
        Turn any developer goal into an AI roadmap, daily tasks,
        and proof-based progress.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <PrimaryLink
          href="/signup"
          onClick={() => trackEvent("start_free_click")}
        >
          Generate My Roadmap
          <ArrowRight className="ml-2 h-4 w-4" />
        </PrimaryLink>

        <Link
          href="/login"
          className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-4 text-sm font-black text-white transition duration-300 motion-safe:hover:-translate-y-[2px] hover:bg-white/[0.06]"
        >
          Login
        </Link>
      </div>

      <p className={`${styles.tracks} mt-6 text-xs font-semibold leading-6 tracking-[0.08em]`}>
        Backend · Frontend · AI · Cybersecurity · Python
      </p>
    </div>
  );
}

function ProductFrame() {
  return (
    <div className={styles.roadmap}>
      <div className="relative rounded-[2.125rem] border border-white/10 bg-[#0c0c14]/92 p-5 shadow-[0_26px_90px_rgba(0,0,0,0.58)] transition duration-500 hover:shadow-[0_32px_110px_rgba(139,92,246,0.14)]">
        <div className="rounded-[1.6875rem] border border-violet-400/20 bg-[linear-gradient(135deg,rgba(124,58,237,0.16),rgba(8,8,14,0.98))] p-5 md:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-violet-200">
                Today
              </p>

              <h2 className="mt-2 text-3xl font-black">Backend roadmap</h2>
              <p className="mt-2 text-sm text-white/52">
                3 focused tasks prepared for today.
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-300/20 bg-emerald-300/10 px-4 py-3 text-right">
              <p className="text-(length:--cf-caption) font-black uppercase tracking-[0.14em] text-emerald-200">
                Proof
              </p>
              <p className="mt-1 text-2xl font-black">72%</p>
            </div>
          </div>

          <div className="mt-6 h-3 rounded-full bg-white/10">
            <div
              className="h-full w-[72%] rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
            />
          </div>

          <div className="mt-6 space-y-3">
            {[
              ["Learn", "Refresh token flow", "In progress"],
              ["Code", "Build JWT authentication", "Verified"],
              ["Build", "Handle edge cases", "Queued"],
            ].map(([type, title, status]) => (
              <div
                key={title}
                className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/24 px-4 py-4 transition hover:border-violet-400/25 hover:bg-white/[0.04]"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-violet-200" />
                  <div>
                    <p className="text-sm font-black text-white">{title}</p>
                    <p className="mt-1 text-xs text-white/42">{type} task</p>
                  </div>
                </div>

                <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-bold text-white/65">
                  {status}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3">
            <PreviewStat label="Streak" value="12" />
            <PreviewStat label="Verified" value="28" />
            <PreviewStat label="Focus" value="AI" />
          </div>
        </div>
      </div>
    </div>
  );
}

function FlowCard({
  card,
}: {
  card: {
    number: string;
    title: string;
    text: string;
    visual: string;
  };
}) {
  return (
    <div
      className={[
        "group relative rounded-[2.125rem]",
        "border border-white/10 bg-white/[0.035] p-7",
        "transition duration-300",
        "before:pointer-events-none before:absolute before:inset-0",
        "before:rounded-[2.125rem]",
        "before:bg-[radial-gradient(circle_at_top,rgba(139,92,246,0.16),transparent_38%)]",
        "before:opacity-0 before:transition before:duration-300",
        "motion-safe:hover:-translate-y-[4px]",
        "hover:border-violet-400/30",
        "hover:bg-white/[0.05]",
        "hover:shadow-[0_0_42px_rgba(139,92,246,0.09)]",
        "hover:before:opacity-100",
        card.visual === "tasks" ? "min-h-[520px]" : "min-h-[430px]",
      ].join(" ")}
    >
      <div className="relative z-10">
        <div
          className={[
            "flex items-center justify-center",
            card.visual === "tasks" ? "min-h-[320px]" : "h-56",
          ].join(" ")}
        >
          {card.visual === "goal" ? <GoalVisual /> : null}
          {card.visual === "tasks" ? <TasksVisual /> : null}
          {card.visual === "proof" ? <ProofVisual /> : null}
        </div>

        <div className="mt-10">
          <h2 className="text-4xl font-light tracking-tight text-white">
            {card.number} — {card.title}
          </h2>

          <div className="mt-8 h-px w-14 bg-white/15 transition duration-300 group-hover:w-24 group-hover:bg-violet-300/40" />

          <p className="mt-8 text-base leading-8 text-white/56">{card.text}</p>
        </div>
      </div>
    </div>
  );
}

function GoalVisual() {
  return (
    <div className="w-full max-w-[16.25rem] rounded-[1.625rem] border border-white/10 bg-black/28 p-4 transition duration-300 group-hover:border-violet-400/20 group-hover:bg-black/34">
      <p className="text-(length:--cf-caption) font-black uppercase tracking-[0.18em] text-violet-200">
        Goal setup
      </p>

      <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
        <p className="text-xs text-white/35">Target</p>
        <p className="mt-1 text-sm font-black text-white">Backend Developer</p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-3">
          <p className="text-xs text-white/35">Stack</p>
          <p className="mt-1 text-sm font-black text-white">Python</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-3">
          <p className="text-xs text-white/35">Level</p>
          <p className="mt-1 text-sm font-black text-white">Beginner</p>
        </div>
      </div>

      <div
        className="mt-4 h-2 rounded-full bg-violet-500"
      />
    </div>
  );
}

function TasksVisual() {
  const [selectedTask, setSelectedTask] = useState<string | null>(null);

  const tasks = [
    {
      type: "Learn",
      title: "JWT basics",
    },
    {
      type: "Code",
      title: "Auth endpoint",
    },
    {
      type: "Build",
      title: "Protected route",
    },
  ];

  return (
    <div className="w-full max-w-[16.875rem] space-y-3">
      {tasks.map((task) => {
        const active = selectedTask === task.type;

        return (
          <button
            key={task.title}
            type="button"
            aria-expanded={active}
            onClick={() => {
              setSelectedTask(active ? null : task.type);
              trackEvent("landing_preview_task_click", {
                type: task.type,
                title: task.title,
              });
            }}
            className={[
              "w-full rounded-2xl border px-4 py-3 text-left transition",
              active
                ? "border-violet-400/45 bg-violet-500/14"
                : "border-white/10 bg-black/28 hover:border-violet-400/30 hover:bg-violet-500/10",
            ].join(" ")}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-(length:--cf-caption) font-black uppercase tracking-[0.16em] text-violet-200">
                  {task.type}
                </p>

                <p className="mt-1 text-sm font-black text-white">
                  {task.title}
                </p>
              </div>

              <div
                className={[
                  "flex h-8 w-8 items-center justify-center rounded-full border transition",
                  active
                    ? "border-violet-300/60 bg-violet-400/20"
                    : "border-violet-400/30 bg-violet-500/10",
                ].join(" ")}
              >
                <ArrowRight
                  className={[
                    "h-3.5 w-3.5 transition",
                    active
                      ? "translate-x-[1px] text-violet-100"
                      : "text-violet-300/70",
                  ].join(" ")}
                />
              </div>
            </div>
          </button>
        );
      })}

      {selectedTask ? (
        <div
          className="rounded-2xl border border-violet-400/25 bg-violet-500/10 p-4"
        >
          <p className="text-xs font-black uppercase tracking-[0.16em] text-violet-200">
            Want tasks like this?
          </p>

          <p className="mt-2 text-xs leading-5 text-white/55">
            CodeForge turns your goal into daily learning, coding, and build tasks.
          </p>

          <Link
            href="/signup"
            onClick={() =>
              trackEvent("landing_task_inline_signup_click", {
                selected_task: selectedTask,
              })
            }
            className="mt-3 inline-flex items-center text-xs font-black text-violet-200 transition hover:text-white"
          >
            Generate My Roadmap
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Link>
        </div>
      ) : null}
    </div>
  );
}

function ProofVisual() {
  return (
    <div className="w-full max-w-[16.875rem] rounded-[1.625rem] border border-emerald-300/20 bg-emerald-300/10 p-4 shadow-[0_0_30px_rgba(110,231,183,0.08)] transition duration-300 group-hover:shadow-[0_0_42px_rgba(110,231,183,0.10)]">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-300/30 bg-emerald-300/10">
          <CheckCircle2 className="h-6 w-6 text-emerald-200" />
        </div>

        <div>
          <p className="text-(length:--cf-caption) font-black uppercase tracking-[0.18em] text-emerald-200">
            Verified
          </p>
          <p className="mt-1 text-sm font-black text-white">Progress counted</p>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <div className="h-2 w-full rounded-full bg-white/10">
          <div
            className="h-full w-[82%] rounded-full bg-emerald-300"
          />
        </div>

        <p className="text-xs text-white/45">
          Code, explanation, and reasoning accepted.
        </p>
      </div>
    </div>
  );
}

function PreviewStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/24 p-4 transition hover:border-violet-400/20 hover:bg-white/[0.035]">
      <p className="text-(length:--cf-caption) font-black uppercase tracking-[0.14em] text-white/36">
        {label}
      </p>
      <p className="mt-2 text-3xl font-black text-white">{value}</p>
    </div>
  );
}

function PrimaryLink({
  href,
  children,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="group relative inline-flex items-center justify-center rounded-2xl border border-violet-400/40 bg-violet-500/16 px-6 py-4 text-sm font-black text-white shadow-[0_0_32px_rgba(139,92,246,0.16)] transition duration-300 motion-safe:hover:-translate-y-[2px] hover:bg-violet-500/24"
    >
      <span className="relative z-10 inline-flex items-center">
        {children}
      </span>
    </Link>
  );
}
