import { Box, Text } from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

import OpenInMapSheet from "@/features/schedule/components/modals/OpenInMapSheet";
import { useFindWay } from "@/features/schedule/hooks/useFindWay";
import { getTripSchedules } from "@/features/schedule/services/api";
import { isMemo } from "@/features/schedule/utils/scheduleHelpers";
import { useAppTheme } from "@/shared/hooks/useAppTheme";

import type { Trip } from "../types";
import LeadCard from "./LeadCard";
import TodayPlaceRow from "./TodayPlaceRow";

const VISIBLE_PLACES = 3;

interface TodayLeadCardProps {
  trip: Trip;
  dayNumber: number;
}

/** 여행 중 홈 카드: 오늘 갈 곳과 길찾기. */
export default function TodayLeadCard({ trip, dayNumber }: TodayLeadCardProps) {
  const navigate = useNavigate();
  const { plain } = useAppTheme();
  const { findWay, mapPlace, closeMapSheet } = useFindWay(
    trip.country_code === "KR",
  );
  // 실패해도 홈은 떠야 하므로 suspense 를 쓰지 않는다. 캐시는 일정 화면과 같다.
  const { data: schedules, isError } = useQuery({
    queryKey: ["tripSchedules", trip.id],
    queryFn: () => getTripSchedules(trip.id),
    meta: { persist: true },
  });

  const places = (schedules ?? []).filter(
    (schedule) => schedule.day_number === dayNumber && !isMemo(schedule),
  );
  const hiddenCount = places.length - VISIBLE_PLACES;

  const title = !schedules
    ? isError
      ? "일정을 불러오지 못했어요"
      : "오늘 일정을 확인하고 있어요"
    : places.length === 0
      ? "오늘 일정이 비어 있어요"
      : `오늘 갈 곳 ${places.length}곳`;

  return (
    <>
      <LeadCard
        title={title}
        // 위에 이미 큰 글자로 오늘이 며칠째인지 나온다
        hideTitle={(plain === "mono" || plain === "widget") && places.length > 0}
        aside={plain ? undefined : `${dayNumber}일차`}
        primary={{
          label: schedules && places.length === 0 ? "일정 넣기" : "일정 보기",
          onClick: () =>
            navigate({ to: "/schedule/$tripId", params: { tripId: trip.id } }),
        }}
        secondary={
          // 카드·위젯 테마는 바로 아래 "오늘 쓴 돈"이 같은 곳으로 간다
          plain && plain !== "mono"
            ? undefined
            : {
                label: "지출 적기",
                onClick: () =>
                  navigate({
                    to: "/expense/$tripId",
                    params: { tripId: trip.id },
                  }),
              }
        }
      >
        {places.length > 0 && (
          <Box as="ul" listStyleType="none" mt={2}>
            {places.slice(0, VISIBLE_PLACES).map((place, index) => (
              <TodayPlaceRow
                key={place.id}
                name={place.place_name}
                category={place.category}
                order={index + 1}
                onFindWay={() => findWay(place)}
              />
            ))}
          </Box>
        )}
        {hiddenCount > 0 && (
          <Text fontSize="sm" color="gray.600">
            외 {hiddenCount}곳
          </Text>
        )}
      </LeadCard>

      {mapPlace && (
        <OpenInMapSheet isOpen onClose={closeMapSheet} place={mapPlace} />
      )}
    </>
  );
}
