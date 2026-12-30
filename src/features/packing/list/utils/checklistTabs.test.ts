import { describe, expect, it } from "vitest";

import {
  ALL_TAB,
  buildChips,
  filterVisible,
  parseTab,
  resolveTab,
  visibleIdFor,
} from "./checklistTabs";

const category = (id: string, ...checked: boolean[]) => ({
  id,
  name: id,
  items: checked.map((is_checked) => ({ is_checked })),
});

const chips = buildChips({
  packing: [category("done", true), category("left", true, false)],
  shopping: [category("shop", false)],
  todo: [],
});

it("parseTab 은 종류와 id 를 나누고 전체는 null", () => {
  expect(parseTab("shopping:a1")).toEqual({ kind: "shopping", id: "a1" });
  expect(parseTab(ALL_TAB)).toBeNull();
});

describe("checklistTabs", () => {
  it("전체 개수는 모든 종류를 더한다", () => {
    expect(chips[0]).toMatchObject({ key: ALL_TAB, completed: 2, total: 4 });
    expect(chips.map((c) => c.key).slice(1)).toEqual([
      "packing:done",
      "packing:left",
      "shopping:shop",
    ]);
  });
  it("처음에는 남은 짐이 있는 첫 분류를 연다", () => {
    expect(resolveTab(chips)).toBe("packing:left");
  });
  it("고른 분류가 지워졌으면 기본 분류로 돌아간다", () => {
    expect(resolveTab(chips, "shopping:shop")).toBe("shopping:shop");
    expect(resolveTab(chips, "shopping:gone")).toBe("packing:left");
  });
  it("다 챙겼으면 전체", () => {
    const done = buildChips({
      packing: [category("a", true)],
      shopping: [],
      todo: [],
    });
    expect(resolveTab(done)).toBe(ALL_TAB);
  });
  it("고른 종류의 분류만 남긴다", () => {
    const list = [category("a"), category("b")];
    expect(visibleIdFor("packing", "shopping:a")).toBeNull();
    expect(filterVisible(list, visibleIdFor("packing", "shopping:a"))).toEqual([]);
    expect(filterVisible(list, visibleIdFor("packing", "packing:b"))).toEqual([
      list[1],
    ]);
    expect(filterVisible(list, visibleIdFor("todo", ALL_TAB))).toEqual(list);
  });
});
