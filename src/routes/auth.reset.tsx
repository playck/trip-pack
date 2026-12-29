import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/auth/reset")({
  component: lazyRouteComponent(() => import("@/features/auth/reset/ResetPasswordPage")),
});
