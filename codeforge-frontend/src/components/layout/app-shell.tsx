"use client";

import { useCallback, useEffect, useState } from "react";
import GuidedTour from "@/components/onboarding/guided-tour";
import { usePathname } from "next/navigation";
import Sidebar from "@/components/layout/sidebar";
import MobileBottomNav from "@/components/layout/mobile-bottom-nav";
import AuthGuard from "@/components/auth/auth-guard";
import PublicRoute from "@/components/auth/public-route";
import NotificationBell from "@/components/notifications/notification-bell";
import { api } from "@/lib/api";
import "./workspace.css";

type AppShellProps = {
  children: React.ReactNode;
};

type GoalLike = {
  id?: string | number;
  status?: string;
  is_active?: boolean;
  deleted_at?: string | null;
};

export default function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();

  const [hasActiveGoal, setHasActiveGoal] = useState<boolean | null>(null);

  const isLandingPage = pathname === "/";
  const isLegalPage = pathname.startsWith("/legal");

  const isAuthPage =
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/verify-email";

  const loadGoalState = useCallback(async () => {
    try {
      const res = await api.get("/goals");
      const data = res.data;

      const goals: GoalLike[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.items)
          ? data.items
          : Array.isArray(data?.goals)
            ? data.goals
            : [];

      const activeGoal = goals.find((goal) => {
        if (goal.deleted_at) return false;

        const status = goal.status?.toLowerCase();

        return (
          goal.is_active === true ||
          status === "active" ||
          status === "in_progress" ||
          status === "ready"
        );
      });

      setHasActiveGoal(Boolean(activeGoal));
    } catch (error) {
      console.error("Failed to load goal state:", error);
      setHasActiveGoal(false);
    }
  }, []);

  useEffect(() => {
    if (isLandingPage || isLegalPage || isAuthPage) return;

    loadGoalState();

    window.addEventListener("codeforge:goal-created", loadGoalState);
    window.addEventListener("codeforge:goal-updated", loadGoalState);
    window.addEventListener("codeforge:goal-deleted", loadGoalState);

    return () => {
      window.removeEventListener("codeforge:goal-created", loadGoalState);
      window.removeEventListener("codeforge:goal-updated", loadGoalState);
      window.removeEventListener("codeforge:goal-deleted", loadGoalState);
    };
  }, [isLandingPage, isLegalPage, isAuthPage, loadGoalState]);

  if (isLandingPage) {
    return (
      <div className="min-h-screen bg-[var(--cf-bg)] text-[var(--cf-text)]">
        {children}
      </div>
    );
  }

  if (isLegalPage) {
    return <div className="cf-screen cf-documents">{children}</div>;
  }

  if (isAuthPage) {
    return (
      <div className="cf-screen cf-entry">
        <PublicRoute>{children}</PublicRoute>
      </div>
    );
  }

  return (
    <div className="cf-screen cf-workspace">
      <AuthGuard>
        <a className="cf-skip" href="#workspace">Skip to workspace</a>
        <Sidebar />
        <NotificationBell />

        <div id="workspace" tabIndex={-1} className="cf-workspace-content">
          <div className="cf-workspace-inner">{children}</div>
        </div>

        {hasActiveGoal !== null ? (
          <GuidedTour hasActiveGoal={hasActiveGoal} />
        ) : null}

        <MobileBottomNav />
      </AuthGuard>
    </div>
  );
}
