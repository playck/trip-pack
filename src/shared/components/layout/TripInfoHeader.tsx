import { Box, Flex, IconButton, Text } from "@chakra-ui/react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

import { TRIP_INFO_HEADER_HEIGHT } from "@/shared/constants/layout";

interface TripInfoHeaderProps {
  title: string;
  subTitle?: string;
  rightAction?: React.ReactNode;
}

/** 짐·일정·경비 화면의 머리글. 왼쪽 화살표는 홈으로 간다. */
export default function TripInfoHeader({
  title,
  subTitle,
  rightAction,
}: TripInfoHeaderProps) {
  return (
    <Box
      as="header"
      mx={-3}
      px={1}
      h={`${TRIP_INFO_HEADER_HEIGHT}px`}
      bg="var(--tp-page-bg, white)"
      position="sticky"
      top={0}
      zIndex={99}
    >
      <Flex align="center" h="full">
        <IconButton asChild variant="ghost" boxSize="44px" color="gray.800">
          <Link to="/main" aria-label="여행 목록으로">
            <ChevronLeft size={24} />
          </Link>
        </IconButton>
        <Box flex={1} minW={0}>
          <Text
            as="h1"
            fontSize="md"
            fontWeight="bold"
            color="gray.900"
            lineHeight="1.3"
            truncate
          >
            {title}
          </Text>
          {subTitle && (
            <Text fontSize="xs" color="gray.600" lineHeight="1.3" truncate>
              {subTitle}
            </Text>
          )}
        </Box>
        {rightAction}
      </Flex>
    </Box>
  );
}
