import { Box, VStack } from "@chakra-ui/react";
import dayjs from "dayjs";
import "dayjs/locale/ko";

import { getTripDays, getDayDate } from "@/shared/utiles/date";
import DayScheduleCard from "./DayScheduleCard";

interface DayScheduleListProps {
  tripId: string;
  startDate: string;
  endDate: string;
  /** 이 일차만 보여준다. `null` 이면 전체 */
  selectedDayNumber: number | null;
  regionName?: string;
  hidePastDayNumber?: number;
  todayDayNumber?: number;
  onAddSchedule?: (dayNumber: number, date: string) => void;
  onAddMemo?: (dayNumber: number, date: string) => void;
}

const FIRST_DAY = 1;

export default function DayScheduleList({
  tripId,
  startDate,
  endDate,
  selectedDayNumber,
  regionName,
  hidePastDayNumber,
  todayDayNumber,
  onAddSchedule,
  onAddMemo,
}: DayScheduleListProps) {
  const tripDays = getTripDays(startDate, endDate);

  if (tripDays <= 0) return null;

  return (
    <VStack align="stretch" gap={6}>
      {Array.from({ length: tripDays }, (_, index) => {
        const dayNumber = index + 1;
        if (selectedDayNumber !== null) {
          if (dayNumber !== selectedDayNumber) return null;
        } else if (hidePastDayNumber && dayNumber < hidePastDayNumber) {
          return null;
        }

        const date = getDayDate(startDate, dayNumber);
        const formattedDate = dayjs(date).locale("ko").format("M월 D일 (ddd)");

        return (
          <Box
            key={date}
            style={{
              contentVisibility: "auto",
              containIntrinsicSize: "auto 300px",
            }}
          >
            <DayScheduleCard
              tripId={tripId}
              dayNumber={dayNumber}
              date={date}
              formattedDate={formattedDate}
              isToday={dayNumber === todayDayNumber}
              isOnlyDay={selectedDayNumber !== null}
              onAddSchedule={() => onAddSchedule?.(dayNumber, date)}
              onAddMemo={() => onAddMemo?.(dayNumber, date)}
              startDate={dayNumber === FIRST_DAY ? startDate : undefined}
              endDate={dayNumber === tripDays ? endDate : undefined}
              tripTotalDays={tripDays}
              isLastDay={dayNumber === tripDays}
              regionName={regionName}
            />
          </Box>
        );
      })}
    </VStack>
  );
}
