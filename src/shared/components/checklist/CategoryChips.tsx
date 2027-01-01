import { Box, Flex, Text } from "@chakra-ui/react";

import { TRIP_INFO_HEADER_HEIGHT } from "@/shared/constants/layout";
import { colors } from "@/shared/constants/colors";
import ProgressRing from "@/shared/components/ProgressRing";
import ScrollRow from "@/shared/components/ScrollRow";
import { useAppTheme } from "@/shared/hooks/useAppTheme";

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
  const { theme, plain } = useAppTheme();

  return (
    <Box
      position="sticky"
      top={`${TRIP_INFO_HEADER_HEIGHT}px`}
      zIndex={10}
      mx={-3}
      py={plain === "mono" ? 0 : 3}
      borderBottomWidth={plain === "mono" ? "1px" : undefined}
      borderColor="gray.200"
      bg="var(--tp-page-bg, white)"
    >
      <ScrollRow selected={selectedKey}>
        <Flex
          gap={plain === "mono" ? 5 : 2}
          px={plain === "mono" ? 6 : 3}
          w="max-content"
        >
          {chips.map((chip) => {
            const selected = chip.key === selectedKey;
            const button = {
              as: "button" as const,
              "aria-pressed": selected,
              cursor: "pointer",
              onClick: () => onSelect(chip.key),
            };

            if (plain === "mono") {
              return (
                <Flex
                  key={chip.key}
                  {...button}
                  align="center"
                  h="48px"
                  borderBottomWidth="2px"
                  borderColor={selected ? "gray.900" : "transparent"}
                  fontSize="md"
                  fontWeight={selected ? "bold" : "medium"}
                  color={selected ? "gray.900" : "gray.600"}
                  whiteSpace="nowrap"
                >
                  {chip.label}
                </Flex>
              );
            }

            if (plain === "widget") {
              const left = chip.total - chip.completed;
              return (
                <Flex
                  key={chip.key}
                  {...button}
                  aria-label={`${chip.label}, ${left}개 남음`}
                  direction="column"
                  align="flex-start"
                  gap={2}
                  minW="104px"
                  px={3.5}
                  py={3}
                  borderRadius="22px"
                  bg={selected ? "teal.200" : "white"}
                  color="gray.900"
                >
                  <ProgressRing
                    value={chip.total ? (chip.completed / chip.total) * 100 : 0}
                    size={38}
                    thickness={6}
                    color="gray.900"
                    trackColor={selected ? "blackAlpha.200" : "gray.200"}
                  >
                    <Text fontSize="xs" fontWeight="bold">
                      {left}
                    </Text>
                  </ProgressRing>
                  <Text fontSize="sm" fontWeight="bold" whiteSpace="nowrap">
                    {chip.label}
                  </Text>
                </Flex>
              );
            }

            const isCard = plain === "card";
            const isArt = theme === "art";
            return (
              <Flex
                key={chip.key}
                {...button}
                align="center"
                gap={1.5}
                h="44px"
                px={4}
                borderRadius="xl"
                borderWidth={isCard ? undefined : "1px"}
                borderColor={
                  isArt
                    ? "transparent"
                    : selected
                      ? colors.primary.solid
                      : "gray.200"
                }
                bg={
                  !selected
                    ? "white"
                    : isCard
                      ? "gray.900"
                      : isArt
                        ? "var(--tp-now-bg)"
                        : colors.primary.solid
                }
                color={selected ? "white" : "gray.800"}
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
      </ScrollRow>
    </Box>
  );
}
