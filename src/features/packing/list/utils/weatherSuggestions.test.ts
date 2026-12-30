import { describe, expect, it } from "vitest";

import type { CategoryWithItems } from "../../type";
import { getWeatherSuggestions } from "./weatherSuggestions";

const START = "2027-01-10";
const day = (date: string, minTemp: number, maxTemp: number, rainChance = 0) => ({
  date,
  minTemp,
  maxTemp,
  rainChance,
});
const list = (...names: string[]) =>
  [
    { id: "clothes", name: "의류", items: names.map((name) => ({ name })) },
    { id: "misc", name: "기타용품", items: [] },
  ] as unknown as CategoryWithItems[];

const suggest = (forecast: ReturnType<typeof day>[], ...names: string[]) =>
  getWeatherSuggestions(forecast, START, list(...names)).map((s) => [
    s.itemName,
    s.categoryId,
  ]);

describe("getWeatherSuggestions", () => {
  it("비 오는 날이 있고 우산이 없으면 권한다. 양산은 우산이 아니다", () => {
    const rainy = [day("2027-01-10", 18, 24, 0.8)];
    expect(suggest(rainy)).toEqual([["우산(접이식)", "misc"]]);
    expect(suggest(rainy, "양산/UV 우산")).toEqual([["우산(접이식)", "misc"]]);
    expect(suggest(rainy, "우산(접이식)")).toEqual([]);
    expect(suggest(rainy, "우비/방수 재킷")).toEqual([]);
  });

  it("최저 기온에 맞는 겉옷 하나만 권한다", () => {
    expect(suggest([day("2027-01-10", -3, 4)], "겉옷")).toEqual([
      ["방한 패딩/코트", "clothes"],
    ]);
    expect(suggest([day("2027-01-10", 12, 20)])).toEqual([["겉옷", "clothes"]]);
    expect(suggest([day("2027-01-10", 12, 20)], "방한 패딩/코트")).toEqual([]);
  });

  it("더우면 모자를 권하고 수영모자는 모자로 치지 않는다", () => {
    const hot = [day("2027-01-10", 24, 32)];
    expect(suggest(hot, "수영모자")).toEqual([["모자", "clothes"]]);
    expect(suggest(hot, "모자")).toEqual([]);
  });

  it("출발 전 날씨는 보지 않는다", () => {
    expect(suggest([day("2027-01-09", -5, 0, 1)])).toEqual([]);
  });
});
