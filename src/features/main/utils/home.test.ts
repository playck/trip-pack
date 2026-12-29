import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Trip } from "../types";
import { splitLeadTrip } from "./leadTrip";
import { getTripStatus } from "./tripStatus";

const trip = (id: string) => ({ id }) as Trip;

describe("splitLeadTrip", () => {
  it("여행 중인 여행이 먼저다", () => {
    const { lead, rest } = splitLeadTrip([trip("now")], [trip("a"), trip("b")]);
    expect(lead?.id).toBe("now");
    expect(rest.map((t) => t.id)).toEqual(["a", "b"]);
  });
  it("여행 중이 없으면 가장 가까운 여행", () => {
    expect(splitLeadTrip(null, [trip("a"), trip("b")]).lead?.id).toBe("a");
  });
  it("아무 여행도 없으면 null", () => {
    expect(splitLeadTrip([], [])).toEqual({ lead: null, rest: [] });
  });
});

describe("getTripStatus", () => {
  beforeEach(() => vi.useFakeTimers().setSystemTime(new Date(2026, 11, 29, 23)));
  afterEach(() => vi.useRealTimers());

  it("출발 전에는 남은 날짜", () => {
    const s = getTripStatus({ start_date: "2026-12-30", end_date: "2027-01-02" });
    expect([s.phase, s.label]).toEqual(["before", "D-1"]);
  });
  it("여행 중에는 며칠째인지 센다", () => {
    const s = getTripStatus({ start_date: "2026-12-28", end_date: "2026-12-29" });
    expect([s.phase, s.dayNumber]).toEqual(["during", 2]);
  });
  it("종료일이 없으면 당일 여행으로 본다", () => {
    expect(getTripStatus({ start_date: "2026-12-29", end_date: null }).phase).toBe("during");
    expect(getTripStatus({ start_date: "2026-12-28", end_date: null }).phase).toBe("after");
  });
});
