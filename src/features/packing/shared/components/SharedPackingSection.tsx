import { useImperativeHandle, useState } from "react";
import type { Ref } from "react";
import { Box, chakra, Text } from "@chakra-ui/react";
import { useNavigate } from "@tanstack/react-router";
import { ChevronRight, Users } from "lucide-react";

import CategoryThumb from "@/shared/components/CategoryThumb";
import ChecklistGroup from "@/shared/components/checklist/ChecklistGroup";
import { cardSurface } from "@/shared/constants/surface";
import { useAuth } from "@/shared/hooks/useAuth";

import type { SectionHandle } from "../../list/components/PackingSection";
import { useSharedItems } from "../hooks/useSharedItems";
import SharedItemList from "./SharedItemList";

interface SharedPackingSectionProps {
  ref?: Ref<SectionHandle>;
  tripId: string;
  isGrid: boolean;
  showUncheckedOnly: boolean;
}

/** 짐 화면의 공용 짐. 그리드에서는 한 줄 카드, 리스트에서는 펼친 목록. */
export default function SharedPackingSection({
  ref,
  tripId,
  isGrid,
  showUncheckedOnly,
}: SharedPackingSectionProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, isLoaded, isError } = useSharedItems(tripId);
  const [isExpanded, setIsExpanded] = useState(true);
  const toggle = () => setIsExpanded((prev) => !prev);

  useImperativeHandle(ref, () => ({ toggleAllCategories: toggle }));

  const completed = items.filter((item) => item.is_checked).length;
  const unassigned = items.filter((item) => !item.assignee_id).length;
  const openDetail = () =>
    navigate({ to: "/packing/shared/$tripId", params: { tripId } });

  if (!isGrid) {
    return (
      <ChecklistGroup
        name="공용 짐"
        icon={Users}
        completed={completed}
        total={items.length}
        isExpanded={isExpanded}
        onToggleExpand={toggle}
        onEdit={openDetail}
        isEmpty={false}
        emptyText=""
      >
        <SharedItemList
          tripId={tripId}
          userId={user?.id}
          showUncheckedOnly={showUncheckedOnly}
        />
      </ChecklistGroup>
    );
  }

  const status = !isLoaded
    ? isError
      ? "불러오지 못했어요"
      : "불러오고 있어요"
    : items.length === 0
      ? "한 명만 챙길 짐을 나눠 보세요"
      : unassigned > 0
        ? `${unassigned}개는 챙길 사람이 없어요`
        : completed === items.length
          ? "모두 챙겼어요"
          : "챙길 사람을 모두 정했어요";

  return (
    <chakra.button
      type="button"
      {...cardSurface}
      w="full"
      display="flex"
      alignItems="center"
      gap={3}
      // 바로 아래 카테고리 칸과 같은 간격으로 붙인다
      mb={-2.5}
      px={3.5}
      py={3.5}
      textAlign="left"
      cursor="pointer"
      onClick={openDetail}
    >
      <CategoryThumb icon={Users} />
      <Box flex={1} minW={0}>
        <Text fontSize="md" fontWeight="bold" color="gray.900">
          공용 짐
        </Text>
        <Text
          fontSize="sm"
          fontWeight={unassigned > 0 ? "semibold" : "normal"}
          color={unassigned > 0 ? "orange.700" : "gray.600"}
        >
          {status}
        </Text>
      </Box>
      {items.length > 0 && (
        <Text fontSize="sm" color="gray.600">
          {completed}/{items.length}
        </Text>
      )}
      <Box color="gray.500">
        <ChevronRight size={18} />
      </Box>
    </chakra.button>
  );
}
