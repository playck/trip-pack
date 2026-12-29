import { useEffect, useRef } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { useAtomValue } from "jotai";

import { TRIP_INFO_HEADER_HEIGHT } from "@/shared/constants/layout";
import { colors } from "@/shared/constants/colors";
import { appThemeAtom } from "@/shared/store/appThemeStore";

export interface DayTab {
  value: string;
  /** 윗줄: 요일 또는 "오늘" */
  label: string;
  /** 아랫줄: 날짜 숫자 */
  main: string;
}

interface DayTabsProps {
  tabs: DayTab[];
  selected: string;
  onSelect: (value: string) => void;
}

/** 일정·경비가 함께 쓰는 날짜 줄. 스크롤해도 머리글 아래에 남는다. */
export default function DayTabs({ tabs, selected, onSelect }: DayTabsProps) {
  const isArt = useAtomValue(appThemeAtom) === "art";
  const containerRef = useRef<HTMLDivElement>(null);

  // 선택된 날짜를 가운데로 — 긴 여행에서 오늘이 화면 밖에 있지 않게
  useEffect(() => {
    const container = containerRef.current;
    const tab = container?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!container || !tab) return;
    container.scrollTo({
      left: tab.offsetLeft - (container.clientWidth - tab.clientWidth) / 2,
      behavior: "smooth",
    });
  }, [selected]);

  const selectedStyle = isArt
    ? { bg: "orange.600", color: "white", borderRadius: "xl" }
    : { color: colors.primary.fg, borderColor: colors.primary.solid };

  return (
    <Box
      position="sticky"
      top={`${TRIP_INFO_HEADER_HEIGHT}px`}
      zIndex={9}
      mx={-3}
      px={3}
      py={1.5}
      bg="var(--tp-page-bg, white)"
    >
      <Flex
        ref={containerRef}
        position="relative"
        overflowX="auto"
        bg={isArt ? "white" : undefined}
        borderRadius={isArt ? "2xl" : undefined}
        borderWidth={isArt ? "1px" : undefined}
        borderColor="gray.200"
        css={{
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": { display: "none" },
        }}
      >
        {tabs.map((tab) => {
          const isSelected = tab.value === selected;
          return (
            <Flex
              as="button"
              key={tab.value}
              aria-pressed={isSelected}
              direction="column"
              align="center"
              justify="center"
              flex="1 0 56px"
              h="54px"
              cursor="pointer"
              color="gray.700"
              borderBottomWidth={isArt ? undefined : "3px"}
              borderColor="gray.200"
              {...(isSelected && selectedStyle)}
              onClick={() => onSelect(tab.value)}
            >
              <Text fontSize="xs" lineHeight="1.3">
                {tab.label}
              </Text>
              <Text
                fontSize="lg"
                lineHeight="1.2"
                fontFamily="var(--tp-title-font, inherit)"
                fontWeight="var(--tp-title-weight, 700)"
              >
                {tab.main}
              </Text>
            </Flex>
          );
        })}
      </Flex>
    </Box>
  );
}
