import type { ReactNode } from "react";
import { Box, Button, Flex, Text } from "@chakra-ui/react";
import { ChevronDown, ChevronRight, type LucideIcon } from "lucide-react";

import { colors } from "@/shared/constants/colors";
import { useAppTheme } from "@/shared/hooks/useAppTheme";

interface ChecklistGroupProps {
  name: string;
  icon: LucideIcon;
  completed: number;
  total: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
  /** 없으면 "추가·편집" 버튼을 숨긴다 */
  onEdit?: () => void;
  /** 보여줄 줄이 없을 때의 문구 */
  emptyText: string;
  isEmpty: boolean;
  children: ReactNode;
}

/** 분류 하나: 이름·개수·편집 버튼과 체크 줄을 담은 카드. */
export default function ChecklistGroup({
  name,
  icon: Icon,
  completed,
  total,
  isExpanded,
  onToggleExpand,
  onEdit,
  emptyText,
  isEmpty,
  children,
}: ChecklistGroupProps) {
  const { plain } = useAppTheme();
  const isCard = plain === "card" || plain === "widget";
  const Chevron = isExpanded ? ChevronDown : ChevronRight;

  return (
    <Box
      as="section"
      // 카드·위젯 테마는 이름까지 한 카드에 담고, 흑백은 카드 없이 줄만 남긴다
      {...(isCard && {
        bg: "white",
        borderRadius: plain === "widget" ? "28px" : "24px",
        px: 5,
        py: 3,
      })}
      {...(plain === "mono" && { px: 3 })}
      style={{ contentVisibility: "auto", containIntrinsicSize: "auto 200px" }}
    >
      <Flex align="center" justify="space-between" gap={2}>
        <Flex
          as="button"
          aria-expanded={isExpanded}
          align="center"
          gap={2}
          minH="44px"
          minW={0}
          cursor="pointer"
          onClick={onToggleExpand}
        >
          {!plain && (
            <Box color={colors.primary.solid} flexShrink={0}>
              <Icon size={20} />
            </Box>
          )}
          <Text
            fontSize={plain ? "lg" : "md"}
            fontWeight="bold"
            color="gray.900"
            truncate
          >
            {name}
          </Text>
          <Text fontSize="sm" color="gray.600" flexShrink={0}>
            {completed}/{total}
          </Text>
          <Box color="gray.500" flexShrink={0}>
            <Chevron size={18} />
          </Box>
        </Flex>
        {onEdit && (
          <Button
            variant="ghost"
            h="44px"
            px={2}
            fontSize="sm"
            fontWeight="bold"
            flexShrink={0}
            colorPalette={colors.primary.palette}
            onClick={onEdit}
          >
            추가·편집
          </Button>
        )}
      </Flex>

      {isExpanded && (
        <Box
          {...(!plain && {
            bg: "white",
            borderRadius: "2xl",
            borderWidth: "1px",
            borderColor: "gray.200",
            px: 4,
          })}
        >
          {isEmpty ? (
            <Text py={4} fontSize="sm" color="gray.600">
              {emptyText}
            </Text>
          ) : (
            children
          )}
        </Box>
      )}
    </Box>
  );
}
