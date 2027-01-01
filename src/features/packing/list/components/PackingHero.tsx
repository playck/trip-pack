import { AbsoluteCenter, Box, Flex, Progress, ProgressCircle, Text } from "@chakra-ui/react";

import { colors } from "@/shared/constants/colors";
import { useAppTheme } from "@/shared/hooks/useAppTheme";
import type { PlainTheme } from "@/shared/store/appThemeStore";

import { getPackingTitle } from "../utils/packingTitle";
import type { ChecklistProgress } from "../utils/progressCalculator";

/** 가방 그림은 0~10개가 담긴 11장이다 (`public/trip-art/suitcase`) */
const SUITCASE_STEPS = 10;

/** 오른쪽 위 보기 방식 버튼(`ViewModeToggle`) 자리 */
const TOGGLE_SPACE = "112px";

/** 칸이 이보다 많으면 한 칸이 너무 얇아져 막대 하나로 그린다 */
const MAX_PIPS = 40;

/** 그림 없는 테마: 남은 개수를 글자로 크게. */
function PlainPackingHero({
  theme,
  progress,
}: {
  theme: PlainTheme;
  progress: ChecklistProgress;
}) {
  const { checkedItems, totalItems, progressPercentage } = progress;
  const left = totalItems - checkedItems;
  const title = getPackingTitle(progress);
  // 셀 것이 없거나 다 챙겼으면 숫자 0 대신 문장을 쓴다
  const showNumber = left > 0;

  if (theme === "card") {
    return (
      <Box px={2} pt={2} pb={3}>
        <Text
          pr={TOGGLE_SPACE}
          fontSize="28px"
          fontWeight="bold"
          lineHeight="1.3"
          color="gray.900"
          whiteSpace="pre-line"
          wordBreak="keep-all"
        >
          {showNumber ? `짐 ${left}개만 더\n챙기면 돼요` : title}
        </Text>
        {totalItems > 0 && (
          <Flex align="center" gap={3} mt={4}>
            <PackingBar value={progressPercentage} h="8px" />
            <Text fontSize="sm" fontWeight="bold" color="gray.700">
              {checkedItems}/{totalItems}
            </Text>
          </Flex>
        )}
      </Box>
    );
  }

  if (theme === "mono") {
    return (
      <Box px={3} pt={4} pb={3}>
        <Flex align="flex-end" justify="space-between" gap={3}>
          {showNumber ? (
            <Box>
              <Text fontSize="md" color="gray.600">
                남은 짐
              </Text>
              <Text
                fontSize="72px"
                fontWeight="bold"
                lineHeight="1.05"
                letterSpacing="-0.05em"
                color="gray.900"
              >
                {left}
              </Text>
            </Box>
          ) : (
            <Text
              pr={totalItems > 0 ? 0 : TOGGLE_SPACE}
              fontSize="30px"
              fontWeight="bold"
              lineHeight="1.3"
              wordBreak="keep-all"
              color="gray.900"
            >
              {title}
            </Text>
          )}
          {totalItems > 0 && (
            <Text fontSize="sm" color="gray.600" pb={2} flexShrink={0}>
              {totalItems}개 중 {checkedItems}개 챙김
            </Text>
          )}
        </Flex>
        {totalItems > 0 && (
          <Flex mt={4}>
            <PackingBar value={progressPercentage} h="3px" />
          </Flex>
        )}
      </Box>
    );
  }

  return (
    <Box data-tp-surface="dark" borderRadius="28px" px={5} py={5}>
      <Flex align="flex-end" justify="space-between" gap={3}>
        <Box>
          {showNumber && (
            <Text fontSize="sm" color="gray.600">
              남은 짐
            </Text>
          )}
          <Text
            pr={totalItems > 0 ? 0 : TOGGLE_SPACE}
            wordBreak="keep-all"
            fontSize={showNumber ? "54px" : "28px"}
            fontWeight="800"
            lineHeight="1.1"
            letterSpacing="-0.05em"
          >
            {showNumber ? `${left}개` : title}
          </Text>
        </Box>
        {totalItems > 0 && (
          <Text fontSize="sm" color="gray.600" pb={1.5}>
            {checkedItems}/{totalItems}
          </Text>
        )}
      </Flex>
      {totalItems > MAX_PIPS ? (
        <Flex mt={4}>
          <PackingBar value={progressPercentage} h="12px" />
        </Flex>
      ) : (
        totalItems > 0 && (
          <Flex gap="3px" mt={4} aria-hidden="true">
            {Array.from({ length: totalItems }, (_, i) => (
              <Box
                key={i}
                flex={1}
                h="26px"
                borderRadius="4px"
                bg={i < checkedItems ? "teal.solid" : "teal.subtle"}
              />
            ))}
          </Flex>
        )
      )}
    </Box>
  );
}

function PackingBar({ value, h }: { value: number; h: string }) {
  return (
    <Progress.Root
      flex={1}
      value={value}
      colorPalette={colors.primary.palette}
      aria-label="짐 챙긴 정도"
    >
      <Progress.Track h={h} borderRadius="full" bg="gray.200" boxShadow="none">
        <Progress.Range />
      </Progress.Track>
    </Progress.Root>
  );
}

/** 짐을 얼마나 챙겼는지. 그림 테마는 가방이 차오르고, 예전 테마는 동그란 진행률, 나머지는 큰 글자. */
export default function PackingHero({ progress }: { progress: ChecklistProgress }) {
  const { theme, plain } = useAppTheme();
  const { checkedItems, totalItems, progressPercentage } = progress;
  const title = getPackingTitle(progress);

  if (plain) return <PlainPackingHero theme={plain} progress={progress} />;

  if (theme === "art") {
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
          pr={TOGGLE_SPACE}
          fontSize="3xl"
          wordBreak="keep-all"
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
    <Flex align="center" gap={5} px={2} pt={8} pb={4}>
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
