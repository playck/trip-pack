import { useMemo } from "react";
import { Flex, useDisclosure } from "@chakra-ui/react";

import { BAGGAGE_POLICY_BY_AIR } from "@/shared/data/baggagePolicyByAir";
import {
  getEntryDeclaration,
  isDeclarationWindowOpen,
} from "@/shared/data/entryDeclarations";
import { getTravelAuthorization } from "@/shared/data/travelAuthorizations";
import {
  ENTRY_DECLARATION_GUIDE_KEY,
  ESSENTIAL_CATEGORY_NAME,
  findEssentialGuide,
} from "@/shared/data/essentialItemGuides";
import { useTripFlights } from "@/features/flight/services/useFlightQueries";
import { getVisaRule } from "@/features/packing/create/utils/visaRules";

import { useTripChecklist } from "../hooks/useTripChecklist";
import { getTripCountdown } from "../utils/tripCountdown";
import AirlineBaggagePolicySheet from "./AirlineBaggagePolicySheet";
import EntryInfoSheet from "./EntryInfoSheet";
import RequirementTile from "./RequirementTile";
import WeatherTile from "./WeatherTile";
import { cardSurface } from "@/shared/constants/surface";

const compactBaggageText = (value: string) => {
  const paren = value.match(/\(([^)]*)\)/)?.[1];
  const outside = value.replace(/\s*\([^)]*\)/g, "").trim();

  if (!/\d/.test(outside) && paren && /\d/.test(paren)) {
    const weights = paren.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [];
    if (weights.length > 0) {
      const min = Math.min(...weights);
      const max = Math.max(...weights);
      return min === max ? `${max}KG` : `${min}~${max}KG`;
    }
  }

  return outside
    .replace(/^1개\s*\/\s*/, "") // 1개는 기본값이라 생략 (2개 이상은 유지)
    .replace(/개인휴대품/g, "휴대품")
    .replace(/\s*([/~+])\s*/g, "$1")
    .replace(/^(\d개)\s*[Xx]\s*(.+)$/, "$2씩 $1") // "2개 X 23KG" → "23KG씩 2개"
    .replace(/KG~/, "~") // "10KG~20KG" → "10~20KG"
    .replace(/^(\d)\s*개\s*합계\s*(.+)$/, "총 $2") // "2개 합계 7KG" → "총 7KG"
    .replace(/^운임\s+/, "") // "운임 등급별 상이" → "등급별 상이"
    .replace(/\s*(필수|필요)$/, "") // "유료 구매 필수" → "유료 구매"
    .trim();
};

interface TravelRequirementCardsProps {
  tripId: string;
  countryCode?: string | null;
  regionId?: string | null;
  regionName?: string | null;
  /** 입국신고 작성 창이 열렸는지 판정하는 데 쓴다 */
  startDate: string;
  endDate: string;
  /** 플로팅 메뉴에서도 열려서 상위에 리프팅된 상태 */
  baggageSheet: { isOpen: boolean; onOpen: () => void; onClose: () => void };
}

