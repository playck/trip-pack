import { Box, Flex, HStack, Text } from "@chakra-ui/react";
import { Check } from "lucide-react";

import { isPlainTheme, type AppTheme, type PlainTheme } from "@/shared/store/appThemeStore";
import { getTripArt } from "@/shared/utiles/tripArt";
import { getTripBackgroundImage } from "@/shared/utiles/tripImage";

const PREVIEW_REGION = "오사카";

/** 그림 없는 테마 미리보기: 짐 목록 머리와 체크 줄 하나. */
function PlainPreview({ theme }: { theme: PlainTheme }) {
  const isMono = theme === "mono";
  const isWidget = theme === "widget";
  const check = isWidget ? "teal.200" : "teal.600";

  return (
    <Box
      data-app-theme={theme}
      aria-hidden="true"
      bg="var(--tp-page-bg)"
      p={isMono ? 5 : 3}
      borderBottomWidth="1px"
      borderColor="gray.200"
    >
      <Box
        data-tp-surface={isWidget ? "dark" : undefined}
        bg="white"
        color="gray.900"
        borderRadius="20px"
        px={isMono ? 0 : 4}
        py={isMono ? 0 : 4}
      >
        <Text fontSize="xs" color="gray.600">
          오사카 우정여행
        </Text>
        <Text
          fontSize={theme === "card" ? "xl" : "40px"}
          fontWeight="800"
          lineHeight="1.2"
          letterSpacing="-0.04em"
        >
          {theme === "card" ? "짐 15개만 더 챙기면 돼요" : isMono ? "15" : "15개"}
        </Text>
        <Box h={isMono ? "3px" : "8px"} mt={3} borderRadius="full" bg="rgba(128,140,135,0.28)">
          <Box h="full" w="44%" borderRadius="full" bg={check} />
        </Box>
        <Flex
          mt={3}
          gap={2}
          align="center"
          justify={isMono ? "space-between" : undefined}
          flexDirection={isMono ? "row-reverse" : undefined}
        >
          <Flex
            boxSize={5}
            borderRadius={isWidget ? "7px" : "full"}
            bg={check}
            color={isWidget ? "teal.600" : "white"}
            align="center"
            justify="center"
          >
            <Check size={13} strokeWidth={3} />
          </Flex>
          <Text fontSize="sm">여권 챙기기</Text>
        </Flex>
      </Box>
    </Box>
  );
}

/**
 * 테마 미리보기. 감싸는 요소에 `data-app-theme` 를 붙여 그 안만 다른 테마로 그린다.
 * `teal.solid` 같은 시맨틱 토큰은 `<html>` 에서 이미 계산돼 안 바뀌므로 `teal.600` 처럼 숫자 토큰만 쓴다.
 */
export default function ThemePreview({ theme }: { theme: AppTheme }) {
  if (isPlainTheme(theme)) return <PlainPreview theme={theme} />;

  const isArt = theme === "art";
  const image = isArt
    ? getTripArt(PREVIEW_REGION)
    : getTripBackgroundImage({ id: "preview", regionName: PREVIEW_REGION });

  return (
    <Box
      data-app-theme={theme}
      aria-hidden="true"
      bg="var(--tp-page-bg)"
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
