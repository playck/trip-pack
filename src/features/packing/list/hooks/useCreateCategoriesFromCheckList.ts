import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toaster } from "@/shared/components/ui/toaster";
import { createCategoriesFromCheckList } from "../services/api";
import type { CategoryWithItems } from "../../type";

interface CreateCategoriesResult {
  successCount: number;
  mergedItemCount: number;
  totalCount: number;
  failedCategories: string[];
  skippedCategories: string[];
}

interface UseCreateCategoriesFromCheckListOptions {
  onSuccess?: (result: CreateCategoriesResult) => void;
  onError?: (error: Error) => void;
}

export const useCreateCategoriesFromCheckList = (
  tripId: string,
  options?: UseCreateCategoriesFromCheckListOptions,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (categories: (CategoryWithItems & { category_type?: string })[]) => {
      return createCategoriesFromCheckList(tripId, categories);
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({
        queryKey: ["tripChecklist", tripId],
      });
      queryClient.invalidateQueries({
        queryKey: ["shoppingChecklist", tripId],
      });
      queryClient.invalidateQueries({
        queryKey: ["todoChecklist", tripId],
      });

      const {
        successCount,
        mergedItemCount,
        skippedCategories,
        failedCategories,
      } = result;

      const added = [
        successCount > 0 && `카테고리 ${successCount}개`,
        mergedItemCount > 0 && `기존 카테고리에 아이템 ${mergedItemCount}개`,
      ].filter(Boolean);

      if (failedCategories.length > 0) {
        toaster.create({
          title:
            added.length > 0
              ? "일부 카테고리를 추가하지 못했습니다"
              : "카테고리 추가 실패",
          description: `실패: ${failedCategories.join(", ")}`,
          type: "error",
          duration: 3000,
        });
      } else if (added.length > 0) {
        toaster.create({
          title: `${added.join(", ")}를 추가했습니다`,
          type: "success",
          duration: 3000,
        });
      } else if (skippedCategories.length > 0) {
        toaster.create({
          title: "이미 모두 목록에 있습니다",
          description: skippedCategories.join(", "),
          type: "warning",
          duration: 3000,
        });
      }

      options?.onSuccess?.(result);
    },
    onError: (error: Error) => {
      toaster.create({
        title: "카테고리 추가 실패",
        description: error.message || "다시 시도해주세요.",
        type: "error",
        duration: 3000,
      });

      options?.onError?.(error);
    },
  });
};
