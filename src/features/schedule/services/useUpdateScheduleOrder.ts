import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toaster } from "@/shared/components/ui/toaster";
import { updateScheduleOrder } from "./api";

interface UpdateOrderParams {
  updates: Array<{ id: string; visitOrder: number }>;
  /** 주면 저장 알림에 "되돌리기"를 붙인다 */
  undoUpdates?: Array<{ id: string; visitOrder: number }>;
}

interface UseUpdateScheduleOrderOptions {
  onSuccess?: () => void;
}

export const useUpdateScheduleOrder = (
  tripId: string,
  options?: UseUpdateScheduleOrderOptions
) => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ updates }: UpdateOrderParams) =>
      updateScheduleOrder(updates),
    onSuccess: (_, { undoUpdates }) => {
      queryClient.invalidateQueries({
        queryKey: ["tripSchedules", tripId],
      });

      toaster.create({
        title: "일정 순서가 저장되었습니다",
        type: "success",
        duration: undoUpdates ? 6000 : 2000,
        action: undoUpdates && {
          label: "되돌리기",
          onClick: () => mutation.mutate({ updates: undoUpdates }),
        },
      });

      options?.onSuccess?.();
    },
    onError: (error: Error) => {
      toaster.create({
        title: "순서 저장 실패",
        description: error.message,
        type: "error",
        duration: 3000,
      });
    },
  });

  return mutation;
};