/** 날씨, 비자·입국 정보, 항공사 수하물 규정을 한 줄 세 칸으로 (탭하면 각 상세 시트) */
export default function TravelRequirementCards({
  tripId,
  countryCode,
  regionId,
  regionName,
  startDate,
  endDate,
  baggageSheet,
}: TravelRequirementCardsProps) {
  const visaSheet = useDisclosure();

  const isOverseasTrip = Boolean(
    countryCode && countryCode.toUpperCase() !== "KR",
  );

  // 짐 목록과 같은 쿼리 키라 추가 조회가 없다
  const { categories } = useTripChecklist(tripId);

  const declaration = useMemo(
    () => getEntryDeclaration(countryCode),
    [countryCode],
  );

  // 이름을 바꿔도 찾도록 정확 일치 대신 가이드 매칭으로 판정
  const declarationItem = useMemo(() => {
    if (!declaration) return null;
    return (
      categories
        .find((category) => category.name === ESSENTIAL_CATEGORY_NAME)
        ?.items?.find(
          (item) =>
            findEssentialGuide(item.name)?.key === ENTRY_DECLARATION_GUIDE_KEY,
        ) ?? null
    );
  }, [categories, declaration]);

  // getTripCountdown 은 "오늘"에 의존해 메모이제이션 금지 (utils/tripCountdown.ts)
  const { daysUntilTrip, daysUntilTripEnd } = getTripCountdown(
    startDate,
    endDate,
  );

  const isDeclarationDue =
    !!declaration &&
    !!declarationItem &&
    !declarationItem.is_checked &&
    isDeclarationWindowOpen(declaration, daysUntilTrip, daysUntilTripEnd);

  // 짧은 상태값만 보여주고, 긴 설명은 상세 시트에 있다
  const visa = useMemo(() => {
    if (!isOverseasTrip) return null;

    const rule = getVisaRule(countryCode ?? undefined, regionId ?? undefined);
    // 작성 창이 열리면 "있다"에서 "지금 해라"로 승격. 문구는 홈 여행 카드 배지와 맞춘다.
    const declarationBadge = !declaration?.required
      ? undefined
      : isDeclarationDue
        ? `${declaration.shortName} 작성 기간`
        : "입국신고 필수";
    // 무비자여도 출발 전 전자여행허가(ESTA 등)가 필요하면 '무비자' 표시만으로 오해하지 않게 배지로 알린다
    const authorization = getTravelAuthorization(countryCode, regionId);
    const badge =
      declarationBadge ??
      (authorization ? `${authorization.shortName} 필요` : undefined);

    if (rule.isUnknown) {
      return {
        text: "확인 필요",
        needsAction: true,
        badge,
      };
    }

    // 지역 예외는 무비자여도 별도 조건이 붙는다
    if (rule.overrideNote) {
      return {
        text: "조건부 입국",
        needsAction: true,
        badge,
      };
    }

    if (rule.required) {
      return {
        text: "비자 필요",
        needsAction: true,
        badge,
      };
    }

    const days = rule.info?.stayDays;
    return {
      text: days ? `무비자 ${days}일` : "무비자 입국",
      needsAction: false,
      badge,
    };
  }, [isOverseasTrip, countryCode, regionId, declaration, isDeclarationDue]);

  // 등록된 항공편의 편명 앞 2자리로 항공사 규정을 매칭 (중복 제거)
  const { data: tripFlights = [] } = useTripFlights(tripId);
  const matchedBaggagePolicies = useMemo(() => {
    const policyMap = new Map(
      BAGGAGE_POLICY_BY_AIR.map((p) => [p.iataCode, p]),
    );
    const seen = new Set<string>();
    return tripFlights
      .map((flight) => {
        const iataCode = flight.flight_id.slice(0, 2).toUpperCase();
        if (seen.has(iataCode)) return null;
        seen.add(iataCode);
        return policyMap.get(iataCode) ?? null;
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [tripFlights]);

  // 항공편이 등록됐으면 그 규정을, 아니면 전체 규정으로 가는 칸
  const baggage =
    matchedBaggagePolicies.length === 1
      ? {
          label: matchedBaggagePolicies[0].airline.replace(/\(.*/, ""),
          value: `기내 ${compactBaggageText(matchedBaggagePolicies[0].cabinBaggage)}`,
          sub: `위탁 ${compactBaggageText(matchedBaggagePolicies[0].checkedBaggage)}`,
        }
      : matchedBaggagePolicies.length > 1
        ? {
            label: "수하물",
            value: `항공사 ${matchedBaggagePolicies.length}곳`,
            sub: matchedBaggagePolicies.map((p) => p.airline).join(", "),
          }
        : { label: "수하물", value: "규정 보기", sub: "항공사별" };

  return (
    <>
      <Flex {...cardSurface} overflow="hidden">
        <WeatherTile
          regionId={regionId}
          regionName={regionName}
          startDate={startDate}
          endDate={endDate}
        />
        {visa && (
          <RequirementTile
            label="비자"
            grow={4}
            value={visa.text}
            sub={visa.badge ?? "입국 정보"}
            isValueAttention={visa.needsAction}
            isSubAttention={!!visa.badge}
            onClick={visaSheet.onOpen}
          />
        )}
        <RequirementTile
          grow={5}
          {...baggage}
          onClick={baggageSheet.onOpen}
        />
      </Flex>

      <AirlineBaggagePolicySheet
        isOpen={baggageSheet.isOpen}
        onClose={baggageSheet.onClose}
        tripPolicies={matchedBaggagePolicies}
      />

      <EntryInfoSheet
        isOpen={visaSheet.open}
        onClose={visaSheet.onClose}
        countryCode={countryCode}
        regionId={regionId}
      />
    </>
  );
}
