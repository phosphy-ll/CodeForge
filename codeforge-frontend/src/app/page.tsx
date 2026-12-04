"use client";

import styles from "./landing.module.css";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

const sample = [
  { type: "Learn", title: "JWT basics", detail: "Describe how a server checks a signed token." },
  { type: "Code", title: "Auth endpoint", detail: "Implement a sign-in endpoint and submit the commit that adds it." },
  { type: "Build", title: "Protected route", detail: "Use the endpoint to restrict a route and add a test for expired tokens." },
];

export default function LandingPage() {
  const [selected, select] = useState<number | null>(1);
  useEffect(() => { trackEvent("landing_view"); }, []);
  return (
    <main className={styles.home}>
      <header className={styles.bar}>
        <Link href="/" className="flex items-center gap-2 font-bold"><img src="/logo-mark-up.svg" alt="" width="34" height="34" />CodeForge</Link>
        <Link href="/login">Sign in</Link>
      </header>
      <div className={styles.hero}>
        <section>
          <h1>Stop collecting tutorials.<br /><em>Build projects.</em></h1>
          <p>Turn your developer goal into a roadmap. Open today’s task, ship a working change, and submit it for review.</p>
          <Link className={styles.cta} href="/signup" onClick={() => trackEvent("start_free_click")}>Build my roadmap <ArrowRight size={17} /></Link>
        </section>
        <section className={styles.sample} aria-label="Interactive example plan">
          <header className={styles.previewBar}><span>CodeForge / Today</span><span>Interactive example</span></header>
          <div className="p-5 sm:p-6">
            <p className={styles.label}>Backend roadmap</p>
            <h2 className="my-3 text-2xl font-semibold">Ship authentication</h2>
            {sample.map((task, i) => (
              <div key={task.type} className={styles.task}>
                <button type="button" aria-expanded={selected === i} onClick={() => {
                  select(selected === i ? null : i);
                  trackEvent("landing_preview_task_click", { type: task.type, title: task.title });
                }}><span>{task.type}</span><strong>{task.title}</strong><ChevronRight size={16} /></button>
                {selected === i && <div className={styles.detail}><p>{task.detail}</p><Link className="underline" href="/signup" onClick={() => trackEvent("landing_task_inline_signup_click", { selected_task: task.type })}>Create a plan like this</Link></div>}
              </div>
            ))}
          </div>
        </section>
      </div>
      <p className={styles.tracks}>Backend · Frontend · AI · Cybersecurity · Python</p>
      <div className={styles.fade} aria-hidden="true" />
      <section className={styles.process} aria-label="How CodeForge works">
        <div><h2>Set your direction</h2><p>Start with the project or skill you want to work toward.</p></div>
        <div><h2>Open Today</h2><p>Pick up your next task, see the requirements and submit your work.</p></div>
        <div><h2>Follow the review</h2><p>Check the evidence and the task outcome separately in your workspace.</p></div>
      </section>
      <footer className={styles.footer}><Link href="/legal/terms">Terms</Link><Link href="/legal/privacy">Privacy</Link><Link href="/legal/refund">Refund</Link></footer>
    </main>
  );
}
