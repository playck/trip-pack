import { Box, Flex, IconButton } from "@chakra-ui/react";
import { ChevronLeft, X } from "lucide-react";

import { TRIP_INFO_HEADER_HEIGHT } from "@/shared/constants/layout";

interface CreateTopBarProps {
  /** 0부터 */
  current: number;
  total: number;
  onBack: () => void;
}

/** 여행 만들기 머리글. 첫 단계에서는 닫기, 그 뒤로는 한 단계 뒤로 간다. */
export default function CreateTopBar({
  current,
  total,
  onBack,
}: CreateTopBarProps) {
  const isFirst = current === 0;

  return (
    <Flex
      as="header"
      align="center"
      h={`${TRIP_INFO_HEADER_HEIGHT}px`}
      pl={1}
      pr={5}
      gap={2}
      position="sticky"
      top={0}
      zIndex={99}
      bg="var(--tp-page-bg, white)"
    >
      <IconButton
        variant="ghost"
        boxSize="44px"
        color="gray.800"
        aria-label={isFirst ? "여행 만들기 닫기" : "이전 단계"}
        onClick={onBack}
      >
        {isFirst ? <X size={24} /> : <ChevronLeft size={24} />}
      </IconButton>
      <Flex
        flex={1}
        gap="5px"
        role="progressbar"
        aria-label="여행 만들기 진행"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current + 1}
      >
        {Array.from({ length: total }, (_, index) => (
          <Box
            key={index}
            flex={1}
            h="5px"
            borderRadius="full"
            overflow="hidden"
            bg="gray.300"
          >
            <Box
              h="full"
              borderRadius="full"
              bg="teal.solid"
              w={index <= current ? "100%" : "0%"}
              transition="width 0.3s ease-out"
            />
          </Box>
        ))}
      </Flex>
    </Flex>
  );
}
