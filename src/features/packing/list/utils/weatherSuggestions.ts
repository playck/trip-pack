import type { TripWeatherDay } from "@/shared/components/weather/useTripWeahter";

import type { CategoryWithItems } from "../../type";

type Forecast = Pick<
  TripWeatherDay,
  "date" | "minTemp" | "maxTemp" | "rainChance"
>;

export interface WeatherSuggestion {
  itemName: string;
  reason: string;
  categoryId: string;
}

const RAIN_CHANCE = 0.5;
const COLD_TEMP = 5;
const COOL_TEMP = 15;
const HOT_TEMP = 28;

/** 여행 기간 예보에 필요한데 목록에 없는 준비물. */
export function getWeatherSuggestions(
  forecast: Forecast[],
  startDate: string,
  categories: CategoryWithItems[],
): WeatherSuggestion[] {
  // 예보에는 출발 전 날짜도 들어 있다
  const days = forecast.filter((day) => day.date >= startDate.slice(0, 10));
  if (days.length === 0 || categories.length === 0) return [];

  const names = categories.flatMap((c) => c.items.map((item) => item.name));
  const has = (pattern: RegExp) => names.some((name) => pattern.test(name));
  const categoryId = (name: string) =>
    (categories.find((c) => c.name === name) ?? categories.at(-1)!).id;

  const rainyDays = days.filter((day) => day.rainChance >= RAIN_CHANCE).length;
  const minTemp = Math.min(...days.map((day) => day.minTemp));
  const maxTemp = Math.max(...days.map((day) => day.maxTemp));
  const suggestions: WeatherSuggestion[] = [];

  // "양산/UV 우산"은 비를 막지 못한다
  const hasUmbrella = names.some(
    (name) => /우비|우의/.test(name) || (/우산/.test(name) && !/양산/.test(name)),
  );
  if (rainyDays > 0 && !hasUmbrella) {
    suggestions.push({
      itemName: "우산(접이식)",
      reason: `비 예보가 ${rainyDays}일 있어요`,
      categoryId: categoryId("기타용품"),
    });
  }

  if (minTemp <= COLD_TEMP) {
    if (!has(/패딩|코트|파카/)) {
      suggestions.push({
        itemName: "방한 패딩/코트",
        reason: `최저 ${minTemp}°까지 내려가요`,
        categoryId: categoryId("의류"),
      });
    }
  } else if (
    minTemp <= COOL_TEMP &&
    !has(/겉옷|자켓|재킷|점퍼|가디건|카디건|바람막이|패딩|코트/)
  ) {
    suggestions.push({
      itemName: "겉옷",
      reason: `최저 ${minTemp}°까지 내려가요`,
      categoryId: categoryId("의류"),
    });
  }

  // 수영모자는 햇볕용이 아니다
  if (maxTemp >= HOT_TEMP && !has(/^(?!.*수영모).*모자|양산/)) {
    suggestions.push({
      itemName: "모자",
      reason: `최고 ${maxTemp}°까지 올라가요`,
      categoryId: categoryId("의류"),
    });
  }

  return suggestions;
}
