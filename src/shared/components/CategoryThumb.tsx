import { Flex, Image } from "@chakra-ui/react";
import type { LucideIcon } from "lucide-react";

import { useAppTheme } from "@/shared/hooks/useAppTheme";

/** 분류 그림 이름. 파일은 `public/trip-art/category/{이름}.svg` */
export type CategoryArt =
  | "food"
  | "cafe"
  | "shop"
  | "view"
  | "museum"
  | "park"
  | "stay"
  | "airport"
  | "wheel";

/** 흰 카드 테마의 분류별 색 [바탕, 아이콘] */
const TINT: Partial<Record<CategoryArt, [string, string]>> = {
  food: ["#FFF0E5", "#E8590C"],
  cafe: ["#F8EFE6", "#9A5B2C"],
  shop: ["#FDECF4", "#D6336C"],
  view: ["#E8F3FF", "#2272EB"],
  museum: ["#FFF4E0", "#C77700"],
  park: ["#E8F7EC", "#2B8A3E"],
  stay: ["#EFEDFF", "#6741D9"],
  wheel: ["#FFECEC", "#E03131"],
};

interface CategoryThumbProps {
  icon: LucideIcon;
  /** 그림 테마에서 쓸 그림. 없으면 그림 테마도 아이콘 */
  art?: CategoryArt;
  size?: number;
}

/** 장소·지출 줄 앞의 네모 그림. 그림 테마는 그림, 나머지는 아이콘. */
export default function CategoryThumb({
  icon: Icon,
  art,
  size = 48,
}: CategoryThumbProps) {
  const { theme } = useAppTheme();
  // 위젯 테마의 라임색은 "지금"만 뜻하므로 아이콘 바탕에는 쓰지 않는다
  const [bg, color] =
    theme === "widget"
      ? ["gray.100", "gray.900"]
      : (theme === "card" && art && TINT[art]) || ["teal.50", "teal.700"];

  if (theme === "art" && art) {
    return (
      <Image
        src={`/trip-art/category/${art}.svg`}
        alt=""
        boxSize={`${size}px`}
        borderRadius="xl"
        flexShrink={0}
      />
    );
  }

  return (
    <Flex
      boxSize={`${size}px`}
      flexShrink={0}
      align="center"
      justify="center"
      borderRadius="xl"
      bg={bg}
      color={color}
    >
      <Icon size={Math.round(size * 0.44)} />
    </Flex>
  );
}
