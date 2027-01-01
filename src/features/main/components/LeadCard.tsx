import type { ReactNode } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { ChevronRight } from "lucide-react";

import { useAppTheme } from "@/shared/hooks/useAppTheme";

import type { Trip } from "../types";
import TripShortcuts from "./TripShortcuts";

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

interface LeadCardProps {
  trip: Trip;
  title: string;
  hideTitle?: boolean;
  /** 오른쪽 위 글. 옆의 화살표와 함께 누르면 열린다는 것을 알린다 */
  aside?: string;
  children?: ReactNode;
}

/** 홈 그림 아래에 걸치는 카드. 누르는 일은 홈(`mainPage`)이 그림과 함께 통째로 맡는다. */
export default function LeadCard({
  trip,
  title,
  hideTitle = false,
  aside = "여행 열기",
  children,
}: LeadCardProps) {
  const { plain } = useAppTheme();

  return (
    <Box
      as="section"
      position="relative"
      data-tp-surface={plain === "widget" ? "dark" : undefined}
      {...(plain ? PLAIN_STYLE[plain] : PICTURE_STYLE)}
    >
      <Flex justify="space-between" align="baseline" gap={3}>
        <Text
          as="h2"
          fontSize="xl"
          fontWeight="bold"
          color="gray.900"
          srOnly={hideTitle}
        >
          {title}
        </Text>
        <Flex align="center" ml="auto" flexShrink={0} color="gray.600">
          <Text fontSize="sm">{aside}</Text>
          <ChevronRight size={18} aria-hidden />
        </Flex>
      </Flex>
      {children}
      <TripShortcuts trip={trip} onDark={plain === "widget"} />
    </Box>
  );
}
