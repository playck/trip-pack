import { useAtomValue } from "jotai";

import { appThemeAtom } from "@/shared/store/appThemeStore";
import {
  DEFAULT_HERO_ART,
  getTripArt,
  type TripArtShape,
} from "@/shared/utiles/tripArt";
import {
  getTripBackgroundImage,
  type TripImageParams,
} from "@/shared/utiles/tripImage";

/** 글자가 놓이는 쪽만 어둡게 한다: 카드는 왼쪽, 홈 그림은 왼쪽 위 */
const ART_OVERLAY: Record<TripArtShape, string> = {
  card: "linear-gradient(90deg, rgba(18,38,42,0.72) 0%, rgba(18,38,42,0.45) 45%, rgba(18,38,42,0) 80%)",
  hero: "radial-gradient(ellipse 90% 62% at 0% 38%, rgba(18,38,42,0.74) 0%, rgba(18,38,42,0.6) 50%, rgba(18,38,42,0) 100%), linear-gradient(180deg, rgba(18,38,42,0.3) 0%, rgba(18,38,42,0) 45%)",
};
const PHOTO_OVERLAY: Record<TripArtShape, string> = {
  card: "linear-gradient(135deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.5) 100%)",
  hero: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.3) 100%)",
};

/**
 * 여행 배경. 직접 올린 사진이 항상 먼저고, 그림 테마에서만 여행지 그림을 쓴다.
 * 그림이 아직 없는 여행지는 카드에서는 사진, 홈에서는 공용 그림으로 대신한다.
 */
export function useTripBackground(
  trip: TripImageParams,
  shape: TripArtShape = "card",
) {
  const theme = useAtomValue(appThemeAtom);
  const art =
    theme === "art" && !trip.imageUrl
      ? (getTripArt(trip.regionName, trip.countryCode, shape) ??
        (shape === "hero" ? DEFAULT_HERO_ART : null))
      : null;

  return {
    image: art ?? getTripBackgroundImage(trip),
    overlay: (art ? ART_OVERLAY : PHOTO_OVERLAY)[shape],
  };
}
