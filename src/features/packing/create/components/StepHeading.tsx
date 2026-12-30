import { useEffect, useRef } from "react";
import { Box, chakra, Flex, Text } from "@chakra-ui/react";
import { useAtomValue } from "jotai";
import { Pencil } from "lucide-react";

import { useAppTheme } from "@/shared/hooks/useAppTheme";

import { Step, type StepValue } from "../constants";
import { packingCreateAtom } from "../store/packingCreateAtom";
import { shortRange } from "../utils/tripDates";

interface StepHeadingProps {
  step: StepValue;
  title: string;
  hint: string;
  onEdit: (step: StepValue) => void;
}

/** 질문과, 앞에서 고른 답. 답을 누르면 그 단계로 돌아가 고친다. */
export default function StepHeading({
  step,
  title,
  hint,
  onEdit,
}: StepHeadingProps) {
  const { theme, plain } = useAppTheme();
  const state = useAtomValue(packingCreateAtom);
  const titleRef = useRef<HTMLHeadingElement>(null);

  // 단계가 바뀐 것을 화면 읽기 프로그램도 알게 한다
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, [step]);

  const [firstCompanion, ...others] = state.companionTypes;
  const answers = [
    { step: Step.REGION, name: "여행지", text: state.region?.name },
    { step: Step.DATE, name: "날짜", text: shortRange(state.dates) },
    {
      step: Step.COMPANION,
      name: "일행",
      text:
        state.companion === "alone"
          ? "혼자"
          : firstCompanion &&
            (others.length > 0
              ? `${firstCompanion} 외 ${others.length}`
              : firstCompanion),
    },
  ].filter((answer) => answer.step < step && answer.text);

  const isWidget = plain === "widget";
  const isMono = plain === "mono";

  return (
    <Box
      data-tp-surface={isWidget ? "dark" : undefined}
      mx={isWidget ? "var(--tp-gutter)" : 0}
      px={5}
      pt={isWidget ? 5 : 3}
      pb={isWidget ? 5 : 0}
      borderRadius={isWidget ? "28px" : undefined}
    >
      {answers.length > 0 && (
        <Flex gap={1.5} wrap="wrap" mb={isWidget ? 4 : 3}>
          {answers.map((answer) => (
            <chakra.button
              key={answer.name}
              type="button"
              display="inline-flex"
              alignItems="center"
              gap={1.5}
              h="36px"
              px={3.5}
              borderRadius="full"
              bg="var(--tp-card-bg)"
              boxShadow="inset 0 0 0 1px var(--tp-card-line)"
              fontSize="sm"
              fontWeight="semibold"
              color="gray.800"
              cursor="pointer"
              aria-label={`${answer.name} ${answer.text} 바꾸기`}
              onClick={() => onEdit(answer.step)}
            >
              {answer.text}
              <Box color="gray.500" aria-hidden="true">
                <Pencil size={12} />
              </Box>
            </chakra.button>
          ))}
        </Flex>
      )}
      <Text
        as="h1"
        ref={titleRef}
        tabIndex={-1}
        outline="none"
        fontSize={isMono ? "34px" : theme === "art" ? "28px" : "26px"}
        fontFamily="var(--tp-title-font, inherit)"
        fontWeight="var(--tp-title-weight, 700)"
        lineHeight="1.28"
        letterSpacing={isMono ? "-0.045em" : undefined}
        wordBreak="keep-all"
        color="gray.900"
      >
        {title}
      </Text>
      <Text mt={1.5} fontSize="15px" color="gray.600" wordBreak="keep-all">
        {hint}
      </Text>
    </Box>
  );
}
