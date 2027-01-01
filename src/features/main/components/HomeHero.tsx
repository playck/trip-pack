import { Badge, Box, Flex, Text } from "@chakra-ui/react";
import { useAtomValue } from "jotai";

import { useTripBackground } from "@/shared/hooks/useTripBackground";
import { appThemeAtom } from "@/shared/store/appThemeStore";
import { formatTripDateRange } from "@/shared/utiles/date";

import { useDeclarationNotice } from "../hooks/useDeclarationNotice";
import type { Trip } from "../types";
import { getTripStatus } from "../utils/tripStatus";
import HomeTopBar from "./HomeTopBar";

/** 그림 테마의 여행지 이름 크기. 긴 이름이 한 줄에 들어가게 줄인다 */
const regionFontSize = (name: string) =>
  name.length <= 4 ? "68px" : name.length <= 6 ? "50px" : "36px";

/** 홈 맨 위의 큰 여행 그림(그림 테마) 또는 사진(`basic` 테마). */
export default function HomeHero({ trip }: { trip: Trip }) {
  const isArt = useAtomValue(appThemeAtom) === "art";
  const notice = useDeclarationNotice(trip);
  const { phase, label, dayNumber } = getTripStatus(trip);
  const background = useTripBackground(
    {
      id: trip.id,
      regionName: trip.region_name,
      countryCode: trip.country_code,
      imageUrl: trip.image_url,
    },
    "hero",
  );
  const status = phase === "during" ? `여행 ${dayNumber}일차` : label;
  const region = isArt ? trip.region_name : null;

  return (
    <Box
      as="section"
      aria-label={trip.title}
      h={`calc(${isArt ? 420 : 340}px + env(safe-area-inset-top))`}
      pt="env(safe-area-inset-top)"
      bgColor="gray.600"
      bgImage={`${background.overlay}, url(${background.image})`}
      bgSize="cover"
      backgroundPosition="center bottom"
      color="white"
    >
      <HomeTopBar onImage />
      <Box px={5} pt={1} textShadow="0 1px 5px rgba(18,38,42,0.65)">
        {region && (
          <Text
            as="h1"
            fontFamily="var(--tp-title-font, inherit)"
            fontSize={regionFontSize(region)}
            lineHeight="1.1"
            truncate
          >
            {region}
          </Text>
        )}
        <Flex gap={1.5} mt={region ? 2 : 1} mb={2} wrap="wrap">
          <Badge
            colorPalette={phase === "during" ? "orange" : "teal"}
            variant="solid"
            fontSize="sm"
            fontWeight="bold"
            px={2.5}
            py={1}
            borderRadius="md"
          >
            {status}
          </Badge>
          {notice && (
            <Badge
              colorPalette="orange"
              variant="solid"
              fontSize="sm"
              fontWeight="bold"
              px={2.5}
              py={1}
              borderRadius="md"
            >
              {notice}
            </Badge>
          )}
        </Flex>
        <Text
          as={region ? "p" : "h1"}
          fontSize={region ? "lg" : "3xl"}
          fontWeight="bold"
          lineHeight="1.25"
          lineClamp={region ? 1 : 2}
        >
          {trip.title}
        </Text>
        <Text fontSize="md" fontWeight="medium">
          {formatTripDateRange(trip.start_date, trip.end_date)}
        </Text>
      </Box>
    </Box>
  );
}
