import { chakra, Flex, Text } from "@chakra-ui/react";
import { Check, type LucideIcon } from "lucide-react";

import { useAppTheme } from "@/shared/hooks/useAppTheme";

interface ChoiceTileProps {
  icon: LucideIcon;
  label: string;
  /** 이름 아래 작은 글자 */
  note?: string;
  /** 흰 카드 테마의 아이콘 색 [바탕, 아이콘] */
  tint?: [string, string];
  /** 한 줄을 다 쓰는 가로 모양 */
  wide?: boolean;
  isSelected: boolean;
  onSelect: () => void;
}

export default function ChoiceTile({
  icon: Icon,
  label,
  note,
  tint,
  wide = false,
  isSelected,
  onSelect,
}: ChoiceTileProps) {
  const { theme, plain } = useAppTheme();
  const [iconBg, iconColor] = (theme === "card" && tint) || [
    plain === "mono" ? "transparent" : "teal.50",
    "teal.700",
  ];
  // 흑백과 위젯은 고른 칸이 진한 색이라 아이콘도 뒤집는다
  const isInverted = isSelected && (plain === "mono" || plain === "widget");

  return (
    <chakra.button
      type="button"
      position="relative"
      display="flex"
      flexDirection={wide ? "row" : "column"}
      alignItems="center"
      justifyContent={wide ? "flex-start" : "center"}
      gap={wide ? 3 : 2}
      w="full"
      minH={wide ? "72px" : "112px"}
      px={wide ? 4 : 1}
      py={3}
      borderRadius="var(--tp-card-radius)"
      bg={isSelected ? "var(--tp-pick-bg)" : "var(--tp-card-bg)"}
      color={isSelected ? "var(--tp-pick-fg)" : "gray.900"}
      boxShadow={
        isSelected
          ? "inset 0 0 0 2px var(--tp-pick-line)"
          : "inset 0 0 0 1px var(--tp-card-line)"
      }
      cursor="pointer"
      transition="background-color 0.15s, transform 0.1s"
      _active={{ transform: "scale(0.97)" }}
      aria-pressed={isSelected}
      onClick={onSelect}
    >
      <Flex
        boxSize="44px"
        flexShrink={0}
        align="center"
        justify="center"
        borderRadius="full"
        bg={isInverted ? "whiteAlpha.200" : iconBg}
        color={isInverted ? "inherit" : iconColor}
      >
        <Icon size={plain === "mono" ? 28 : 23} strokeWidth={1.9} />
      </Flex>
      <Flex direction="column" align={wide ? "flex-start" : "center"}>
        <Text fontSize="15px" fontWeight="bold" lineHeight="1.35">
          {label}
        </Text>
        {note && (
          <Text
            fontSize="13px"
            lineHeight="1.35"
            color={isSelected ? "inherit" : "gray.600"}
          >
            {note}
          </Text>
        )}
      </Flex>
      {isSelected && (
        <Flex
          position="absolute"
          top={wide ? "calc(50% - 11px)" : 2}
          right={wide ? 4 : 2}
          boxSize="22px"
          align="center"
          justify="center"
          borderRadius="full"
          bg="var(--tp-pick-fg)"
          color="var(--tp-pick-bg)"
        >
          <Check size={14} strokeWidth={3} />
        </Flex>
      )}
    </chakra.button>
  );
}
