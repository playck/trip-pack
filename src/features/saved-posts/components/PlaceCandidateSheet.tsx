import { useCallback, useEffect, useRef, useState } from "react";
import { Box, Button, HStack, Input, Text, VStack } from "@chakra-ui/react";
import { APIProvider } from "@vis.gl/react-google-maps";
import BottomSheet from "@/shared/components/BottomSheet";
import LoadingSpinner from "@/shared/components/LoadingSpinner";
import { textColors } from "@/shared/constants/colors";
import { openExternalUrl } from "@/shared/utils/nativeMessage";
import { usePlaceTextSearch } from "../hooks/usePlaceTextSearch";
import type { PlaceCandidate } from "../types";

interface PlaceCandidateSheetProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery: string;
  onSelect: (candidate: PlaceCandidate, query: string) => void;
}

type Status = "idle" | "loading" | "done" | "error";

// 구글 지도로 넘기는 것은 무료다. 사진·평점·후기는 거기서 본다.
const googleMapsUrl = (query: string, placeId: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    query,
  )}&query_place_id=${encodeURIComponent(placeId)}`;

function CandidateSearch({
  initialQuery,
  onSelect,
}: Pick<PlaceCandidateSheetProps, "initialQuery" | "onSelect">) {
  const { searchIds, fetchCandidate, isReady } = usePlaceTextSearch();
  const [query, setQuery] = useState(initialQuery);
  const [searchedQuery, setSearchedQuery] = useState("");
  const [found, setFound] = useState<google.maps.places.Place[]>([]);
  const [candidates, setCandidates] = useState<PlaceCandidate[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const didAutoSearch = useRef(false);

  const runSearch = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      setStatus("loading");
      setCandidates([]);
      try {
        const places = await searchIds(trimmed);
        setFound(places);
        setSearchedQuery(trimmed);
        // 1순위만 먼저 조회한다 — 상세 조회가 유일한 과금 지점이다.
        setCandidates(
          places.length > 0 ? [await fetchCandidate(places[0])] : [],
        );
        setStatus("done");
      } catch {
        setFound([]);
        setStatus("error");
      }
    },
    [fetchCandidate, searchIds],
  );

  const loadMore = useCallback(async () => {
    const next = found[candidates.length];
    if (!next) return;

    setIsLoadingMore(true);
    try {
      const candidate = await fetchCandidate(next);
      setCandidates((prev) => [...prev, candidate]);
    } catch {
      setStatus("error");
    } finally {
      setIsLoadingMore(false);
    }
  }, [candidates.length, fetchCandidate, found]);

  // 열릴 때 검색어가 있으면 한 번만 자동 검색한다.
  useEffect(() => {
    if (!isReady || didAutoSearch.current || !initialQuery.trim()) return;
    didAutoSearch.current = true;
    void runSearch(initialQuery);
  }, [initialQuery, isReady, runSearch]);

  return (
    <VStack align="stretch" gap={3} px={4} pb={4}>
      <HStack gap={2}>
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && void runSearch(query)}
          placeholder="장소 이름과 지역"
        />
        <Button
          colorPalette="teal"
          onClick={() => void runSearch(query)}
          disabled={!isReady || !query.trim() || status === "loading"}
        >
          검색
        </Button>
      </HStack>

      {status === "loading" && <LoadingSpinner />}

      {status === "done" && candidates.length === 0 && (
        <Text fontSize="sm" color={textColors.muted}>
          결과가 없어요. 검색어를 바꿔 보세요
        </Text>
      )}

      {status === "error" && (
        <Text fontSize="sm" color={textColors.muted}>
          지금은 장소를 찾을 수 없어요. 잠시 후 다시 시도해 주세요
        </Text>
      )}

      {candidates.map((candidate) => (
        <Box
          key={candidate.placeId}
          p={3}
          borderRadius="lg"
          borderWidth="1px"
          borderColor="gray.200"
        >
          <Text fontWeight="medium" color={textColors.secondary}>
            {candidate.address ?? "주소 없음"}
          </Text>
          <HStack gap={2} mt={2}>
            <Button
              size="sm"
              colorPalette="teal"
              onClick={() => onSelect(candidate, searchedQuery)}
            >
              이 장소로 저장
            </Button>
            <Button
              size="sm"
              variant="ghost"
              colorPalette="gray"
              onClick={() =>
                openExternalUrl(googleMapsUrl(searchedQuery, candidate.placeId))
              }
            >
              구글 지도에서 확인
            </Button>
          </HStack>
        </Box>
      ))}

      {status === "done" && candidates.length < found.length && (
        <Button
          variant="surface"
          colorPalette="gray"
          onClick={() => void loadMore()}
          loading={isLoadingMore}
        >
          다른 후보 보기
        </Button>
      )}
    </VStack>
  );
}

/** 시트가 열릴 때만 지도 스크립트를 불러온다. 목록 화면에서는 불러오지 않는다. */
export default function PlaceCandidateSheet({
  isOpen,
  onClose,
  initialQuery,
  onSelect,
}: PlaceCandidateSheetProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="장소 찾기" size="max">
      {apiKey ? (
        <APIProvider apiKey={apiKey}>
          <CandidateSearch initialQuery={initialQuery} onSelect={onSelect} />
        </APIProvider>
      ) : (
        <Text px={4} pb={4} fontSize="sm" color={textColors.muted}>
          지금은 장소를 찾을 수 없어요. 잠시 후 다시 시도해 주세요
        </Text>
      )}
    </BottomSheet>
  );
}
