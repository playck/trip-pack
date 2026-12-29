import { describe, expect, it } from "vitest";

import { buildDayTabs } from "./dayTabs";

describe("buildDayTabs", () => {
  it("오늘은 요일 대신 오늘로, 달이 바뀌면 달을 붙인다", () => {
    const tabs = buildDayTabs(
      ["2026-12-30", "2026-12-31", "2027-01-01"].map((date) => ({
        value: date,
        date,
      })),
      "2026-12-31",
      "all",
    );
    expect(tabs.map((t) => [t.label, t.main])).toEqual([
      ["날짜", "전체"],
      ["수", "30"],
      ["오늘", "31"],
      ["금", "1/1"],
    ]);
  });
});
