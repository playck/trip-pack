import { AbsoluteCenter, Box, Flex, ProgressCircle, Text } from "@chakra-ui/react";
import { useAtomValue } from "jotai";

import { colors } from "@/shared/constants/colors";
import { appThemeAtom } from "@/shared/store/appThemeStore";

import { getPackingTitle } from "../utils/packingTitle";
import type { ChecklistProgress } from "../utils/progressCalculator";

/** 가방 그림은 0~10개가 담긴 11장이다 (`public/trip-art/suitcase`) */
const SUITCASE_STEPS = 10;

/** 짐을 얼마나 챙겼는지. 그림 테마는 가방이 차오르고, 기본 테마는 동그란 진행률. */
export default function PackingHero({ progress }: { progress: ChecklistProgress }) {
  const isArt = useAtomValue(appThemeAtom) === "art";
  const { checkedItems, totalItems, progressPercentage } = progress;
  const title = getPackingTitle(progress);

  if (isArt) {
    // 하나라도 챙기면 하나는 보이고, 다 챙겨야만 가득 찬다
    const step =
      checkedItems === 0
        ? 0
        : Math.max(1, Math.floor((checkedItems / totalItems) * SUITCASE_STEPS));

    return (
      <Box
        mx={-3}
        px={5}
        pt={4}
        h="270px"
        bgColor="#14838C"
        bgImage={`url(/trip-art/suitcase/${step}.svg)`}
        bgSize="cover"
        backgroundPosition="center bottom"
        color="white"
      >
        <Text
          fontSize="3xl"
          lineHeight="1.2"
          fontFamily="var(--tp-title-font, inherit)"
        >
          {title}
        </Text>
        {totalItems > 0 && (
          <Text fontSize="md" fontWeight="bold">
            {checkedItems}/{totalItems}
          </Text>
        )}
      </Box>
    );
  }

  return (
    <Flex align="center" gap={5} px={2} py={4}>
      <ProgressCircle.Root
        value={progressPercentage}
        colorPalette={colors.primary.palette}
        aria-label="짐 챙긴 정도"
      >
        <ProgressCircle.Circle css={{ "--size": "96px", "--thickness": "10px" }}>
          <ProgressCircle.Track />
          <ProgressCircle.Range strokeLinecap="round" />
        </ProgressCircle.Circle>
        <AbsoluteCenter>
          <Text fontSize="lg" fontWeight="bold" color="gray.900">
            {checkedItems}/{totalItems}
          </Text>
        </AbsoluteCenter>
      </ProgressCircle.Root>
      <Text fontSize="2xl" fontWeight="bold" color="gray.900" lineHeight="1.3" wordBreak="keep-all">
        {title}
      </Text>
    </Flex>
  );
}
