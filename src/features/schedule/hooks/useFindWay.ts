import { useState } from "react";

import { openExternalUrl } from "@/shared/utils/nativeMessage";

import type { Schedule } from "../types";
import { googleMapsUrl } from "../utils/mapLinks";

/**
 * 길찾기. 해외는 구글 지도를 바로 열고, 국내는 쓰는 앱이 달라
 * `mapRoute` 로 `OpenInMapSheet` 를 띄워 고르게 한다.
 */
export function useFindWay(isDomestic: boolean) {
  const [mapRoute, setMapRoute] = useState<{
    place: Schedule;
    from?: Schedule;
  } | null>(null);

  const findWay = (place: Schedule, from?: Schedule) => {
    if (isDomestic) setMapRoute({ place, from });
    else openExternalUrl(googleMapsUrl(place, from));
  };

  return { findWay, mapRoute, closeMapSheet: () => setMapRoute(null) };
}
