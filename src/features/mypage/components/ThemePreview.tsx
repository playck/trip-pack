import { Box, Flex, HStack, Text } from "@chakra-ui/react";
import { Check } from "lucide-react";

import type { AppTheme } from "@/shared/store/appThemeStore";
import { getTripArt } from "@/shared/utiles/tripArt";
import { getTripBackgroundImage } from "@/shared/utiles/tripImage";

const PREVIEW_REGION = "오사카";

/**
 * 테마 미리보기. 감싸는 요소에 `data-app-theme` 를 붙여 그 안만 다른 테마로 그린다.
 * `teal.solid` 같은 시맨틱 토큰은 `<html>` 에서 이미 계산돼 안 바뀌므로 `teal.600` 처럼 숫자 토큰만 쓴다.
 */
export default function ThemePreview({ theme }: { theme: AppTheme }) {
  const isArt = theme === "art";
  const image = isArt
    ? getTripArt(PREVIEW_REGION)
    : getTripBackgroundImage({ id: "preview", regionName: PREVIEW_REGION });

  return (
    <Box
      data-app-theme={theme}
      aria-hidden="true"
      bg={isArt ? "gray.50" : "white"}
      p={3}
      borderBottomWidth="1px"
      borderColor="gray.200"
    >
      <Flex
        h="112px"
        borderRadius="xl"
        overflow="hidden"
        align="end"
        p={3}
        bgColor="gray.600"
        bgImage={
          isArt
            ? `linear-gradient(90deg, rgba(18,38,42,0.72), rgba(18,38,42,0) 80%), url(${image})`
            : `linear-gradient(135deg, rgba(0,0,0,0.3), rgba(0,0,0,0.5)), url(${image})`
        }
        bgSize="cover"
        backgroundPosition="center"
      >
        <Text
          color="white"
          fontSize="lg"
          fontFamily="var(--tp-title-font, inherit)"
          fontWeight="var(--tp-title-weight, 700)"
        >
          오사카 우정여행
        </Text>
      </Flex>

      <HStack mt={3} justify="space-between">
        <HStack gap={2}>
          <Flex
            boxSize={5}
            borderRadius="full"
            bg="teal.600"
            color="white"
            align="center"
            justify="center"
          >
            <Check size={13} strokeWidth={3} />
          </Flex>
          <Text fontSize="sm" color="gray.700">
            여권 챙기기
          </Text>
        </HStack>
        <Text
          fontSize="xs"
          fontWeight="bold"
          color="teal.700"
          bg="teal.100"
          px={2}
          py={1}
          borderRadius="md"
        >
          D-25
        </Text>
      </HStack>
    </Box>
  );
}
