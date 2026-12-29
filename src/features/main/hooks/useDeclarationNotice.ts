import { useQueryClient } from "@tanstack/react-query";

import { isDeclarationCheckedInCache } from "@/features/packing/list/utils/declarationStatus";
import { getTripCountdown } from "@/features/packing/list/utils/tripCountdown";
import {
  getEntryDeclaration,
  isDeclarationWindowOpen,
} from "@/shared/data/entryDeclarations";

import type { Trip } from "../types";

/**
 * 전자 입국신고 작성 기간이면 배지 문구, 아니면 `null`.
 * 추가 쿼리 없이 날짜·국가 + 이미 캐시된 체크리스트만 읽는다 — 캐시가 없으면
 * 체크 여부를 모르니 배지를 보여주는 쪽(과경고)으로 동작한다.
 */
export function useDeclarationNotice(trip: Trip): string | null {
  const queryClient = useQueryClient();
  const declaration = getEntryDeclaration(trip.country_code);
  const { daysUntilTrip, daysUntilTripEnd } = getTripCountdown(
    trip.start_date,
    trip.end_date,
  );

  if (
    !declaration ||
    !isDeclarationWindowOpen(declaration, daysUntilTrip, daysUntilTripEnd) ||
    isDeclarationCheckedInCache(queryClient, trip.id)
  ) {
    return null;
  }
  return `${declaration.shortName} 작성 기간`;
}
