import * as Sentry from "@sentry/nextjs";

Sentry.init({
  enabled: process.env.NEXT_PUBLIC_CODEFORGE_DEMO !== "1",
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  integrations: [Sentry.replayIntegration()],
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.05 : 1,
  enableLogs: process.env.NODE_ENV !== "production",
  replaysSessionSampleRate: process.env.NODE_ENV === "production" ? 0.01 : 0.1,
  replaysOnErrorSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1,
  sendDefaultPii: false,
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
