import { Badge, Box, Flex, Text } from "@chakra-ui/react";
import { Link } from "@tanstack/react-router";

import { useAppTheme } from "@/shared/hooks/useAppTheme";
import { formatTripDateRange } from "@/shared/utiles/date";

import { useDeclarationNotice } from "../hooks/useDeclarationNotice";
import type { Trip } from "../types";
import { countryFlag } from "../utils/tripPhrase";
import { getTripStatus } from "../utils/tripStatus";
import TripShortcuts from "./TripShortcuts";

const ROW_STYLE = {
  card: { px: 5, py: 4, bg: "white", borderRadius: "24px" },
  mono: { py: 4, borderTopWidth: "1px", borderColor: "gray.200" },
  widget: { px: 5, py: 4, bg: "white", borderRadius: "28px" },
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
      <TripShortcuts trip={trip} />
    </Box>
  );
}
