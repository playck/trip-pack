import dayjs from "dayjs";
import "dayjs/locale/ko";
import { Box, HStack, Skeleton, Text, useDisclosure } from "@chakra-ui/react";
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Cloudy,
  Sun,
} from "lucide-react";

import BottomSheet from "@/shared/components/BottomSheet";
import { borderColors, textColors } from "@/shared/constants/colors";

import { useTripWeather, WEATHER_OPEN_DAYS } from "../hooks/useTripWeather";
import RequirementTile from "./RequirementTile";

const WEATHER_GROW = 3;

const WEATHER = {
  "01": { Icon: Sun, name: "맑음" },
  "02": { Icon: CloudSun, name: "구름 조금" },
  "03": { Icon: Cloud, name: "구름 많음" },
  "04": { Icon: Cloudy, name: "흐림" },
  "09": { Icon: CloudRain, name: "소나기" },
  "10": { Icon: CloudRain, name: "비" },
  "11": { Icon: CloudLightning, name: "천둥번개" },
  "13": { Icon: CloudSnow, name: "눈" },
  "50": { Icon: CloudFog, name: "안개" },
};

const getWeather = (code: string) =>
  WEATHER[code as keyof typeof WEATHER] ?? WEATHER["03"];

interface WeatherTileProps {
  regionId?: string | null;
  regionName?: string | null;
  startDate: string;
  endDate: string;
}

/** 여행지 날씨 한 칸. 출발일(여행 중이면 오늘) 날씨를 보여주고, 누르면 날짜별로 본다. */
export default function WeatherTile({
  regionId,
  regionName,
  startDate,
  endDate,
}: WeatherTileProps) {
  const sheet = useDisclosure();
  const { isHidden, isTooEarly, isError, refetch, days, today } =
    useTripWeather(regionId, startDate, endDate);

  if (isHidden) return null;
  if (isTooEarly) {
    return (
      <RequirementTile
        label="날씨"
        grow={WEATHER_GROW}
        value="예보 전"
        sub={`${WEATHER_OPEN_DAYS}일 전부터`}
      />
    );
  }
  if (isError || days?.length === 0) {
    return (
      <RequirementTile
        label="날씨"
        grow={WEATHER_GROW}
        value="못 불러옴"
        sub="다시 시도"
        onClick={() => refetch()}
      />
    );
  }
  if (!days) {
    return (
      <RequirementTile
        label="날씨"
        grow={WEATHER_GROW}
        value={<Skeleton h="16px" w="48px" />}
        sub="불러오는 중"
      />
    );
  }

  const departure = startDate.slice(0, 10);
  const nameDay = (date: string) =>
    date === today ? "오늘" : date === departure ? "출발일" : null;

  // 출발일이 아직 예보에 없으면 현지의 오늘 날씨
  const lead = days.find(({ date }) => date >= departure) ?? days[0];
  const { Icon, name } = getWeather(lead.code);

  return (
    <>
      <RequirementTile
        label="날씨"
        grow={WEATHER_GROW}
        value={
          <>
            <Icon size={16} aria-label={name} />
            {lead.avgTemp}°
          </>
        }
        sub={
          lead.date < departure
            ? "현지 오늘"
            : (nameDay(lead.date) ?? dayjs(lead.date).format("M월 D일"))
        }
        onClick={sheet.onOpen}
      />

      <BottomSheet
        isOpen={sheet.open}
        onClose={sheet.onClose}
        title={`${regionName ?? "여행지"} 날씨`}
      >
        <Box px={4} pb={6}>
          {days.map((day) => {
            const weather = getWeather(day.code);
            const dayName = nameDay(day.date);

            return (
              <HStack
                key={day.date}
                gap={3}
                py={3}
                fontSize="md"
                borderBottomWidth="1px"
                borderColor={borderColors.subtle}
              >
                <Text flex={1} color={textColors.primary}>
                  {dayjs(day.date).locale("ko").format("M월 D일 (dd)")}
                  {dayName && (
                    <Text as="span" ml={2} fontSize="sm" fontWeight="bold">
                      {dayName}
                    </Text>
                  )}
                </Text>
                <weather.Icon size={20} aria-hidden />
                <Text w="72px" fontSize="sm" color={textColors.secondary}>
                  {weather.name}
                </Text>
                <Text w="40px" textAlign="right" fontWeight="bold">
                  {day.avgTemp}°
                </Text>
              </HStack>
            );
          })}
          <Text mt={3} fontSize="xs" color={textColors.muted}>
            하루 평균 기온이에요. 예보는 오늘부터 5일 뒤까지만 나와요.
          </Text>
        </Box>
      </BottomSheet>
    </>
  );
}
