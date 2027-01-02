import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toaster } from "@/shared/components/ui/toaster";
import { createChecklistItems, updateChecklistItem } from "../services/api";
import { queryKeys } from "./useTripChecklist";
import type { UseUpdateItemParams } from "../../type";

interface UseCreateItemsOptions {
  onSuccess?: () => void;
}

/** 아이템 하나 또는 여러 개를 한 번에 추가한다. */
export function useCreateItems(
  tripId: string,
  options?: UseCreateItemsOptions,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createChecklistItems,
    onSuccess: (_, { items }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.tripChecklist(tripId),
      });
      toaster.create({
        title:
          items.length === 1
            ? `"${items[0].name}" 아이템을 추가했습니다`
            : `아이템 ${items.length}개를 추가했습니다`,
        type: "success",
        duration: 3000,
      });
      options?.onSuccess?.();
    },
    onError: (error) => {
      toaster.create({
        title: "아이템 추가에 실패했습니다",
        description: error.message,
        type: "error",
        duration: 5000,
      });
    },
  });
}

interface UseUpdateItemOptions {
  onSuccess?: (variables: UseUpdateItemParams) => void;
  onError?: (error: Error, variables: UseUpdateItemParams) => void;
  showToast?: boolean;
}

export function useUpdateItem(tripId?: string, options?: UseUpdateItemOptions) {
  const queryClient = useQueryClient();
  const { showToast = true } = options ?? {};

  return useMutation({
    mutationFn: ({ itemId, name, notes }: UseUpdateItemParams) => {
      return updateChecklistItem({ itemId, name, notes });
    },
    onSuccess: async (_, variables) => {
      // 기본 처리: query invalidation
      if (tripId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.tripChecklist(tripId),
        });
      }

      // 기본 처리: 성공 토스터
      if (showToast) {
        toaster.create({
          title: "아이템이 수정되었습니다",
          description: `"${variables.name}" 아이템이 성공적으로 수정되었습니다.`,
          type: "success",
          duration: 3000,
        });
      }

      // 커스텀 콜백 실행
      options?.onSuccess?.(variables);
    },
    onError: async (error, variables) => {
      // 기본 처리: 에러 토스터
      if (showToast) {
        toaster.create({
          title: "아이템 수정에 실패했습니다",
          description: error.message,
          type: "error",
          duration: 5000,
        });
      }

      // 커스텀 콜백 실행
      options?.onError?.(error, variables);
    },
  });
}
