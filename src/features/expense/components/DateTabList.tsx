import { useEffect, useRef } from "react";
import { Box, Flex } from "@chakra-ui/react";
import { colors } from "@/shared/constants/colors";
import { HEADER_HEIGHT } from "@/shared/constants/layout";

interface DateItem {
  date: string;
  label: string;
  dayNumber: number;
}

interface DateTabListProps {
  dateList: DateItem[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

const ALL_DATE_TAB_VALUE = "all";

export default function DateTabList({
  dateList,
  selectedDate,
  onSelectDate,
}: DateTabListProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // 선택된 날짜 탭을 가운데로 — 긴 여행에서 오늘 탭이 화면 밖에 있지 않게
  useEffect(() => {
    const container = containerRef.current;
    const tab = container?.querySelector<HTMLElement>('[data-selected="true"]');
    if (!container || !tab) return;
    container.scrollTo({
      left: tab.offsetLeft - (container.clientWidth - tab.clientWidth) / 2,
      behavior: "smooth",
    });
  }, [selectedDate]);

  return (
    <Box
      ref={containerRef}
      position="sticky"
      top={`${HEADER_HEIGHT}px`}
      zIndex={10}
      overflowX="auto"
      overflowY="hidden"
      bg="var(--tp-page-bg, white)"
      borderBottom="1px solid"
      borderColor="gray.200"
      css={{
        "&::-webkit-scrollbar": {
          display: "none",
        },
        msOverflowStyle: "none",
        scrollbarWidth: "none",
      }}
    >
      <Flex gap={0} minW="max-content" px={0}>
        {/* 전체 탭 */}
        <Box
          py={2}
          px={3}
          borderBottom="2px solid"
          borderColor={
            selectedDate === ALL_DATE_TAB_VALUE
              ? colors.primary.palette
              : "transparent"
          }
          color={
            selectedDate === ALL_DATE_TAB_VALUE
              ? colors.primary.palette
              : "gray.600"
          }
          fontWeight={selectedDate === ALL_DATE_TAB_VALUE ? "bold" : "normal"}
          fontSize="sm"
          whiteSpace="nowrap"
          cursor="pointer"
          onClick={() => onSelectDate(ALL_DATE_TAB_VALUE)}
        >
          전체
        </Box>

        {/* 날짜별 탭 */}
        {dateList.map((dateItem) => (
          <Box
            key={dateItem.date}
            data-selected={selectedDate === dateItem.date}
            py={2}
            px={3}
            borderBottom="2px solid"
            borderColor={
              selectedDate === dateItem.date
                ? colors.primary.palette
                : "transparent"
            }
            color={
              selectedDate === dateItem.date
                ? colors.primary.palette
                : "gray.600"
            }
            fontWeight={selectedDate === dateItem.date ? "bold" : "normal"}
            fontSize="sm"
            whiteSpace="nowrap"
            cursor="pointer"
            onClick={() => onSelectDate(dateItem.date)}
          >
            {dateItem.label}
          </Box>
        ))}
      </Flex>
    </Box>
  );
}
