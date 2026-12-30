import { Box, chakra, Flex } from "@chakra-ui/react";
import { useAtom } from "jotai";

import ScrollRow from "@/shared/components/ScrollRow";

import { packingCreateAtom } from "../store/packingCreateAtom";
import { getNights, nightsLabel, withNights } from "../utils/tripDates";

const NIGHTS = [0, 1, 2, 3, 4, 5, 6, 7];

/** 가는 날을 고르면 나오는 기간 버튼. 오는 날을 달력에서 찾지 않아도 된다. */
export default function NightsRow() {
  const [{ dates }, setPackingState] = useAtom(packingCreateAtom);
  const { startDate } = dates;
  if (!startDate) return null;
  const nights = getNights(dates);

  return (
    <Box
      mx="calc(-1 * var(--tp-gutter))"
      pb={3}
      role="group"
      aria-label="여행 기간"
    >
      <ScrollRow selected={String(nights)} smooth>
        <Flex gap={2} px="var(--tp-gutter)" w="max-content">
          {NIGHTS.map((value) => {
            const isSelected = value === nights;
            return (
              <chakra.button
                key={value}
                type="button"
                flexShrink={0}
                h="42px"
                px={4}
                borderRadius="full"
                fontSize="15px"
                fontWeight="semibold"
                bg={isSelected ? "var(--tp-pick-bg)" : "var(--tp-card-bg)"}
                color={isSelected ? "var(--tp-pick-fg)" : "gray.800"}
                boxShadow={
                  isSelected
                    ? "inset 0 0 0 2px var(--tp-pick-line)"
                    : "inset 0 0 0 1px var(--chakra-colors-gray-200)"
                }
                cursor="pointer"
                aria-pressed={isSelected}
                onClick={() =>
                  setPackingState((prev) => ({
                    ...prev,
                    dates: withNights(startDate, value),
                  }))
                }
              >
                {nightsLabel(value)}
              </chakra.button>
            );
          })}
        </Flex>
      </ScrollRow>
    </Box>
  );
}
