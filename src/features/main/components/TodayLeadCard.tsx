import { useState } from "react";
import { Box, Flex, IconButton, Text } from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Navigation } from "lucide-react";

import OpenInMapSheet from "@/features/schedule/components/modals/OpenInMapSheet";
import { getTripSchedules } from "@/features/schedule/services/api";
import type { Schedule } from "@/features/schedule/types";
import { googleMapsUrl } from "@/features/schedule/utils/mapLinks";
import { isMemo } from "@/features/schedule/utils/scheduleHelpers";
import { colors } from "@/shared/constants/colors";
import { openExternalUrl } from "@/shared/utils/nativeMessage";

import type { Trip } from "../types";
import LeadCard from "./LeadCard";

const VISIBLE_PLACES = 3;

interface TodayLeadCardProps {
  trip: Trip;
  dayNumber: number;
}

/** 여행 중 홈 카드: 오늘 갈 곳과 길찾기. */
export default function TodayLeadCard({ trip, dayNumber }: TodayLeadCardProps) {
  const navigate = useNavigate();
  const [mapPlace, setMapPlace] = useState<Schedule | null>(null);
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

  const findWay = (place: Schedule) => {
    if (trip.country_code === "KR") setMapPlace(place);
    else openExternalUrl(googleMapsUrl(place));
  };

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
        aside={`${dayNumber}일차`}
        primary={{
          label: schedules && places.length === 0 ? "일정 넣기" : "일정 보기",
          onClick: () =>
            navigate({ to: "/schedule/$tripId", params: { tripId: trip.id } }),
        }}
        secondary={{
          label: "지출 적기",
          onClick: () =>
            navigate({ to: "/expense/$tripId", params: { tripId: trip.id } }),
        }}
      >
        {places.length > 0 && (
          <Box as="ul" listStyleType="none" mt={2}>
            {places.slice(0, VISIBLE_PLACES).map((place) => (
              <Flex as="li" key={place.id} align="center" gap={3} minH="48px">
                <Text
                  flex={1}
                  minW={0}
                  fontSize="md"
                  fontWeight="medium"
                  color="gray.800"
                  lineClamp={1}
                >
                  {place.place_name}
                </Text>
                <IconButton
                  aria-label={`${place.place_name} 길찾기`}
                  boxSize="44px"
                  variant="ghost"
                  colorPalette={colors.primary.palette}
                  onClick={() => findWay(place)}
                >
                  <Navigation size={20} />
                </IconButton>
              </Flex>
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
        <OpenInMapSheet
          isOpen
          onClose={() => setMapPlace(null)}
          place={mapPlace}
        />
      )}
    </>
  );
}
