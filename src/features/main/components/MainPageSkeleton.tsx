import { Box, Skeleton, VStack } from "@chakra-ui/react";

import { useAppTheme } from "@/shared/hooks/useAppTheme";

export default function MainPageSkeleton() {
  const { plain } = useAppTheme();

  if (plain) {
    return (
      <VStack gap={4} align="stretch" px={4} pt="58px">
        <Skeleton h="88px" w="70%" borderRadius="2xl" />
        <Skeleton h="240px" w="full" borderRadius="3xl" />
        <Skeleton h="120px" w="full" borderRadius="3xl" />
      </VStack>
    );
  }

  return (
    <Box mt="calc(-1 * env(safe-area-inset-top))">
      <Skeleton h="380px" w="full" borderRadius="0" />
      <VStack gap={6} align="stretch" px={4} mt="-72px" position="relative">
        <Skeleton h="180px" w="full" borderRadius="2xl" />
        <Skeleton h="120px" w="full" borderRadius="xl" />
      </VStack>
    </Box>
  );
}
