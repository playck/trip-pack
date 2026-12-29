import { describe, expect, it } from "vitest";

import { getTripArt } from "./tripArt";

describe("getTripArt", () => {
  it("도시 그림이 있으면 나라 그림보다 먼저 쓴다", () => {
    expect(getTripArt("다낭", "VN")).toBe("/trip-art/vn-danang.svg");
  });
  it("도시 그림이 없으면 나라 그림을 쓴다", () => {
    expect(getTripArt("나트랑", "VN")).toBe("/trip-art/vn.svg");
  });
  it("목록에 없는 지역은 나라 코드로 찾는다", () => {
    expect(getTripArt("없는 도시", "FR")).toBe("/trip-art/fr.svg");
  });
  it("홈 그림은 따로 둔 세로 그림을 쓴다", () => {
    expect(getTripArt("오사카", "JP", "hero")).toBe(
      "/trip-art/hero/jp-osaka.svg",
    );
  });
  it("그림이 없으면 null", () => {
    expect(getTripArt("도쿄", "JP")).toBeNull();
    expect(getTripArt(null)).toBeNull();
  });
});
