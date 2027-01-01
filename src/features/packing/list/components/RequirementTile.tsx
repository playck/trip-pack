import type { ReactNode } from "react";
import { chakra, HStack, Text } from "@chakra-ui/react";

import { borderColors, colors, textColors } from "@/shared/constants/colors";

interface RequirementTileProps {
  label: string;
  value: ReactNode;
  sub: string;
  /** 색은 조치가 필요할 때만 붙는다 */
  isValueAttention?: boolean;
  isSubAttention?: boolean;
  /** 없으면 누를 수 없는 칸 */
  onClick?: () => void;
  /** 글 길이에 맞춘 칸 너비 비율 */
  grow: number;
}

/** 출발 전에 볼 정보 한 칸: 이름, 짧은 값, 보조 설명. 자세한 내용은 눌러서 시트로 본다. */
export default function RequirementTile({
  label,
  value,
  sub,
  isValueAttention,
  isSubAttention,
  onClick,
  grow,
}: RequirementTileProps) {
  return (
    <chakra.button
      type="button"
      disabled={!onClick}
      onClick={onClick}
      display="flex"
      flexDirection="column"
      alignItems="stretch"
      justifyContent="flex-start"
      flex={`${grow} 1 0`}
      minW={0}
      px={2.5}
      py={2}
      textAlign="left"
      cursor={onClick ? "pointer" : "default"}
      _notFirst={{
        borderLeftWidth: "1px",
        borderLeftColor: borderColors.subtle,
      }}
      _active={onClick && { bg: "gray.100" }}
      _focusVisible={{
        outline: "2px solid",
        outlineColor: `${colors.primary.palette}.500`,
        outlineOffset: "-2px",
      }}
    >
      <Text fontSize="xs" lineHeight="1.4" color={textColors.muted} truncate>
        {label}
      </Text>
      <HStack
        gap={1}
        minH="20px"
        fontSize="sm"
        fontWeight="semibold"
        lineHeight="1.4"
        letterSpacing="-0.02em"
        wordBreak="keep-all"
        color={isValueAttention ? "orange.700" : textColors.primary}
      >
        {value}
      </HStack>
      <Text
        fontSize="xs"
        fontWeight={isSubAttention ? "semibold" : "normal"}
        lineHeight="1.4"
        letterSpacing="-0.02em"
        wordBreak="keep-all"
        lineClamp={2}
        color={isSubAttention ? "orange.700" : textColors.muted}
      >
        {sub}
      </Text>
    </chakra.button>
  );
}
