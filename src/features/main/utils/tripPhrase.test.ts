import { describe, expect, it } from "vitest";

import { countryFlag, getDaysAround, getTripHeadline } from "./tripPhrase";

describe("getTripHeadline", () => {
  const base = { region: "오사카", phase: "during" as const };

  it("여행 중에는 며칠째인지 말로 쓴다", () => {
    expect(getTripHeadline({ ...base, dayNumber: 2 })).toBe("오사카에서\n두 번째 날");
    expect(getTripHeadline({ ...base, dayNumber: 12 })).toBe("오사카에서\n12일째");
  });

  it("출발 전에는 남은 날을 쓰고 전날은 따로 말한다", () => {
    const before = { region: "다낭", phase: "before" as const };
    expect(getTripHeadline({ ...before, dayNumber: -24 })).toBe("다낭까지\n25일 남았어요");
    expect(getTripHeadline({ ...before, dayNumber: 0 })).toBe("다낭 여행이\n내일이에요");
  });

  it("여행지가 없으면 null", () => {
    expect(getTripHeadline({ ...base, region: null, dayNumber: 1 })).toBeNull();
  });
});

describe("getDaysAround", () => {
  it("짧은 여행은 모든 날을 보여준다", () => {
    const days = getDaysAround("2026-12-28", "2026-12-31", 2);
    expect(days.map((d) => d.date)).toEqual([28, 29, 30, 31]);
    expect(days.find((d) => d.isToday)).toMatchObject({ weekday: "화", date: 29 });
  });

  it("긴 여행은 오늘을 품은 다섯 날만 보여준다", () => {
    const pick = (day: number) =>
      getDaysAround("2026-12-01", "2026-12-20", day).map((d) => d.date);
    expect(pick(1)).toEqual([1, 2, 3, 4, 5]);
    expect(pick(10)).toEqual([8, 9, 10, 11, 12]);
    expect(pick(20)).toEqual([16, 17, 18, 19, 20]);
  });

  it("끝나는 날이 없으면 하루짜리로 본다", () => {
    expect(getDaysAround("2026-12-28", null, 1)).toHaveLength(1);
  });
});

it("countryFlag", () => {
  expect(countryFlag("JP")).toBe("🇯🇵");
  expect(countryFlag(null)).toBeNull();
});
