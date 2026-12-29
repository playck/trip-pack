import dayjs from "dayjs";

import type { DayTab } from "@/shared/components/DayTabs";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** 맨 앞 "전체"와 여행 날짜들. 달이 바뀌는 날은 "1/1"처럼 달을 붙인다. */
export function buildDayTabs(
  days: { value: string; date: string }[],
  today: string,
  allValue: string,
): DayTab[] {
  return [
    { value: allValue, label: "날짜", main: "전체" },
    ...days.map(({ value, date }, index) => {
      const day = dayjs(date);
      const isNewMonth = index > 0 && day.date() === 1;
      return {
        value,
        label: date === today ? "오늘" : WEEKDAYS[day.day()],
        main: isNewMonth ? day.format("M/D") : String(day.date()),
      };
    }),
  ];
}
