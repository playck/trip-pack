import { Box, Container, Flex, Skeleton, VStack } from "@chakra-ui/react";

import PageLayout from "@/shared/components/layout/PageLayout";
import { TRIP_INFO_HEADER_HEIGHT } from "@/shared/constants/layout";

export default function PackingListSkeleton() {
  return (
    <PageLayout>
      {/* TripInfoHeader 자리 */}
      <Box
        as="header"
        w="full"
        h={`${TRIP_INFO_HEADER_HEIGHT}px`}
        bg="var(--tp-page-bg, white)"
        position="sticky"
        top={0}
        zIndex={99}
      >
        <Flex align="center" h="full">
          <Skeleton h="18px" w="160px" borderRadius="md" />
        </Flex>
      </Box>

      <Container maxW="6xl" pt={1} pb={6} px={0}>
        <VStack gap={4} align="stretch" pb="100px">
          {/* 챙긴 정도 + 분류 줄 자리 */}
          <Skeleton h="130px" w="full" borderRadius="2xl" />
          <Skeleton h="44px" w="full" borderRadius="xl" />

          {/* 섹션 자리 (준비물 / 쇼핑 / 할일) */}
          <Skeleton h="220px" w="full" borderRadius="xl" />
          <Skeleton h="180px" w="full" borderRadius="xl" />
          <Skeleton h="180px" w="full" borderRadius="xl" />
        </VStack>
      </Container>
    </PageLayout>
  );
}
