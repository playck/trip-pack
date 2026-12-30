import { Badge, Box, Flex, Text } from "@chakra-ui/react";

import { useAppTheme } from "@/shared/hooks/useAppTheme";
import { formatTripDateRange } from "@/shared/utiles/date";

import { useDeclarationNotice } from "../hooks/useDeclarationNotice";
import type { Trip } from "../types";
import { getDaysAround, getTripHeadline } from "../utils/tripPhrase";
import { getTripStatus } from "../utils/tripStatus";
import HomeTopBar from "./HomeTopBar";

/** 그림 없는 테마의 홈 머리. 그림·사진 대신 여행 상태를 글자로 크게 쓴다. */
export default function HomeSummary({ trip }: { trip: Trip }) {
  const { plain } = useAppTheme();
  const notice = useDeclarationNotice(trip);
  const { phase, label, dayNumber } = getTripStatus(trip);
  const isDuring = phase === "during";
  const dates = formatTripDateRange(trip.start_date, trip.end_date);

  const noticeBadge = notice && (
    <Badge
      colorPalette="orange"
      variant="solid"
      fontSize="sm"
      fontWeight="bold"
      px={2.5}
      py={1}
      borderRadius="full"
    >
      {notice}
    </Badge>
  );

  if (plain === "mono") {
    const headline = getTripHeadline({
      region: trip.region_name,
      phase,
      dayNumber,
    });
    return (
      <Box as="section" aria-label={trip.title}>
        <HomeTopBar />
        <Box px={6} pt={5}>
          <Text fontSize="sm" color="gray.600" truncate>
            {headline ? `${trip.title} · ${dates}` : dates}
          </Text>
          <Text
            as="h1"
            mt={2}
            fontSize={(headline ?? trip.title).length > 16 ? "30px" : "38px"}
            fontWeight="bold"
            lineHeight="1.22"
            letterSpacing="-0.045em"
            whiteSpace="pre-line"
            wordBreak="keep-all"
            lineClamp={3}
            color="gray.900"
          >
            {headline ?? trip.title}
          </Text>
          {noticeBadge && <Box mt={3}>{noticeBadge}</Box>}
          {isDuring && (
            <Flex as="ul" listStyleType="none" justify="space-between" mt={7}>
              {getDaysAround(trip.start_date, trip.end_date, dayNumber).map(
                (day) => (
                  <Box
                    as="li"
                    key={day.key}
                    textAlign="center"
                    aria-current={day.isToday ? "date" : undefined}
                  >
                    <Text
                      fontSize="13px"
                      fontWeight={day.isToday ? "semibold" : "normal"}
                      color={day.isToday ? "gray.900" : "gray.600"}
                    >
                      {day.isToday ? "오늘" : day.weekday}
                    </Text>
                    <Flex
                      boxSize="52px"
                      mt={1}
                      align="center"
                      justify="center"
                      borderRadius="full"
                      fontSize="21px"
                      fontWeight={day.isToday ? "bold" : "medium"}
                      bg={day.isToday ? "gray.900" : undefined}
                      color={
                        day.isToday
                          ? "white"
                          : day.isPast
                            ? "gray.500"
                            : "gray.900"
                      }
                    >
                      {day.date}
                    </Flex>
                  </Box>
                ),
              )}
            </Flex>
          )}
        </Box>
      </Box>
    );
  }

  if (plain === "widget") {
    const total = trip.end_date
      ? getDaysAround(trip.start_date, trip.end_date, dayNumber, 14)
      : [];
    return (
      <Box as="section" aria-label={trip.title}>
        <HomeTopBar title={trip.title} />
        {/* 아래 LeadCard 와 맞붙어 한 판으로 보인다 */}
        <Box
          data-tp-surface="dark"
          mx={3.5}
          px={5}
          pt={5}
          borderTopRadius="28px"
        >
          <Flex justify="space-between" align="start" gap={3}>
            <Box>
              <Text fontSize="sm" color="gray.600">
                {isDuring ? "오늘" : (trip.region_name ?? "다음 여행")}
              </Text>
              <Text
                fontSize="54px"
                fontWeight="800"
                lineHeight="1.1"
                letterSpacing="-0.05em"
              >
                {isDuring ? `${dayNumber}일차` : label}
              </Text>
            </Box>
            <Text
              fontSize="sm"
              color="gray.600"
              textAlign="right"
              flexShrink={0}
              whiteSpace="pre-line"
            >
              {dates.replace(" ~ ", "\n~ ")}
            </Text>
          </Flex>
          {noticeBadge && <Box mt={2}>{noticeBadge}</Box>}
          {isDuring && total.length > 1 && (
            <Flex gap="3px" mt={4} aria-hidden="true">
              {total.map((day) => (
                <Box
                  key={day.key}
                  flex={1}
                  h="8px"
                  borderRadius="full"
                  bg={day.isPast || day.isToday ? "teal.solid" : "teal.subtle"}
                />
              ))}
            </Flex>
          )}
        </Box>
      </Box>
    );
  }

  return (
    <Box as="section" aria-label={trip.title}>
      <HomeTopBar />
      <Box px={5} pt={2} pb={5}>
        <Flex align="center" gap={2} minH="28px">
          <Text fontSize="md" fontWeight="semibold" color="teal.fg">
            {isDuring ? `여행 ${dayNumber}일차` : label}
          </Text>
          {noticeBadge}
        </Flex>
        <Text
          as="h1"
          fontSize="28px"
          fontWeight="bold"
          lineHeight="1.3"
          wordBreak="keep-all"
          lineClamp={2}
          color="gray.900"
        >
          {trip.title}
        </Text>
        <Text fontSize="md" color="gray.600">
          {dates}
        </Text>
      </Box>
    </Box>
  );
}
