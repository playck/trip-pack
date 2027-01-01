import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createWishlist } from "@/features/schedule/services/wishlistApi";
import type { PlaceToAdd } from "../types";
import { toWishlistParams } from "../utils/savedPlaces";

/** 장소들을 여행의 '가고 싶은 곳'에 담고, 담지 못한 개수를 돌려준다. */
export function useAddPlacesToTrip() {
  const queryClient = useQueryClient();

  return useCallback(
    async (tripId: string, places: PlaceToAdd[]): Promise<number> => {
      // 정렬 순서를 서버 기준으로 하나씩 계산하므로 차례로 넣는다.
      let failed = 0;
      for (const item of places) {
        try {
          await createWishlist(toWishlistParams(tripId, item));
        } catch {
          failed += 1;
        }
      }

      await queryClient.invalidateQueries({
        queryKey: ["tripWishlists", tripId],
      });

      return failed;
    },
    [queryClient],
  );
}
