import { Button, Flex, Text, VStack } from "@chakra-ui/react";
import { useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";

import StaleDataNotice from "@/shared/components/StaleDataNotice";
import { colors } from "@/shared/constants/colors";
import { useAppTheme } from "@/shared/hooks/useAppTheme";

import type { Trip } from "../types";
import TripCard from "./TripCard";
import TripRow from "./TripRow";

const LIST_STYLE = {
  card: {},
  mono: { gap: 0, px: 6, mt: 9 },
  widget: { px: 3.5 },
};

interface TripListProps {
  trips: Trip[];
  hasError: boolean;
  isOnline: boolean;
  onCreateTrip: () => void;
}

/** 홈 아래쪽: 맨 위에 크게 보인 여행을 뺀 나머지와 새 여행 버튼. */
export default function TripList({
  trips,
  hasError,
  isOnline,
  onCreateTrip,
}: TripListProps) {
  const navigate = useNavigate();
  const { plain } = useAppTheme();

  const goToTripPage = (trip: Trip) => {
    navigate({ to: "/packing/list/$tripId", params: { tripId: trip.id } });
  };

  return (
    <VStack align="stretch" gap={3} px={4} mt={6} {...(plain && LIST_STYLE[plain])}>
      {/* 재조회 실패: 캐시된 목록은 그대로 두고 안내만 */}
      {hasError && (
        <StaleDataNotice message="최신 목록을 불러오지 못했어요. 당겨서 새로고침해 주세요." />
      )}
      <Flex justify="space-between" align="center">
        <Text as="h2" fontSize="lg" fontWeight="bold" color="gray.900">
          {trips.length > 0 ? "다른 여행" : "다음 여행도 준비해 볼까요?"}
        </Text>
        <Button
          variant="ghost"
          h="44px"
          px={2}
          fontSize="md"
          fontWeight="bold"
          colorPalette={colors.primary.palette}
          disabled={!isOnline}
          onClick={onCreateTrip}
        >
          <Plus size={18} strokeWidth={2.5} />새 여행
        </Button>
      </Flex>
      {trips.map((trip) =>
        plain ? (
          <TripRow key={trip.id} trip={trip} />
        ) : (
          <TripCard key={trip.id} trip={trip} onClick={goToTripPage} />
        ),
      )}
    </VStack>
  );
}
