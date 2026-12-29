import { VStack } from "@chakra-ui/react";

import type { PlaceResult } from "../../hooks";
import PlaceResultItem from "./PlaceResultItem";
import SearchStateMessage from "./SearchStateMessage";

interface PlaceSearchResultsProps {
  /** 지금 검색어. 비어 있으면 아직 검색 전 */
  query: string;
  results: PlaceResult[];
  isLoading: boolean;
  error: string | null;
  onSelectPlace: (place: PlaceResult) => void;
  /** 전달 시 각 결과 행에 ♡(가고 싶은 곳 담기) 버튼 노출 */
  onToggleWishlist?: (place: PlaceResult) => void;
  wishlistedPlaceIds?: Set<string>;
}

export default function PlaceSearchResults({
  query,
  results,
  isLoading,
  error,
  onSelectPlace,
  onToggleWishlist,
  wishlistedPlaceIds,
}: PlaceSearchResultsProps) {
  const hasResults = results.length > 0;
  const isShowResults = !isLoading && hasResults;

  return (
    <VStack align="stretch" gap={0} flex={1} overflow="auto">
      <SearchStateMessage
        isLoading={isLoading}
        hasResults={hasResults}
        hasSearchQuery={query.trim().length > 0}
        error={error}
      />

      {isShowResults &&
        results.map((place) => (
          <PlaceResultItem
            key={place.placeId}
            place={place}
            onClick={onSelectPlace}
            onToggleWishlist={onToggleWishlist}
            isWishlisted={wishlistedPlaceIds?.has(place.placeId) ?? false}
          />
        ))}
    </VStack>
  );
}
