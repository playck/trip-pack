import { atomWithStorage } from "jotai/utils";

/** 여행별로 "괜찮아요"를 누른 날씨 추천. 다시 권하지 않는다. */
export const dismissedSuggestionsAtom = atomWithStorage<
  Record<string, string[]>
>("trip-pack-dismissed-weather-items", {}, undefined, { getOnInit: true });
