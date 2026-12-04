"use client";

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
    <main className="cf-home">
      <header className="cf-home-bar">
        <Link href="/" className="flex items-center gap-2 font-bold"><img src="/logo-mark-up.svg" alt="" width="34" height="34" />CodeForge</Link>
        <Link href="/login">Sign in →</Link>
      </header>
      <div className="cf-intro">
        <section>
          <h1>Give your next build a plan.</h1>
          <p>Choose a developer goal. CodeForge turns it into a roadmap with daily tasks, so you know what to build today and what work to submit for review.</p>
          <Link className="cf-cta" href="/signup" onClick={() => trackEvent("start_free_click")}>Create my roadmap <ArrowRight size={17} /></Link>
        </section>
        <section className="cf-sample" aria-label="Interactive example plan">
          <header className="cf-label">Example workspace</header>
          <div className="p-5 sm:p-6">
            <p className="cf-label">Goal / Backend development</p>
            <h2 className="my-3 text-2xl font-semibold">Build authentication</h2>
            {sample.map((task, i) => (
              <div key={task.type} className="cf-task">
                <button type="button" aria-expanded={selected === i} onClick={() => {
                  select(selected === i ? null : i);
                  trackEvent("landing_preview_task_click", { type: task.type, title: task.title });
                }}><span>{task.type}</span>{task.title}<ChevronRight size={16} /></button>
                {selected === i && <div className="pb-4 text-sm leading-6"><p>{task.detail}</p><Link className="underline" href="/signup" onClick={() => trackEvent("landing_task_inline_signup_click", { selected_task: task.type })}>Create a plan like this</Link></div>}
              </div>
            ))}
          </div>
        </section>
      </div>
      <p className="cf-tracks">Backend · Frontend · AI · Cybersecurity · Python</p>
      <div className="cf-hero-fade" aria-hidden="true" />
      <section className="cf-process" aria-label="How CodeForge works">
        <div><h2>Set your direction</h2><p>Start with the project or skill you want to work toward.</p></div>
        <div><h2>Open Today</h2><p>Pick up your next task, see the requirements and submit your work.</p></div>
        <div><h2>Follow the review</h2><p>Check the evidence and the task outcome separately in your workspace.</p></div>
      </section>
      <footer className="cf-home-bar justify-end gap-6 text-sm"><Link href="/legal/terms">Terms</Link><Link href="/legal/privacy">Privacy</Link><Link href="/legal/refund">Refund</Link></footer>
    </main>
  );
}
