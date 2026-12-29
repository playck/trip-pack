import { useAtomValue } from "jotai";

import { appThemeAtom } from "@/shared/store/appThemeStore";
import { getTripArt } from "@/shared/utiles/tripArt";
import {
  getTripBackgroundImage,
  type TripImageParams,
} from "@/shared/utiles/tripImage";

/** 여행 카드 배경. 직접 올린 사진이 항상 먼저고, 그림 테마에서만 여행지 그림을 쓴다. */
export function useTripBackground(trip: TripImageParams) {
  const theme = useAtomValue(appThemeAtom);
  const art =
    theme === "art" && !trip.imageUrl
      ? getTripArt(trip.regionName, trip.countryCode)
      : null;

  return {
    image: art ?? getTripBackgroundImage(trip),
    overlay: art
      ? "linear-gradient(90deg, rgba(18,38,42,0.72) 0%, rgba(18,38,42,0.45) 45%, rgba(18,38,42,0) 80%)"
      : "linear-gradient(135deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.5) 100%)",
  };
}
