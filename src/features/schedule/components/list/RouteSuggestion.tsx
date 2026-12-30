import { useMemo, useState } from "react";
import { Box, Button, Checkbox, Text, VStack } from "@chakra-ui/react";
import { Route } from "lucide-react";

import BottomSheet from "@/shared/components/BottomSheet";
import { colors } from "@/shared/constants/colors";

import { useUpdateScheduleOrder } from "../../services/useUpdateScheduleOrder";
import type { Schedule } from "../../types";
import {
  endsAtFixedPlace,
  formatDistance,
  suggestRoute,
} from "../../utils/route";
import { isMemo } from "../../utils/scheduleHelpers";

interface RouteSuggestionProps {
  tripId: string;
  schedules: Schedule[];
}

const toUpdates = (schedules: Schedule[]) =>
  schedules.map(({ id }, index) => ({ id, visitOrder: index + 1 }));

/** 순서를 바꾸면 덜 움직이는 날에만 나오는 제안. 새 순서를 보여주고 확인받은 뒤 바꾼다 */
export default function RouteSuggestion({
  tripId,
  schedules,
}: RouteSuggestionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [pickedKeepLast, setPickedKeepLast] = useState<boolean | null>(null);
  const keepLast = pickedKeepLast ?? endsAtFixedPlace(schedules);

  const free = useMemo(() => suggestRoute(schedules, false), [schedules]);
  const fixed = useMemo(() => suggestRoute(schedules, true), [schedules]);
  const suggestion = keepLast ? fixed : free;

  const { mutate, isPending } = useUpdateScheduleOrder(tripId, {
    onSuccess: () => setIsOpen(false),
  });

  // 버튼은 기본값(마지막 장소 고정 여부) 기준으로 나오고, 시트 안에서는 바꿔 볼 수 있다
  const offered = endsAtFixedPlace(schedules) ? fixed : free;
  if (!offered) return null;

  const places = (suggestion?.schedules ?? schedules).filter((s) => !isMemo(s));

  return (
    <>
      <Button
        mt={2}
        w="full"
        minH="44px"
        variant="ghost"
        color="gray.700"
        fontSize="sm"
        onClick={() => {
          setPickedKeepLast(null);
          setIsOpen(true);
        }}
      >
        <Route size={16} />
        순서를 바꾸면 {formatDistance(offered.before - offered.after)} 덜 움직여요
      </Button>

      <BottomSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="동선 정리"
        primaryButton={{
          text: "이 순서로 바꾸기",
          onClick: () =>
            suggestion &&
            mutate({
              updates: toUpdates(suggestion.schedules),
              undoUpdates: toUpdates(schedules),
            }),
          disabled: !suggestion,
          isLoading: isPending,
        }}
        secondaryButton={{ text: "취소", onClick: () => setIsOpen(false) }}
      >
        <VStack align="stretch" gap={4} px={4} pb={2}>
          <Box>
            <Text fontSize="lg" fontWeight="bold" color="gray.900">
              {suggestion
                ? `${formatDistance(suggestion.before)} → ${formatDistance(suggestion.after)}`
                : "지금 순서가 이미 짧아요"}
            </Text>
            <Text fontSize="sm" color="gray.600">
              직선거리로 계산했어요. 영업시간과 교통편은 확인해 주세요.
            </Text>
          </Box>

          <VStack as="ol" listStyleType="none" align="stretch" gap={2}>
            {places.map((place, index) => (
              <Text as="li" key={place.id} color="gray.900">
                <Text
                  as="span"
                  display="inline-block"
                  minW="28px"
                  fontWeight="bold"
                  color={`${colors.primary.palette}.700`}
                >
                  {index + 1}
                </Text>
                {place.place_name}
              </Text>
            ))}
          </VStack>

          <Checkbox.Root
            minH="44px"
            colorPalette={colors.primary.palette}
            checked={keepLast}
            onCheckedChange={(e) => setPickedKeepLast(!!e.checked)}
          >
            <Checkbox.HiddenInput />
            <Checkbox.Control />
            <Checkbox.Label>마지막 장소는 그대로 두기</Checkbox.Label>
          </Checkbox.Root>
        </VStack>
      </BottomSheet>
    </>
  );
}
