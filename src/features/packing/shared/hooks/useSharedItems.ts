import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { toaster } from "@/shared/components/ui/toaster";
import { useTripMembers } from "@/features/trip-members/hooks/useTripMembers";

import { queryKeys } from "../../list/hooks/useTripChecklist";
import type { ChecklistItem, NewItem } from "../../type";
import {
  assignSharedItem,
  checkSharedItem,
  claimSharedItem,
  createSharedItems,
  deleteSharedItem,
  getSharedItems,
  moveToSharedItems,
  type SharedItem,
} from "../services/api";

export const sharedItemsKey = (tripId: string) =>
  ["tripSharedItems", tripId] as const;

export function useSharedItems(tripId: string) {
  // 실패해도 내 짐 목록은 떠야 하므로 suspense 를 쓰지 않는다
  const { data, isError } = useQuery({
    queryKey: sharedItemsKey(tripId),
    queryFn: () => getSharedItems(tripId),
    meta: { persist: true },
  });
  const { data: members = [] } = useTripMembers(tripId);
  const items = data ?? [];

  return {
    items,
    myItems: items.filter((item) => item.is_mine),
    members,
    isError,
    isLoaded: data !== undefined,
    /** 혼자 가는 여행에서는 숨긴다. 일행이 나가고 남은 짐은 계속 보여준다 */
    isVisible: members.length > 1 || items.length > 0,
  };
}

/** 공용 짐을 바꾸는 요청. 끝나면 성공이든 실패든 일행이 바꾼 내용까지 다시 받는다. */
function useSharedMutation<T>(
  tripId: string,
  mutationFn: (variables: T) => Promise<void>,
  errorTitle: string,
  successTitle?: (variables: T) => string,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: (_, variables) => {
      if (!successTitle) return;
      toaster.create({
        title: successTitle(variables),
        type: "success",
        duration: 3000,
      });
    },
    onError: (error) => {
      toaster.create({
        title: errorTitle,
        description: error.message,
        type: "error",
        duration: 5000,
      });
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: sharedItemsKey(tripId) }),
  });
}

export const useCreateSharedItems = (tripId: string) =>
  useSharedMutation(
    tripId,
    (items: NewItem[]) => createSharedItems(tripId, items),
    "공용 짐을 추가하지 못했어요",
    (items) => `공용 짐 ${items.length}개를 추가했어요`,
  );

export const useClaimSharedItem = (tripId: string) =>
  useSharedMutation(tripId, claimSharedItem, "공용 짐을 맡지 못했어요");

export const useAssignSharedItem = (tripId: string) =>
  useSharedMutation(
    tripId,
    ({ itemId, assigneeId }: { itemId: string; assigneeId: string | null }) =>
      assignSharedItem(itemId, assigneeId),
    "챙길 사람을 바꾸지 못했어요",
  );

export const useDeleteSharedItem = (tripId: string) =>
  useSharedMutation(tripId, deleteSharedItem, "공용 짐을 지우지 못했어요");

/** 내 짐 목록과 같이 누르는 즉시 체크한다. 실패하면 되돌린다. */
export function useCheckSharedItem(tripId: string) {
  const queryClient = useQueryClient();
  const queryKey = sharedItemsKey(tripId);

  return useMutation({
    mutationFn: ({ itemId, isChecked }: { itemId: string; isChecked: boolean }) =>
      checkSharedItem(itemId, isChecked),
    onMutate: async ({ itemId, isChecked }) => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<SharedItem[]>(queryKey, (items) =>
        items?.map((item) =>
          item.id === itemId ? { ...item, is_checked: isChecked } : item,
        ),
      );
    },
    onError: (error) => {
      toaster.create({
        title: "체크하지 못했어요",
        description: error.message,
        type: "error",
        duration: 5000,
      });
      queryClient.invalidateQueries({ queryKey });
    },
  });
}

export function useMoveToSharedItems(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (item: ChecklistItem) => moveToSharedItems(tripId, item),
    onSuccess: (_, { name }) => {
      toaster.create({
        title: `"${name}"을(를) 공용 짐으로 옮겼어요`,
        description: "이제 일행에게도 보여요.",
        type: "success",
        duration: 3000,
      });
    },
    onError: (error) => {
      toaster.create({
        title: "공용 짐으로 옮기지 못했어요",
        description: error.message,
        type: "error",
        duration: 5000,
      });
    },
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: sharedItemsKey(tripId) }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.tripChecklist(tripId),
        }),
      ]),
  });
}
