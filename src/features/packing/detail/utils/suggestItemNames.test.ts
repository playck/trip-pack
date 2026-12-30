import { describe, expect, it } from "vitest";

import { suggestItemNames } from "./suggestItemNames";

describe("suggestItemNames", () => {
  it("체크리스트 아이템과 수하물 키워드에서 찾는다", () => {
    expect(suggestItemNames("전자항")).toContain("전자항공권(e-ticket)");
    expect(suggestItemNames("보조")).toContain("보조배터리");
  });

  it("글자를 쓰는 중에도 찾는다", () => {
    for (const typing of ["양", "양ㅁ", "양마"]) {
      expect(suggestItemNames(typing)).toContain("양말");
    }
    // "여권"을 쓰다 "역"이 된 순간
    expect(suggestItemNames("역")).toContain("여권");
  });

  it("입력값으로 시작하는 이름을 먼저 보여 준다", () => {
    const names = suggestItemNames("배터", [], 20);
    const firstMiddle = names.findIndex((n) => !n.startsWith("배터"));
    expect(firstMiddle).toBeGreaterThan(0);
    expect(names.slice(firstMiddle).some((n) => n.startsWith("배터"))).toBe(
      false,
    );
  });

  it("이미 있는 이름과 다 쓴 이름은 뺀다", () => {
    expect(suggestItemNames("양", ["양말"])).not.toContain("양말");
    expect(suggestItemNames("양말")).not.toContain("양말");
  });

  it("빈 입력이나 자음만 있으면 보여 주지 않고, 최대 4개다", () => {
    expect(suggestItemNames("  ")).toEqual([]);
    expect(suggestItemNames("ㅇ")).toEqual([]);
    expect(suggestItemNames("스").length).toBeLessThanOrEqual(4);
  });
});
