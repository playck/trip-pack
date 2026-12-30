import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toaster } from "@/shared/components/ui/toaster";

import { moveChecklistItem } from "../services/api";
import { queryKeys } from "./useTripChecklist";

/** 아이템을 다른 분류로 옮긴다. */
export function useMoveItem(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: moveChecklistItem,
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.tripChecklist(tripId),
      }),
    onError: (error) => {
      toaster.create({
        title: "아이템을 옮기지 못했습니다",
        description: error.message,
        type: "error",
        duration: 5000,
      });
    },
  });
}
