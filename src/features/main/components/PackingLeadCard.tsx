import { Progress, Text } from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

import { queryKeys } from "@/features/packing/list/hooks/useTripChecklist";
import { getTripChecklist } from "@/features/packing/list/services/api";
import { calculateChecklistProgress } from "@/features/packing/list/utils/progressCalculator";
import { colors } from "@/shared/constants/colors";

import LeadCard from "./LeadCard";

const NEXT_ITEM_COUNT = 3;

/** 출발 전 홈 카드: 짐이 얼마나 남았는지. */
export default function PackingLeadCard({ tripId }: { tripId: string }) {
  const navigate = useNavigate();
  // 실패해도 홈은 떠야 하므로 suspense 를 쓰지 않는다. 캐시는 짐 목록 화면과 같다.
  const { data: categories, isError } = useQuery({
    queryKey: queryKeys.tripChecklist(tripId),
    queryFn: () => getTripChecklist(tripId),
    meta: { persist: true },
  });

  const { totalItems, checkedItems, progressPercentage } =
    calculateChecklistProgress(categories ?? []);
  const left = totalItems - checkedItems;
  const nextItems = (categories ?? [])
    .flatMap((category) => category.items)
    .filter((item) => !item.is_checked)
    .slice(0, NEXT_ITEM_COUNT)
    .map((item) => item.name);

  const title = !categories
    ? isError
      ? "짐 목록을 불러오지 못했어요"
      : "짐 목록을 확인하고 있어요"
    : totalItems === 0
      ? "짐 목록이 비어 있어요"
      : left === 0
        ? "짐을 다 챙겼어요"
        : `짐 ${left}개 남았어요`;

  return (
    <LeadCard
      title={title}
      aside={totalItems > 0 ? `${checkedItems}/${totalItems}` : undefined}
      primary={{
        label: "짐 챙기기",
        onClick: () =>
          navigate({ to: "/packing/list/$tripId", params: { tripId } }),
      }}
      secondary={{
        label: "일정 짜기",
        onClick: () => navigate({ to: "/schedule/$tripId", params: { tripId } }),
      }}
    >
      {totalItems > 0 && (
        <Progress.Root
          mt={3}
          size="sm"
          value={progressPercentage}
          colorPalette={colors.primary.palette}
          aria-label="짐 챙긴 정도"
        >
          <Progress.Track borderRadius="full">
            <Progress.Range />
          </Progress.Track>
        </Progress.Root>
      )}
      {nextItems.length > 0 && (
        <Text mt={3} fontSize="sm" color="gray.600" lineClamp={1}>
          다음: {nextItems.join(", ")}
        </Text>
      )}
    </LeadCard>
  );
}
