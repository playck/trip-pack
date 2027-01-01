import { useState } from "react";
import { Box } from "@chakra-ui/react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";

import PageLayout from "@/shared/components/layout/PageLayout";
import PullToRefresh from "@/shared/components/PullToRefresh";
import { useAuth } from "@/shared/hooks/useAuth";
import { useAppTheme } from "@/shared/hooks/useAppTheme";
import { useToday } from "@/shared/hooks/useToday";
import { useNetworkStatus } from "@/shared/hooks/useNetworkStatus";
import { PAYMENT_LIVE, FREE_TRIP_LIMIT } from "@/shared/constants/app";
import { useSubscription } from "@/features/subscription/services/useSubscription";
import PremiumUpsellSheet from "@/features/subscription/components/PremiumUpsellSheet";

import TripList from "./components/TripList";
import HomeHero from "./components/HomeHero";
import HomeSummary from "./components/HomeSummary";
import HomeTopBar from "./components/HomeTopBar";
import QuickTiles from "./components/QuickTiles";
import PackingLeadCard from "./components/PackingLeadCard";
import TodayLeadCard from "./components/TodayLeadCard";
import EmptyTripState from "./components/EmptyTripState";
import { useTripList } from "./hooks/useTripList";
import { splitLeadTrip } from "./utils/leadTrip";
import { getTripStatus } from "./utils/tripStatus";

export default function MainPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { plain } = useAppTheme();
  const { currentTrips, futureTrips, error, hasPastTrips, ownedTripCount } =
    useTripList();
  // 켜 둔 채 날이 바뀌면 D-day·일차를 다시 그린다
  useToday();
  const { lead, rest } = splitLeadTrip(currentTrips, futureTrips);
  const { isOnline } = useNetworkStatus();
  const queryClient = useQueryClient();
  const { isPremium, isLoading: isTierLoading } = useSubscription(user?.id, {
    enabled: PAYMENT_LIVE,
  });
  const [isUpsellOpen, setIsUpsellOpen] = useState(false);

  // 한도 도달(무료·한도 이상)이면 결제 유도 시트. 최종 강제는 서버 RPC 게이트이며 이건 UX 힌트다.
  const isAtFreeLimit =
    PAYMENT_LIVE &&
    !isTierLoading &&
    !isPremium &&
    ownedTripCount >= FREE_TRIP_LIMIT;

  const handleRefresh = async () => {
    await Promise.all(
      ["tripList", "tripSchedules", "tripChecklist", "tripSharedItems"].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );
  };

  const handleCreateTrip = () => {
    if (isAtFreeLimit) {
      setIsUpsellOpen(true);
      return;
    }
    navigate({ to: "/packing/create" });
  };

  const closeUpsell = () => setIsUpsellOpen(false);

  if (!lead) {
    return (
      <PageLayout>
        <Box mx={-3}>
          <HomeTopBar />
        </Box>
        <EmptyTripState
          username={user?.user_metadata?.username}
          isOnline={isOnline}
          onCreateTrip={handleCreateTrip}
          hasPastTrips={hasPastTrips}
        />
        <PremiumUpsellSheet isOpen={isUpsellOpen} onClose={closeUpsell} />
      </PageLayout>
    );
  }

  const { phase, dayNumber } = getTripStatus(lead);

  return (
    // 그림이 상태 표시줄 뒤까지 올라가게 __root 의 위쪽 여백을 되돌린다
    <Box mt={plain ? 0 : "calc(-1 * env(safe-area-inset-top))"} pb={8}>
      <PullToRefresh onRefresh={handleRefresh}>
        {/* 머리와 카드가 통째로 여행을 여는 버튼이다. 안쪽 버튼은 zIndex 2 로 그 위에 온다 */}
        <Box position="relative">
          {plain ? <HomeSummary trip={lead} /> : <HomeHero trip={lead} />}
          {phase === "during" ? (
            <TodayLeadCard trip={lead} dayNumber={dayNumber} />
          ) : (
            <PackingLeadCard trip={lead} />
          )}
          <Box asChild position="absolute" inset={0} zIndex={1}>
            <Link
              to="/packing/list/$tripId"
              params={{ tripId: lead.id }}
              aria-label={`${lead.title} 여행 열기`}
            />
          </Box>
        </Box>
        {plain && phase === "during" && <QuickTiles tripId={lead.id} />}
        <TripList
          trips={rest}
          hasError={!!error}
          isOnline={isOnline}
          onCreateTrip={handleCreateTrip}
        />
      </PullToRefresh>
      <PremiumUpsellSheet isOpen={isUpsellOpen} onClose={closeUpsell} />
    </Box>
  );
}
