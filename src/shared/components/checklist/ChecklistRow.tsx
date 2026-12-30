import type { ReactNode } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { Check } from "lucide-react";

import { colors } from "@/shared/constants/colors";
import { useAppTheme } from "@/shared/hooks/useAppTheme";

interface ChecklistRowProps {
  name: string;
  checked: boolean;
  onToggle: () => void;
  /** 이름 아래 줄 (담당자 등) */
  below?: ReactNode;
  /** 오른쪽 배지·버튼. 눌러도 체크되지 않는다 */
  children?: ReactNode;
}

/** 짐·쇼핑·할일이 함께 쓰는 체크 줄. 이름까지 눌러도 체크된다. */
export default function ChecklistRow({
  name,
  checked,
  onToggle,
  below,
  children,
}: ChecklistRowProps) {
  const { plain } = useAppTheme();
  const isMono = plain === "mono";

  const box = (
    <Flex
      boxSize="24px"
      flexShrink={0}
      align="center"
      justify="center"
      borderRadius="var(--tp-check-radius, 7px)"
      borderWidth="2px"
      borderColor={checked ? colors.primary.solid : "gray.400"}
      bg={checked ? colors.primary.solid : "white"}
      color={plain === "widget" ? "teal.200" : "white"}
      transition="background 0.15s ease"
    >
      {checked && <Check size={15} strokeWidth={3.5} />}
    </Flex>
  );

  return (
    <Flex
      align="center"
      gap={2}
      minH="52px"
      _notFirst={
        plain ? undefined : { borderTopWidth: "1px", borderColor: "gray.100" }
      }
    >
      <Flex
        as="button"
        role="checkbox"
        aria-checked={checked}
        aria-label={name}
        flex={1}
        minW={0}
        minH="52px"
        py={2}
        gap={3}
        align="center"
        textAlign="left"
        cursor="pointer"
        onClick={onToggle}
      >
        {!isMono && box}
        <Box minW={0}>
          <Text
            fontSize={isMono ? "lg" : "md"}
            textDecoration={isMono && checked ? "line-through" : undefined}
            fontWeight={checked ? "normal" : plain ? "semibold" : "medium"}
            color={checked ? "gray.500" : "gray.800"}
            lineHeight="1.35"
          >
            {name}
          </Text>
          {below}
        </Box>
      </Flex>
      {children}
      {/* 흑백 테마는 글자가 먼저 읽히게 체크를 맨 오른쪽에 둔다. 읽어 주는 건 위 버튼 하나면 된다 */}
      {isMono && (
        <Flex
          aria-hidden="true"
          alignSelf="stretch"
          align="center"
          pl={2}
          cursor="pointer"
          onClick={onToggle}
        >
          {box}
        </Flex>
      )}
    </Flex>
  );
}
