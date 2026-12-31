import { useEffect, useState, useRef, useMemo, useCallback } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Box, Flex, Text } from "@chakra-ui/react";
import { useAtom } from "jotai";
import dayjs from "dayjs";
import { Check } from "lucide-react";
import { useAuth } from "@/shared/hooks/useAuth";
import { scheduleTripNotification } from "@/shared/utils/nativeMessage";

import useGenerateCheckList from "../hooks/useGenerateCheckList";
import {
  packingCreateAtom,
  INITIAL_PACKING_CREATE_STATE,
} from "../store/packingCreateAtom";
import { useCreateTrip } from "../services/useCreateTrip";
import { countItems } from "../utils/countItems";
import { shortRange } from "../utils/tripDates";
import { FooterButton } from "./StepFooter";

/** 목록에 차례로 보여줄 분류 수. 저장이 끝나는 시간에 맞춘 값이라 다 보여주지 않는다 */
const SHOWN_CATEGORIES = 5;
const CHECK_INTERVAL_MS = 320;

type Status = "saving" | "done" | "error";

export default function LastStep() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [packingCreateState, setPackingCreateState] =
    useAtom(packingCreateAtom);
  const [status, setStatus] = useState<Status>("saving");
  const [checkedCount, setCheckedCount] = useState(0);
  const { handleSetUpCheckList } = useGenerateCheckList(packingCreateState);

  const hasExecutedRef = useRef(false);

  const completePackingState = useMemo(
    () => ({
      ...packingCreateState,
      generatedCheckList:
        packingCreateState.startMode === "template"
          ? packingCreateState.generatedCheckList
          : handleSetUpCheckList(),
      tripTitle: packingCreateState.region?.name ?? "",
    }),
    [packingCreateState, handleSetUpCheckList],
  );

  const categories = completePackingState.generatedCheckList ?? [];
  const shown = categories.slice(0, SHOWN_CATEGORIES);

  // 담는 분류를 하나씩 체크해 보여준다
  useEffect(() => {
    const timer = setInterval(
      () => setCheckedCount((count) => Math.min(count + 1, SHOWN_CATEGORIES)),
      CHECK_INTERVAL_MS,
    );
    return () => clearInterval(timer);
  }, []);

  const handleSuccess = useCallback(
    (_: unknown, tripId: string) => {
      setStatus("done");

      const tripTitle = packingCreateState.region?.name ?? "";
      const startDate = packingCreateState.dates.startDate;

      if (startDate) {
        scheduleTripNotification({
          tripId,
          tripTitle,
          // toISOString()은 UTC라 KST 로컬 자정이 전날로 바뀐다 — DB 저장(tripAdapter)과 같은 로컬 포맷 사용
          startDate: dayjs(startDate).format("YYYY-MM-DD"),
        });
      }

      setTimeout(() => {
        setPackingCreateState(INITIAL_PACKING_CREATE_STATE);
        navigate({
          to: "/packing/list/$tripId",
          params: { tripId },
          search: { tripTitle },
        });
      }, 1500);
    },
    [
      setPackingCreateState,
      navigate,
      packingCreateState.region?.name,
      packingCreateState.dates.startDate,
    ],
  );

  const { mutate: createTripMutation } = useCreateTrip({
    packingCreateState: completePackingState,
    userId: user?.id ?? "",
    onSuccess: handleSuccess,
    onError: () => setStatus("error"),
    onTripLimitExceeded: () => {
      navigate({ to: "/" });
    },
  });

  useEffect(() => {
    if (hasExecutedRef.current) return;
    if (!user?.id) return;

    hasExecutedRef.current = true;

    createTripMutation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // 고른 답이 남아 있으므로 처음부터 다시 고르지 않고 저장만 다시 한다
  const handleRetry = () => {
    setStatus("saving");
    setCheckedCount(0);
    createTripMutation();
  };

  const region = packingCreateState.region;
  const restCount = categories.length - shown.length;

  return (
    <Flex
      direction="column"
      justify="center"
      minH="calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom))"
      px={5}
      py={10}
    >
      <Text fontSize="44px" lineHeight="1" aria-hidden="true">
        {region?.flag}
      </Text>
      <Text
        as="h1"
        role="status"
        mt={4}
        fontSize="26px"
        fontFamily="var(--tp-title-font, inherit)"
        fontWeight="var(--tp-title-weight, 700)"
        lineHeight="1.3"
        wordBreak="keep-all"
        whiteSpace="pre-line"
        color="gray.900"
      >
        {status === "error"
          ? "여행을 만들지 못했어요"
          : status === "done"
            ? `${region?.name ?? "여행"} 준비물\n${countItems(categories)}개를 담았어요`
            : `${region?.name ?? "여행"} 준비물을\n담고 있어요`}
      </Text>
      <Text mt={1.5} fontSize="15px" color="gray.600">
        {status === "error"
          ? "고른 내용은 그대로 있어요. 다시 시도해 주세요"
          : shortRange(packingCreateState.dates)}
      </Text>

      {status !== "error" && (
        <Box
          as="ul"
          listStyleType="none"
          mt={6}
          px={5}
          py={2}
          borderRadius="var(--tp-card-radius)"
          bg="var(--tp-card-bg)"
          boxShadow="inset 0 0 0 1px var(--tp-card-line)"
          aria-hidden="true"
        >
          {shown.map((category, index) => {
            const isChecked = status === "done" || index < checkedCount;
            return (
              <Flex
                as="li"
                key={category.categoryName}
                align="center"
                gap={3}
                minH="52px"
              >
                <Flex
                  boxSize="26px"
                  align="center"
                  justify="center"
                  borderRadius="var(--tp-check-radius, 6px)"
                  bg={isChecked ? "teal.solid" : "gray.100"}
                  color={isChecked ? "teal.contrast" : "transparent"}
                  transition="background-color 0.2s"
                >
                  <Check size={16} strokeWidth={3} />
                </Flex>
                <Text flex={1} fontSize="16px" fontWeight="semibold" truncate>
                  {category.categoryName}
                </Text>
                <Text fontSize="15px" color="gray.600">
                  {category.items.length}개
                </Text>
              </Flex>
            );
          })}
          {restCount > 0 && (
            <Text py={3} fontSize="14px" color="gray.600">
              그 밖에 {restCount}개 카테고리
            </Text>
          )}
        </Box>
      )}

      {status === "error" && (
        <Box mt={8}>
          <FooterButton onClick={handleRetry}>다시 시도</FooterButton>
          <FooterButton
            variant="plain"
            mt={1}
            color="gray.800"
            onClick={() => navigate({ to: "/main" })}
          >
            홈으로
          </FooterButton>
        </Box>
      )}
    </Flex>
  );
}
