import { Box, Flex, IconButton, Text } from "@chakra-ui/react";
import { MoreVertical, Navigation } from "lucide-react";

import CategoryThumb from "@/shared/components/CategoryThumb";
import { colors } from "@/shared/constants/colors";

import { useScheduleContext } from "../../context";
import { getCategoryArt, getMemoIcon, getPlaceIcon } from "../../memoIcons";
import type { Schedule } from "../../types";
import { isMemo } from "../../utils/scheduleHelpers";

interface ScheduleItemProps {
  schedule: Schedule;
}

/** 일정 한 줄. 장소는 그림·길찾기까지, 메모는 글만. */
export default function ScheduleItem({ schedule }: ScheduleItemProps) {
  const { onScheduleClick, onOpenActionSheet, onFindWay, scheduleExpenses } =
    useScheduleContext();
  const memo = isMemo(schedule);
  const expenseAmount = scheduleExpenses?.[schedule.id] ?? 0;
  const details = [
    !memo && schedule.start_time?.slice(0, 5),
    expenseAmount > 0 && `${expenseAmount.toLocaleString()}원`,
  ].filter(Boolean);

  return (
    <Flex
      as="li"
      align="center"
      gap={1}
      pl={3}
      pr={1}
      py={2}
      minH="64px"
      bg="white"
      borderRadius="2xl"
      borderWidth="1px"
      borderColor="gray.200"
    >
      <Flex
        flex={1}
        minW={0}
        align="center"
        gap={3}
        cursor={memo ? "default" : "pointer"}
        onClick={memo ? undefined : () => onScheduleClick?.(schedule)}
      >
        <CategoryThumb
          icon={
            memo
              ? getMemoIcon(schedule.category)
              : getPlaceIcon(schedule.category)
          }
          art={memo ? undefined : getCategoryArt(schedule.category)}
        />
        <Box minW={0}>
          <Text
            className="selectable"
            fontSize="md"
            fontWeight={memo ? "medium" : "bold"}
            color="gray.900"
            lineHeight="1.35"
            lineClamp={memo ? undefined : 2}
          >
            {schedule.place_name}
          </Text>
          {details.length > 0 && (
            <Text fontSize="sm" color="gray.600">
              {details.join(" · ")}
            </Text>
          )}
          {!memo && schedule.notes && (
            <Text className="selectable" fontSize="sm" color="gray.600">
              {schedule.notes}
            </Text>
          )}
        </Box>
      </Flex>
      {!memo && onFindWay && (
        <IconButton
          aria-label={`${schedule.place_name} 길찾기`}
          variant="ghost"
          boxSize="44px"
          minW="44px"
          colorPalette={colors.primary.palette}
          onClick={() => onFindWay(schedule)}
        >
          <Navigation size={20} />
        </IconButton>
      )}
      {onOpenActionSheet && (
        <IconButton
          aria-label={memo ? "메모 관리" : "일정 관리"}
          variant="ghost"
          boxSize="44px"
          minW="36px"
          w="36px"
          color="gray.500"
          onClick={() => onOpenActionSheet(schedule)}
        >
          <MoreVertical size={18} />
        </IconButton>
      )}
    </Flex>
  );
}
