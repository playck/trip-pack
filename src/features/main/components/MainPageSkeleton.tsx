import { Box, Skeleton, VStack } from "@chakra-ui/react";

export default function MainPageSkeleton() {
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
