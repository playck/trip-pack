import { Badge, Box, Button, Flex, Text } from "@chakra-ui/react";
import { Link } from "@tanstack/react-router";

import { useAppTheme } from "@/shared/hooks/useAppTheme";
import { formatTripDateRange } from "@/shared/utiles/date";

import { useDeclarationNotice } from "../hooks/useDeclarationNotice";
import type { Trip } from "../types";
import { countryFlag } from "../utils/tripPhrase";
import { getTripStatus } from "../utils/tripStatus";

const ROW_STYLE = {
  card: { px: 5, py: 4, bg: "white", borderRadius: "24px" },
  mono: { py: 4, borderTopWidth: "1px", borderColor: "gray.200" },
  widget: { px: 5, py: 4, bg: "#D5E4FF", borderRadius: "28px" },
} as const;

/** 그림 없는 테마의 "다른 여행" 한 줄. */
export default function TripRow({ trip }: { trip: Trip }) {
  const { plain } = useAppTheme();
  const { label } = getTripStatus(trip);
  const notice = useDeclarationNotice(trip);
  const flag = plain === "card" ? countryFlag(trip.country_code) : null;

  return (
    <Box {...ROW_STYLE[plain ?? "card"]}>
      <Flex asChild align="center" gap={3} minH="44px">
        <Link to="/packing/list/$tripId" params={{ tripId: trip.id }}>
          {flag && (
            <Flex
              aria-hidden="true"
              boxSize="42px"
              flexShrink={0}
              align="center"
              justify="center"
              borderRadius="full"
              bg="gray.100"
              fontSize="22px"
            >
              {flag}
            </Flex>
          )}
          <Box flex={1} minW={0}>
            <Text
              fontSize={plain === "mono" ? "xl" : "md"}
              fontWeight={plain === "mono" ? "bold" : "semibold"}
              color="gray.900"
              truncate
            >
              {trip.title}
            </Text>
            <Text fontSize="sm" color="gray.600">
              {formatTripDateRange(trip.start_date, trip.end_date)}
            </Text>
            {notice && (
              <Badge colorPalette="orange" variant="solid" mt={1}>
                {notice}
              </Badge>
            )}
          </Box>
          <Text
            flexShrink={0}
            fontSize={plain === "card" ? "md" : plain === "mono" ? "xl" : "28px"}
            fontWeight={plain === "widget" ? "800" : "bold"}
            letterSpacing={plain === "widget" ? "-0.04em" : undefined}
            color={plain === "card" ? "gray.700" : "gray.900"}
          >
            {label}
          </Text>
        </Link>
      </Flex>
      {/* 일정·경비 바로가기: 앱은 하단 탭으로 가므로 웹(앱 없는 일행)에서만 */}
      {(import.meta.env.DEV || !window.ReactNativeWebView) && (
        <Flex gap={2} mt={3}>
          {(
            [
              ["/schedule/$tripId", "일정"],
              ["/expense/$tripId", "경비"],
            ] as const
          ).map(([to, text]) => (
            <Button
              key={to}
              asChild
              flex={1}
              h="40px"
              borderRadius={plain === "mono" ? "full" : "xl"}
              bg={plain === "widget" ? "whiteAlpha.700" : "gray.100"}
              color="gray.800"
              fontWeight="semibold"
            >
              <Link
                to={to}
                params={{ tripId: trip.id }}
                aria-label={`${trip.title} ${text}`}
              >
                {text}
              </Link>
            </Button>
          ))}
        </Flex>
      )}
    </Box>
  );
}
