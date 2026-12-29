import { useEffect, useRef } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";

import { TRIP_INFO_HEADER_HEIGHT } from "@/shared/constants/layout";
import { colors } from "@/shared/constants/colors";

export interface CategoryChip {
  key: string;
  label: string;
  completed: number;
  total: number;
  /** 위에 이미 합계가 있는 "전체"는 숫자를 숨긴다 */
  hideCount?: boolean;
}

interface CategoryChipsProps {
  chips: CategoryChip[];
  selectedKey: string;
  onSelect: (key: string) => void;
}

/** 가로로 넘겨 고르는 분류 줄. 스크롤해도 머리글 아래에 남는다. */
export default function CategoryChips({
  chips,
  selectedKey,
  onSelect,
}: CategoryChipsProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // 고른 분류가 화면 밖에 있지 않게 가운데로
  useEffect(() => {
    const container = containerRef.current;
    const chip = container?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!container || !chip) return;
    container.scrollTo({
      left: chip.offsetLeft - (container.clientWidth - chip.clientWidth) / 2,
    });
  }, [selectedKey]);

  return (
    <Box
      ref={containerRef}
      position="sticky"
      top={`${TRIP_INFO_HEADER_HEIGHT}px`}
      zIndex={10}
      mx={-3}
      py={3}
      overflowX="auto"
      bg="var(--tp-page-bg, white)"
      css={{ scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none" } }}
    >
      <Flex gap={2} px={3} w="max-content">
        {chips.map((chip) => {
          const selected = chip.key === selectedKey;
          return (
            <Flex
              as="button"
              key={chip.key}
              aria-pressed={selected}
              align="center"
              gap={1.5}
              h="44px"
              px={4}
              borderRadius="xl"
              borderWidth="1px"
              borderColor={selected ? colors.primary.solid : "gray.200"}
              bg={selected ? colors.primary.solid : "white"}
              color={selected ? "white" : "gray.800"}
              cursor="pointer"
              onClick={() => onSelect(chip.key)}
            >
              <Text fontSize="sm" fontWeight="bold" whiteSpace="nowrap">
                {chip.label}
              </Text>
              {!chip.hideCount && (
                <Text fontSize="sm">
                  {chip.completed}/{chip.total}
                </Text>
              )}
            </Flex>
          );
        })}
      </Flex>
    </Box>
  );
}
