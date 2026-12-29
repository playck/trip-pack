import type { ReactNode } from "react";
import { Box, Button, Flex, Text } from "@chakra-ui/react";

import { colors } from "@/shared/constants/colors";

interface LeadAction {
  label: string;
  onClick: () => void;
}

interface LeadCardProps {
  title: string;
  aside?: string;
  children?: ReactNode;
  primary: LeadAction;
  secondary: LeadAction;
}

/** 홈 그림 아래에 걸치는 카드. "지금 할 일" 하나와 버튼 두 개. */
export default function LeadCard({
  title,
  aside,
  children,
  primary,
  secondary,
}: LeadCardProps) {
  return (
    <Box
      as="section"
      position="relative"
      mx={4}
      mt="-72px"
      p={4}
      bg="white"
      borderRadius="2xl"
      boxShadow="lg"
    >
      <Flex justify="space-between" align="baseline" gap={3}>
        <Text as="h2" fontSize="xl" fontWeight="bold" color="gray.900">
          {title}
        </Text>
        {aside && (
          <Text fontSize="sm" color="gray.600" flexShrink={0}>
            {aside}
          </Text>
        )}
      </Flex>
      {children}
      <Flex gap={2} mt={4}>
        <Button
          flex={3}
          h="48px"
          fontSize="md"
          fontWeight="bold"
          borderRadius="xl"
          colorPalette={colors.primary.palette}
          onClick={primary.onClick}
        >
          {primary.label}
        </Button>
        <Button
          flex={2}
          h="48px"
          fontSize="md"
          fontWeight="bold"
          borderRadius="xl"
          variant="subtle"
          colorPalette={colors.primary.palette}
          onClick={secondary.onClick}
        >
          {secondary.label}
        </Button>
      </Flex>
    </Box>
  );
}
