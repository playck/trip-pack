import dayjs from "dayjs";

import type { TravelDates } from "@/shared/components/Calendar";

/** 달력에서 날짜를 누를 때마다의 다음 상태. 가는 날보다 앞을 누르면 가는 날을 다시 고른 것으로 본다 */
export function pickDate(dates: TravelDates, day: Date): TravelDates {
  const { startDate, endDate } = dates;
  if (!startDate || endDate || dayjs(day).isBefore(startDate, "day")) {
    return { startDate: day, endDate: null };
  }
  return { startDate, endDate: day };
}

/** 가는 날에서 며칠 자고 오는지로 오는 날을 정한다 */
export function withNights(startDate: Date, nights: number): TravelDates {
  return { startDate, endDate: dayjs(startDate).add(nights, "day").toDate() };
}

export function getNights({ startDate, endDate }: TravelDates): number | null {
  if (!startDate || !endDate) return null;
  return dayjs(endDate)
    .startOf("day")
    .diff(dayjs(startDate).startOf("day"), "day");
}

export function nightsLabel(nights: number): string {
  return nights === 0 ? "당일" : `${nights}박 ${nights + 1}일`;
}

/** 1월 10일 ~ 14일 */
export function shortRange({ startDate, endDate }: TravelDates): string {
  if (!startDate || !endDate) return "";
  const start = dayjs(startDate);
  const end = dayjs(endDate);
  if (start.isSame(end, "day")) return start.format("M월 D일");
  return `${start.format("M월 D일")} ~ ${end.format(
    start.isSame(end, "month") ? "D일" : "M월 D일",
  )}`;
}
