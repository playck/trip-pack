import { getTripCountdown } from "@/features/packing/list/utils/tripCountdown";

import type { Trip } from "../types";

export type TripPhase = "before" | "during" | "after";

/** 카드·홈 배지에 쓰는 여행 상태. "오늘"에 의존하므로 메모이제이션하지 않는다. */
export function getTripStatus(trip: Pick<Trip, "start_date" | "end_date">): {
  phase: TripPhase;
  label: string;
  /** 여행 며칠째인지(1부터). 여행 중에만 의미가 있다 */
  dayNumber: number;
} {
  const { daysUntilTrip, daysUntilTripEnd } = getTripCountdown(
    trip.start_date,
    trip.end_date,
  );
  const dayNumber = 1 - daysUntilTrip;

  if (daysUntilTripEnd < 0) return { phase: "after", label: "여행종료", dayNumber };
  if (daysUntilTrip <= 0) return { phase: "during", label: "여행중", dayNumber };
  return { phase: "before", label: `D-${daysUntilTrip}`, dayNumber };
}
