import { useEffect, useMemo, useRef, useState } from "react";
import { Box, Button, Grid, Text } from "@chakra-ui/react";
import dayjs from "dayjs";

import type { TravelDates } from "@/shared/components/Calendar";
import { TRIP_INFO_HEADER_HEIGHT } from "@/shared/constants/layout";
import { isKoreanHoliday } from "@/shared/utiles/holiday";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
const FIRST_MONTHS = 6;
const MORE_MONTHS = 6;

interface RangeCalendarProps {
  dates: TravelDates;
  onPick: (day: Date) => void;
}

/** 달을 넘기지 않고 아래로 내려 고르는 달력 */
export default function RangeCalendar({ dates, onPick }: RangeCalendarProps) {
  const today = dayjs().startOf("day");
  const firstMonth = today.startOf("month");
  const { startDate, endDate } = dates;
  const startKey = startDate ? dayjs(startDate).format("YYYY-MM") : null;

  const [monthCount, setMonthCount] = useState(() =>
    Math.max(
      FIRST_MONTHS,
      startDate ? dayjs(startDate).diff(firstMonth, "month") + 3 : 0,
    ),
  );

  // 돌아와서 고칠 때는 골라 둔 달부터 보여준다
  const openedMonthRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    openedMonthRef.current?.scrollIntoView({ block: "start" });
  }, []);
  // 기간 버튼으로 고른 오는 날이 화면 밖이면 보이게 옮긴다
  const rootRef = useRef<HTMLDivElement>(null);
  const endTime = endDate?.getTime();
  useEffect(() => {
    if (endTime === undefined) return;
    rootRef.current
      ?.querySelector('[data-pos="end"]')
      ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [endTime]);
  const [openedKey] = useState(() =>
    startKey === firstMonth.format("YYYY-MM") ? null : startKey,
  );

  return (
    <Box
      px={3}
      pb={4}
      borderRadius="var(--tp-card-radius)"
      bg="var(--tp-card-bg)"
      // 안쪽 그림자로 그리면 위에 붙는 요일 줄이 덮는다
      border="1px solid var(--tp-card-line)"
      ref={rootRef}
      css={{
        "& .day": {
          position: "relative",
          height: "48px",
          fontSize: "16px",
          fontWeight: 500,
          cursor: "pointer",
          color: "var(--chakra-colors-gray-900)",
          // 오는 날이 머리글이나 아래 버튼에 가리지 않게
          scrollMarginTop: "110px",
          scrollMarginBottom: "160px",
        },
        "& .day[data-holiday]": { color: "var(--chakra-colors-red-600)" },
        "& .day:disabled": {
          color: "var(--chakra-colors-gray-400)",
          cursor: "default",
        },
        "& .day span": {
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "min(42px, 100%)",
          height: "42px",
          margin: "0 auto",
          borderRadius: "999px",
        },
        "& .day[data-today] span::after": {
          content: '""',
          position: "absolute",
          bottom: "4px",
          width: "4px",
          height: "4px",
          borderRadius: "999px",
          background: "currentColor",
        },
        // 고른 기간을 잇는 띠
        "& .day[data-pos]::before": {
          content: '""',
          position: "absolute",
          top: "3px",
          bottom: "3px",
          // 칸 너비가 소수일 때 사이가 벌어져 보이지 않게 조금 겹친다
          left: "-0.5px",
          right: "-0.5px",
          background: "var(--chakra-colors-teal-100)",
        },
        "& .day[data-pos=start]::before": { left: "50%" },
        "& .day[data-pos=end]::before": { right: "50%" },
        "& .day[data-pos=only]::before": { display: "none" },
        "& .day:is([data-pos=start],[data-pos=end],[data-pos=only])": {
          color: "var(--chakra-colors-teal-contrast)",
          fontWeight: 700,
        },
        "& .day:is([data-pos=start],[data-pos=end],[data-pos=only]) span": {
          background: "var(--chakra-colors-teal-solid)",
        },
      }}
    >
      <Grid
        templateColumns="repeat(7, minmax(0, 1fr))"
        position="sticky"
        top={`${TRIP_INFO_HEADER_HEIGHT}px`}
        zIndex={2}
        pt={4}
        pb={2}
        bg="var(--tp-card-bg)"
        borderTopRadius="var(--tp-card-radius)"
        aria-hidden="true"
      >
        {WEEKDAYS.map((weekday, index) => (
          <Text
            key={weekday}
            textAlign="center"
            fontSize="13px"
            fontWeight="semibold"
            color={index === 0 ? "red.600" : "gray.600"}
          >
            {weekday}
          </Text>
        ))}
      </Grid>

      {Array.from({ length: monthCount }, (_, index) => {
        const month = firstMonth.add(index, "month");
        const key = month.format("YYYY-MM");
        return (
          <Box
            key={key}
            ref={key === openedKey ? openedMonthRef : undefined}
            scrollMarginTop="100px"
          >
            <Month
              year={month.year()}
              month={month.month()}
              today={today.valueOf()}
              start={
                startDate ? dayjs(startDate).startOf("day").valueOf() : null
              }
              end={endDate ? dayjs(endDate).startOf("day").valueOf() : null}
              onPick={onPick}
            />
          </Box>
        );
      })}

      <Button
        variant="ghost"
        w="full"
        h="48px"
        mt={2}
        color="gray.700"
        onClick={() => setMonthCount((count) => count + MORE_MONTHS)}
      >
        다음 달 더 보기
      </Button>
    </Box>
  );
}

interface MonthProps {
  year: number;
  /** 0부터 */
  month: number;
  today: number;
  start: number | null;
  end: number | null;
  onPick: (day: Date) => void;
}

function Month({ year, month, today, start, end, onPick }: MonthProps) {
  const days = useMemo(() => {
    const first = dayjs(new Date(year, month, 1));
    // 이번 달에서 이미 다 지난 주는 빼서 고를 수 있는 날부터 보인다
    const weekStart = dayjs(today).startOf("week");
    const skip = weekStart.isAfter(first) ? weekStart.date() - 1 : 0;
    return Array.from({ length: first.daysInMonth() - skip }, (_, index) => {
      const date = new Date(year, month, skip + index + 1);
      return {
        date,
        time: date.valueOf(),
        isHoliday: date.getDay() === 0 || isKoreanHoliday(date),
      };
    });
  }, [year, month, today]);

  const position = (time: number) => {
    if (start === null) return undefined;
    if (time === start) return end === null || end === start ? "only" : "start";
    if (end === null) return undefined;
    if (time === end) return "end";
    return time > start && time < end ? "middle" : undefined;
  };

  return (
    <Box role="group" aria-label={`${year}년 ${month + 1}월`} pt={4}>
      <Text px={2} pb={2} fontSize="17px" fontWeight="bold" color="gray.900">
        {year}년 {month + 1}월
      </Text>
      <Grid templateColumns="repeat(7, minmax(0, 1fr))">
        {days.map(({ date, time, isHoliday }, index) => {
          const pos = position(time);
          return (
            <button
              key={time}
              type="button"
              className="day"
              style={
                index === 0 ? { gridColumnStart: date.getDay() + 1 } : undefined
              }
              disabled={time < today}
              data-pos={pos}
              data-holiday={isHoliday || undefined}
              data-today={time === today || undefined}
              aria-pressed={pos !== undefined}
              aria-label={`${month + 1}월 ${date.getDate()}일 ${WEEKDAYS[date.getDay()]}요일`}
              onClick={() => onPick(date)}
            >
              <span>{date.getDate()}</span>
            </button>
          );
        })}
      </Grid>
    </Box>
  );
}
