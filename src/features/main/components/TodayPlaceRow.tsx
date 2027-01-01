import { Button, Flex, IconButton, Text } from "@chakra-ui/react";
import { Navigation } from "lucide-react";

import { getCategoryArt, getPlaceIcon } from "@/features/schedule/memoIcons";
import CategoryThumb from "@/shared/components/CategoryThumb";
import { colors } from "@/shared/constants/colors";
import { useAppTheme } from "@/shared/hooks/useAppTheme";

interface TodayPlaceRowProps {
  name: string;
  category: string | null;
  order: number;
  onFindWay: () => void;
}

/** 홈 "오늘 갈 곳" 한 줄: 장소 이름과 길찾기. */
export default function TodayPlaceRow({
  name,
  category,
  order,
  onFindWay,
}: TodayPlaceRowProps) {
  const { plain } = useAppTheme();
  const isLined = plain === "mono" || plain === "widget";

  return (
    <Flex
      as="li"
      align="center"
      gap={3}
      minH={plain ? "60px" : "48px"}
      borderTopWidth={isLined ? "1px" : undefined}
      borderColor={plain === "widget" ? "whiteAlpha.300" : "gray.200"}
    >
      {plain === "card" && (
        <CategoryThumb
          icon={getPlaceIcon(category)}
          art={getCategoryArt(category)}
          size={42}
        />
      )}
      {plain === "mono" && (
        <Text aria-hidden="true" w={4} fontSize="sm" color="gray.600">
          {order}
        </Text>
      )}
      <Text
        flex={1}
        minW={0}
        fontSize={plain === "mono" ? "lg" : "md"}
        fontWeight={plain ? "semibold" : "medium"}
        color="gray.800"
        lineHeight="1.35"
        wordBreak="keep-all"
        lineClamp={plain ? 2 : 1}
      >
        {name}
      </Text>
      {plain === "card" || plain === "mono" ? (
        <Button
          aria-label={`${name} 길찾기`}
          position="relative"
          zIndex={2}
          h="40px"
          px={plain === "card" ? 3 : 0}
          fontSize="sm"
          fontWeight="semibold"
          borderRadius="xl"
          variant="plain"
          bg={plain === "card" ? "gray.100" : undefined}
          color={plain === "card" ? "gray.700" : "gray.900"}
          textDecoration={plain === "mono" ? "underline" : undefined}
          textUnderlineOffset="4px"
          onClick={onFindWay}
        >
          길찾기
        </Button>
      ) : (
        <IconButton
          aria-label={`${name} 길찾기`}
          position="relative"
          zIndex={2}
          boxSize="44px"
          borderRadius={plain ? "full" : undefined}
          variant={plain ? "subtle" : "ghost"}
          colorPalette={colors.primary.palette}
          onClick={onFindWay}
        >
          <Navigation size={20} />
        </IconButton>
      )}
    </Flex>
  );
}
