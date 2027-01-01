import { describe, expect, it } from "vitest";

import { getNights, pickDate } from "./tripDates";

const day = (month: number, date: number) => new Date(2027, month - 1, date);
const EMPTY = { startDate: null, endDate: null };

describe("pickDate", () => {
  it("처음 누르면 가는 날, 다음에 누르면 오는 날이다", () => {
    const first = pickDate(EMPTY, day(1, 10));
    expect(first).toEqual({ startDate: day(1, 10), endDate: null });
    expect(pickDate(first, day(1, 14))).toEqual({
      startDate: day(1, 10),
      endDate: day(1, 14),
    });
  });

  it("같은 날을 두 번 누르면 당일치기다", () => {
    const dates = pickDate(pickDate(EMPTY, day(1, 10)), day(1, 10));
    expect(getNights(dates)).toBe(0);
  });

  it("가는 날보다 앞을 누르면 가는 날을 다시 고른다", () => {
    expect(
      pickDate({ startDate: day(1, 10), endDate: null }, day(1, 5)),
    ).toEqual({ startDate: day(1, 5), endDate: null });
  });

  it("둘 다 고른 뒤 누르면 처음부터 다시 고른다", () => {
    expect(
      pickDate({ startDate: day(1, 10), endDate: day(1, 14) }, day(1, 20)),
    ).toEqual({ startDate: day(1, 20), endDate: null });
  });
});
