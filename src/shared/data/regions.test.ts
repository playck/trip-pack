import { describe, expect, it } from "vitest";
import { getVisaRule } from "@/features/packing/create/utils/visaRules";
import { getEntryDeclaration } from "./entryDeclarations";
import { getPlugNote } from "./plugStandards";
import { regionsList } from "./regions";
import { searchRegions } from "@/features/packing/create/hooks/useSearchRegions";

describe("내몽골(IMN) 여행", () => {
  // IMN은 지역 구분용 자체 코드라 국가별 규정 표에 없다 — 입국·비자·콘센트는 중국(CN) 기준
  it("비자·입국신고·콘센트 정보를 중국 기준으로 찾는다", () => {
    expect(getVisaRule("IMN", "imn-innermongolia")).toEqual(
      getVisaRule("CN", "imn-innermongolia"),
    );
    expect(getEntryDeclaration("IMN")).toEqual(getEntryDeclaration("CN"));
    expect(getPlugNote("IMN")).toBe(getPlugNote("CN"));
  });
});

describe("여행지 목록", () => {
  it("id 와 이름이 겹치지 않는다", () => {
    // 대표 사진은 이름으로 지역을 찾으므로 이름이 겹치면 다른 나라 사진이 나온다
    for (const key of ["id", "name"] as const) {
      const values = regionsList.map((r) => r[key]);
      expect(values.filter((v, i) => values.indexOf(v) !== i)).toEqual([]);
    }
  });

  it.each([
    ["상하이", "cn-shanghai"],
    ["칭다오", "cn-qingdao"],
    ["이스탄불", "tr-istanbul"],
    ["피렌체", "it-florence"],
    ["칸쿤", "mx-cancun"],
    ["거제", "kr-geoje"],
    ["파리", "fr-paris"],
    ["니스", "fr-nice"],
    ["빈", "at-vienna"],
  ])("%s 를 찾으면 맨 위에 나온다", (query, id) => {
    expect(searchRegions(query)[0]?.id).toBe(id);
  });
});
