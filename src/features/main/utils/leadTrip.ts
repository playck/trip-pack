import type { Trip } from "../types";

/** 홈 맨 위에 크게 보여 줄 여행 하나와 나머지. 여행 중인 것이 먼저, 없으면 가장 가까운 여행. */
export function splitLeadTrip(
  currentTrips: Trip[] | null,
  futureTrips: Trip[],
): { lead: Trip | null; rest: Trip[] } {
  const [lead = null, ...rest] = [...(currentTrips ?? []), ...futureTrips];
  return { lead, rest };
}
