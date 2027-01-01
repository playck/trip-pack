import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";

import { REGION_COORDS } from "@/shared/data/regionCoords";
import { getForecastByCoords } from "@/shared/service/weather/weatherApi";

import { getTripCountdown } from "../utils/tripCountdown";

/** 예보는 5일 뒤까지만 나온다. 그 전 이틀은 현지의 오늘 날씨를 참고로 보여준다 */
export const WEATHER_OPEN_DAYS = 7;

/** 여행지 예보 중 오늘부터 여행 마지막 날까지. 좌표가 없거나 끝난 여행은 `isHidden`. */
export function useTripWeather(
  regionId: string | null | undefined,
  startDate: string,
  endDate: string,
) {
  const coords = regionId ? REGION_COORDS[regionId] : undefined;
  const { daysUntilTrip, daysUntilTripEnd } = getTripCountdown(
    startDate,
    endDate,
  );
  const isHidden = !coords || daysUntilTripEnd < 0;
  const isTooEarly = daysUntilTrip > WEATHER_OPEN_DAYS;
  const today = dayjs().format("YYYY-MM-DD");

  const { data, isError, refetch } = useQuery({
    queryKey: ["trip-weather", regionId, today],
    queryFn: () => getForecastByCoords(...coords!),
    enabled: !isHidden && !isTooEarly,
    staleTime: 24 * 60 * 60 * 1000,
    retry: 1,
  });

  const days = data?.filter(
    ({ date }) => date >= today && date <= endDate.slice(0, 10),
  );

  return { isHidden, isTooEarly, isError, refetch, days, today };
}
