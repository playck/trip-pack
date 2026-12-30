import { Box, HStack, Text, Spinner } from "@chakra-ui/react";
import { colors, textColors } from "@/shared/constants/colors";

interface SearchStateMessageProps {
  isLoading: boolean;
  hasResults: boolean;
  hasSearchQuery: boolean;
  error: string | null;
}

export default function SearchStateMessage({
  isLoading,
  hasResults,
  hasSearchQuery,
  error,
}: SearchStateMessageProps) {
  if (isLoading) {
    return (
      <HStack justify="center" py={8}>
        <Spinner size="sm" colorPalette={colors.primary.palette} />
        <Text fontSize="sm" color={textColors.muted}>
          검색 중...
        </Text>
      </HStack>
    );
  }

  if (error) {
    return (
      <Box py={8} textAlign="center" role="alert">
        <Text fontSize="sm" color={textColors.muted}>
          {error}
        </Text>
      </Box>
    );
  }

  const showNoResults = !hasResults && hasSearchQuery;
  if (showNoResults) {
    return (
      <Box py={8} textAlign="center">
        <Text fontSize="sm" color={textColors.muted}>
          검색 결과가 없습니다
        </Text>
        <Text mt={1} fontSize="sm" color={textColors.muted}>
          다른 이름으로 찾거나 분류를 전체로 바꿔보세요. 여행지 나라 안의 장소만
          찾을 수 있어요.
        </Text>
      </Box>
    );
  }

  const showEmptyState = !hasResults && !hasSearchQuery;
  if (showEmptyState) {
    return (
      <Box py={8} textAlign="center">
        <Text fontSize="sm" color={textColors.muted}>
          방문할 장소를 검색해보세요!
        </Text>
      </Box>
    );
  }

  return null;
}
