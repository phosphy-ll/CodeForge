"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import LogoutButton from "@/components/ui/logout-button";
import { getMe } from "@/lib/user";
import SidebarIcon from "@/components/layout/sidebar-icon";
import { useTheme } from "@/components/theme/theme-provider";

const navSections = [
  {
    label: "Workspace",
    items: [
      { name: "Today", href: "/today", iconSrc: "/icons/toda.svg" },
      { name: "Dashboard", href: "/dashboard", iconSrc: "/icons/dashboard.svg" },
      { name: "Roadmap", href: "/roadmap", iconSrc: "/icons/roadmap.svg" },
    ],
  },
  {
    label: "Training",
    items: [
      { name: "Practice", href: "/practice", iconSrc: "/icons/practice.svg" },
      { name: "AI Coach", href: "/ai-coach", iconSrc: "/icons/ai-coach.svg" },
      { name: "Exams", href: "/exams", iconSrc: "/icons/exam.svg" },
      { name: "Submissions", href: "/submissions", iconSrc: "/icons/tasks.svg" },
      { name: "Verification", href: "/verification", iconSrc: "/icons/tasks.svg" },
      { name: "Weakness Map", href: "/weakness-map", iconSrc: "/icons/weakness_map.svg" },
    ],
  },
  {
    label: "Progress",
    items: [
      { name: "Leaderboard", href: "/leaderboard", iconSrc: "/icons/leaderboard.svg" },
      { name: "Achievements", href: "/achievements", iconSrc: "/icons/achievements.svg" },
    ],
  },
  {
    label: "Account",
    items: [
      { name: "Subscription", href: "/subscription", iconSrc: "/icons/subscription.svg" },
      { name: "Settings", href: "/settings", iconSrc: "/icons/settings.svg" },
    ],
  },
] as const;

type MeUser = {
  id: number;
  email: string;
  username: string;
  role?: string;
  subscription_tier?: string;
};

export default function Sidebar() {
  const { theme } = useTheme();
  const pathname = usePathname();


  const [user, setUser] = useState<MeUser | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadMe() {
      try {
        const data = await getMe();
        if (mounted) setUser(data);
      } catch {
        if (mounted) setUser(null);
      }
    }

    loadMe();

    return () => {
      mounted = false;
    };
  }, []);

  const subscriptionTier = (user?.subscription_tier || "free").toLowerCase();
  const isUltra = subscriptionTier === "ultra";

  return (
    <aside className="cf-rail fixed inset-y-0 left-0 z-50 hidden w-48 flex-col border-r border-[var(--cf-border)] bg-[var(--cf-bg-secondary)] md:flex">
      <Link href="/today" className="flex h-14 shrink-0 items-center gap-3 border-b border-[var(--cf-border)] px-5 font-bold">
        <Image className="cf-brand-mark" src={theme === "dark" ? "/logo-dark.svg" : "/logo-light.svg"} alt="" width={25} height={25} /> CodeForge
      </Link>
      <nav aria-label="Workspace" className="custom-sidebar-scroll flex-1 overflow-auto px-3 py-4">
        {navSections.map(section => (
          <div key={section.label} className="mb-3">
            <p className="cf-label px-2 pb-1">{section.label}</p>
            {section.items.map(item => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className="cf-nav-link">
                <span className="flex h-5 w-5 items-center"><SidebarIcon src={item.iconSrc} active={active} /></span>{item.name}
              </Link>;
            })}
          </div>
        ))}
      </nav>
      <div className="space-y-2 border-t border-[var(--cf-border)] p-3 text-sm">
        {user && <p className="truncate font-semibold">{user.username}</p>}
        {!isUltra && <Link className="block text-[var(--cf-accent)]" href="/subscription">View plans</Link>}
        <LogoutButton />
      </div>
    </aside>
  );
}
