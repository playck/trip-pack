import { useCallback } from "react";
import { useMapsLibrary } from "@vis.gl/react-google-maps";
import type { PlaceCandidate } from "../types";

const MAX_CANDIDATES = 3;

/**
 * 장소 찾기를 두 단계로 나눈다. 과금 등급이 필드로 정해지기 때문이다.
 *
 * 1. searchIds — 후보의 고유 번호만 받는다. `fields: ["id"]` 는 무제한 무료 등급.
 * 2. fetchCandidate — 화면에 보여 줄 후보만 주소·좌표를 조회한다. 최저 등급이고 유일한 과금 지점.
 *
 * 필드를 더하지 않는다. displayName·rating·photos 는 상위 등급이다.
 * APIProvider 안에서만 쓸 수 있다.
 */
export function usePlaceTextSearch() {
  const placesLib = useMapsLibrary("places");

  const searchIds = useCallback(
    async (query: string): Promise<google.maps.places.Place[]> => {
      if (!placesLib) throw new Error("PLACES_NOT_READY");

      const { places } = await placesLib.Place.searchByText({
        textQuery: query,
        fields: ["id"],
        maxResultCount: MAX_CANDIDATES,
        language: "ko",
      });

      return places;
    },
    [placesLib],
  );

  const fetchCandidate = useCallback(
    async (place: google.maps.places.Place): Promise<PlaceCandidate> => {
      await place.fetchFields({
        fields: ["formattedAddress", "location", "types"],
      });

      return {
        placeId: place.id,
        address: place.formattedAddress ?? null,
        lat: place.location?.lat() ?? null,
        lng: place.location?.lng() ?? null,
        types: place.types ?? [],
      };
    },
    [],
  );

  return { searchIds, fetchCandidate, isReady: !!placesLib };
}
