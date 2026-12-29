import { Flex, Image } from "@chakra-ui/react";
import { useAtomValue } from "jotai";
import type { LucideIcon } from "lucide-react";

import { appThemeAtom } from "@/shared/store/appThemeStore";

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

interface CategoryThumbProps {
  icon: LucideIcon;
  /** 그림 테마에서 쓸 그림. 없으면 두 테마 모두 아이콘 */
  art?: CategoryArt;
  size?: number;
}

/** 장소·지출 줄 앞의 네모 그림. 그림 테마는 그림, 기본 테마는 아이콘. */
export default function CategoryThumb({
  icon: Icon,
  art,
  size = 48,
}: CategoryThumbProps) {
  const isArt = useAtomValue(appThemeAtom) === "art";

  if (isArt && art) {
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
      bg="teal.50"
      color="teal.700"
    >
      <Icon size={Math.round(size * 0.44)} />
    </Flex>
  );
}
