import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/auth/forgot")({
  component: lazyRouteComponent(() => import("@/features/auth/reset/ForgotPasswordPage")),
});
