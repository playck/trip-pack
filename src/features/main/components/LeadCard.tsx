import type { ReactNode } from "react";
import { Box, Button, Flex, Text } from "@chakra-ui/react";

import { colors } from "@/shared/constants/colors";
import { useAppTheme } from "@/shared/hooks/useAppTheme";

interface LeadAction {
  label: string;
  onClick: () => void;
}

const PICTURE_STYLE = {
  mx: 4,
  mt: "-72px",
  p: 4,
  bg: "white",
  borderRadius: "2xl",
  boxShadow: "lg",
};
const PLAIN_STYLE = {
  card: { mx: 4, p: 5, bg: "white", borderRadius: "24px" },
  mono: { px: 6, mt: 7 },
  widget: { mx: 3.5, px: 5, pt: 4, pb: 5, borderBottomRadius: "28px" },
};
const BUTTON_RADIUS = { card: "16px", mono: "full", widget: "17px" };

interface LeadCardProps {
  title: string;
  hideTitle?: boolean;
  aside?: string;
  children?: ReactNode;
  primary: LeadAction;
  secondary?: LeadAction;
}

/** 홈 그림 아래에 걸치는 카드. "지금 할 일" 하나와 버튼 두 개. */
export default function LeadCard({
  title,
  hideTitle = false,
  aside,
  children,
  primary,
  secondary,
}: LeadCardProps) {
  const { plain } = useAppTheme();
  const button = {
    h: plain ? "52px" : "48px",
    fontSize: "md",
    fontWeight: "bold",
    borderRadius: plain ? BUTTON_RADIUS[plain] : "xl",
    colorPalette: colors.primary.palette,
  };

  return (
    <Box
      as="section"
      position="relative"
      data-tp-surface={plain === "widget" ? "dark" : undefined}
      {...(plain ? PLAIN_STYLE[plain] : PICTURE_STYLE)}
    >
      <Flex
        justify="space-between"
        align="baseline"
        gap={3}
        srOnly={hideTitle}
      >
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
        <Button flex={3} {...button} onClick={primary.onClick}>
          {primary.label}
        </Button>
        {secondary && (
          <Button
            flex={2}
            {...button}
            variant="subtle"
            onClick={secondary.onClick}
          >
            {secondary.label}
          </Button>
        )}
      </Flex>
    </Box>
  );
}
