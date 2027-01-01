import { useCallback, useEffect, useRef, useState } from "react";
import { Box, HStack, Spinner, Text, VStack } from "@chakra-ui/react";
import { APIProvider } from "@vis.gl/react-google-maps";
import BottomSheet from "@/shared/components/BottomSheet";
import Checkbox from "@/shared/components/Checkbox";
import { textColors } from "@/shared/constants/colors";
import { usePlaceTextSearch } from "../hooks/usePlaceTextSearch";
import type { ConfirmedPlace, PostPlace } from "../types";
import { buildSearchQuery, toConfirmedPlace } from "../utils/savedPlaces";

/** 찾은 위치와, 그 위치를 넣을 자리(게시물·장소 id). */
export interface FoundPlace {
  postId: string;
  placeId: string;
  confirmed: ConfirmedPlace;
}

interface BulkFindSheetProps {
  /** 비어 있으면 닫힌 상태 */
  targets: PostPlace[];
  onClose: () => void;
  confirmLabel: string;
  onConfirm: (found: FoundPlace[]) => void;
  isSaving?: boolean;
}

// 찾은 곳마다 상세 조회(과금 지점)가 한 번 나간다. 버튼 한 번에 쓰는 양을 묶어 둔다.
const MAX_PER_RUN = 10;
// 지도 스크립트가 막히면 준비 신호가 끝내 오지 않는다.
const READY_TIMEOUT_MS = 10_000;

type Result = ConfirmedPlace | "none" | "error";

/** 1순위 후보만 찾아 주소를 보여 주고, 사용자가 확인한 곳만 확정한다. */
function BulkFind({
  targets,
  onClose,
  confirmLabel,
  onConfirm,
  isSaving = false,
}: BulkFindSheetProps) {
  const { searchIds, fetchCandidate, isReady } = usePlaceTextSearch();
  // 열린 뒤 목록이 바뀌어도 찾는 대상은 그대로 둔다.
  const [items] = useState(() => targets.slice(0, MAX_PER_RUN));
  const [results, setResults] = useState<Record<string, Result>>({});
  const [excludedIds, setExcludedIds] = useState<string[]>([]);
  const didStart = useRef(false);
  const isMounted = useRef(false);

  const run = useCallback(async () => {
    for (const { place } of items) {
      if (!isMounted.current) return;
      let result: Result;
      try {
        const [first] = await searchIds(buildSearchQuery(place));
        result = first
          ? toConfirmedPlace(place.name, await fetchCandidate(first))
          : "none";
      } catch {
        result = "error";
      }
      setResults((prev) => ({ ...prev, [place.id]: result }));
    }
  }, [fetchCandidate, items, searchIds]);

  useEffect(() => {
    isMounted.current = true;
    if (isReady && !didStart.current) {
      didStart.current = true;
      void run();
    }
    return () => {
      isMounted.current = false;
    };
  }, [isReady, run]);

  useEffect(() => {
    if (isReady) return;
    const timer = setTimeout(
      () =>
        setResults(
          Object.fromEntries(items.map(({ place }) => [place.id, "error"])),
        ),
      READY_TIMEOUT_MS,
    );
    return () => clearTimeout(timer);
  }, [isReady, items]);

  const found = items.flatMap(({ post, place }): FoundPlace[] => {
    const result = results[place.id];
    return typeof result === "object" && !excludedIds.includes(place.id)
      ? [{ postId: post.id, placeId: place.id, confirmed: result }]
      : [];
  });
  const isDone = Object.keys(results).length === items.length;

  const toggle = (id: string) =>
    setExcludedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  return (
    <BottomSheet
      isOpen
      onClose={onClose}
      title="위치 한 번에 찾기"
      size="max"
      primaryButton={{
        text: `${confirmLabel} (${found.length})`,
        onClick: () => onConfirm(found),
        disabled: !isDone || found.length === 0,
        isLoading: isSaving,
      }}
    >
      <VStack align="stretch" gap={0} px={4} pb={4}>
        <Text fontSize="sm" color={textColors.muted} pb={2}>
          주소가 맞는지 보고, 다른 곳이면 체크를 풀어 주세요.
          {targets.length > MAX_PER_RUN &&
            ` 한 번에 ${MAX_PER_RUN}곳까지 찾아요.`}
        </Text>
        {items.map(({ place }) => {
          const result = results[place.id];
          const isFound = typeof result === "object";
          return (
            <HStack
              key={place.id}
              gap={3}
              py={3}
              borderBottomWidth="1px"
              borderColor="gray.100"
              _last={{ borderBottomWidth: 0 }}
            >
              <Box w={7} flexShrink={0} display="flex" justifyContent="center">
                {result === undefined ? (
                  <Spinner size="sm" color="teal.500" />
                ) : (
                  <Checkbox
                    isChecked={isFound && !excludedIds.includes(place.id)}
                    onChange={() => toggle(place.id)}
                    disabled={!isFound}
                  />
                )}
              </Box>
              <VStack align="stretch" gap={0.5} flex={1} minW={0}>
                <Text fontWeight="medium" color={textColors.secondary}>
                  {place.name}
                </Text>
                <Text fontSize="xs" color={textColors.muted}>
                  {result === undefined && "찾는 중이에요"}
                  {result === "none" && "찾지 못했어요. 저장한 게시물에서 직접 찾을 수 있어요"}
                  {result === "error" && "지금은 찾을 수 없어요"}
                  {isFound && (result.address ?? "주소 없음")}
                </Text>
              </VStack>
            </HStack>
          );
        })}
      </VStack>
    </BottomSheet>
  );
}

export default function BulkFindSheet(props: BulkFindSheetProps) {
  if (props.targets.length === 0) return null;

  return (
    <APIProvider apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? ""}>
      <BulkFind {...props} />
    </APIProvider>
  );
}
