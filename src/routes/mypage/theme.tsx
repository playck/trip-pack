import { createFileRoute } from "@tanstack/react-router";
import ThemePage from "@/features/mypage/ThemePage";
import { requireAuth } from "@/shared/utils/authGuard";

export const Route = createFileRoute("/mypage/theme")({
  component: ThemePage,
  beforeLoad: requireAuth,
});
