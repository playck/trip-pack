import { createFileRoute } from "@tanstack/react-router";

import SharedPackingPage from "@/features/packing/shared/SharedPackingPage";
import { requireAuth } from "@/shared/utils/authGuard";

export const Route = createFileRoute("/packing/shared/$tripId")({
  component: SharedPackingPage,
  beforeLoad: requireAuth,
});
