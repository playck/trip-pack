import { useMemo } from "react";
import { useDisclosure } from "@chakra-ui/react";

import WeatherCard from "@/shared/components/weather/weatherCard";
import { findCoupangDeal } from "@/shared/data/coupangDeals";
import type { CoupangDeal } from "@/shared/data/coupangDeals";

import { useTripChecklist } from "../hooks/useTripChecklist";
import { getTripCountdown } from "../utils/tripCountdown";
import CoupangPrepNudge from "./CoupangPrepNudge";
import CoupangShoppingSheet from "./CoupangShoppingSheet";
import TravelRequirementCards from "./TravelRequirementCards";
import WeatherSuggestions from "./WeatherSuggestions";

interface PackingExtrasProps {
  tripId: string;
  countryCode?: string | null;
  regionId?: string | null;
  regionName?: string | null;
  startDate: string;
  endDate: string;
  baggageSheet: { isOpen: boolean; onOpen: () => void; onClose: () => void };
}

/** 짐 목록 아래의 참고 정보: 비자·수하물 규정, 날씨, 준비물 추천. */
export default function PackingExtras({
  tripId,
  countryCode,
  regionId,
  regionName,
  startDate,
  endDate,
  baggageSheet,
}: PackingExtrasProps) {
  const { categories } = useTripChecklist(tripId);
  const shoppingSheet = useDisclosure();

  // 안 챙긴(미체크) 꿀템 = 쿠팡 모아보기 대상 (중복 제거)
  const coupangDeals = useMemo<CoupangDeal[]>(() => {
    const map = new Map<string, CoupangDeal>();
    categories.forEach((category) => {
      category.items?.forEach((item) => {
        if (item.is_checked) return;
        const deal = findCoupangDeal(item.name);
        if (deal && !map.has(deal.itemName)) map.set(deal.itemName, deal);
      });
    });
    return Array.from(map.values());
  }, [categories]);

  const { daysUntilTrip } = getTripCountdown(startDate, endDate);

  // 안 챙긴 꿀템 중 하나를 추천(목록이 바뀔 때만 다시 뽑아 깜빡임 방지)
  const suggestedDeal = useMemo(() => {
    if (coupangDeals.length === 0) return null;
    return coupangDeals[Math.floor(Math.random() * coupangDeals.length)];
  }, [coupangDeals]);

  const isShowWeatherCard = regionName && startDate && endDate;

  return (
    <>
      {/* 비자·입국신고·항공사 수하물 규정 요약 */}
      <TravelRequirementCards
        tripId={tripId}
        countryCode={countryCode}
        regionId={regionId}
        startDate={startDate}
        endDate={endDate}
        baggageSheet={baggageSheet}
      />

      {/* 여행지 날씨 정보 */}
      {isShowWeatherCard && (
        <WeatherCard
          cityName={regionName || ""}
          startDate={startDate}
          endDate={endDate}
        />
      )}
      <WeatherSuggestions
        tripId={tripId}
        regionName={regionName}
        startDate={startDate}
        endDate={endDate}
      />

      {suggestedDeal && daysUntilTrip >= 0 && (
        <CoupangPrepNudge deal={suggestedDeal} onClick={shoppingSheet.onOpen} />
      )}

      <CoupangShoppingSheet
        isOpen={shoppingSheet.open}
        onClose={shoppingSheet.onClose}
        deals={coupangDeals}
      />
    </>
  );
}
