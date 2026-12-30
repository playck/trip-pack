import { Box, Flex, Text } from "@chakra-ui/react";
import { useAtomValue } from "jotai";

import ScrollRow from "@/shared/components/ScrollRow";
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
  const theme = useAtomValue(appThemeAtom);
  const isBoxed = theme === "art" || theme === "widget";

  const selectedStyle = isBoxed
    ? {
        bg: "var(--tp-now-bg)",
        color: "var(--tp-now-fg)",
        borderRadius: "2xl",
      }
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
      <ScrollRow selected={selected} smooth>
        <Flex
          bg={isBoxed ? "white" : undefined}
          borderRadius={isBoxed ? "2xl" : undefined}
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
                borderBottomWidth={isBoxed ? undefined : "3px"}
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
      </ScrollRow>
    </Box>
  );
}
