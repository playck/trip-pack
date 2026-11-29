import { createFileRoute } from "@tanstack/react-router";
import SavedPostsPage from "@/features/saved-posts/SavedPostsPage";
import { requireAuth } from "@/shared/utils/authGuard";

export const Route = createFileRoute("/mypage/saved-posts")({
  component: SavedPostsPage,
  beforeLoad: requireAuth,
});
