import { expect, it } from "vitest";

import { ESSENTIAL_CATEGORY_NAME } from "@/shared/data/essentialItemGuides";

import type { CategoryWithItems, ChecklistItem } from "../../type";
import { groupByBag } from "./groupByBag";

const category = (
  name: string,
  ...items: [name: string, cabinPolicy?: string][]
) =>
  ({
    id: name,
    name,
    items: items.map(
      ([itemName, cabin_policy = "allowed"]) =>
        ({ id: itemName, name: itemName, cabin_policy }) as ChecklistItem,
    ),
  }) as CategoryWithItems;

const names = (categories: CategoryWithItems[], countryCode = "TH") =>
  Object.fromEntries(
    groupByBag(categories, countryCode).map((bag) => [
      bag.name,
      bag.items.map((item) => item.name),
    ]),
  );

it("위탁 금지는 들고 타기, 기내 금지는 부치기, 액체는 조건 확인으로 나눈다", () => {
  expect(
    names([
      category("전자제품", ["보조배터리"], ["충전 케이블(USB-C/Lightning 등)"]),
      category("자연", ["등산 스틱(접이식)", "prohibited"]),
      category("세면용품", ["치약", "restricted"]),
    ]),
  ).toEqual({
    "꼭 들고 타기": ["보조배터리"],
    "꼭 부치기": ["등산 스틱(접이식)"],
    "들고 타려면 조건 확인": ["치약"],
    "어느 가방이든": ["충전 케이블(USB-C/Lightning 등)"],
  });
});

it("필수 준비물은 규정이 없어도 들고 탄다", () => {
  expect(names([category(ESSENTIAL_CATEGORY_NAME, ["여권"])])).toEqual({
    "꼭 들고 타기": ["여권"],
  });
});

it("도착 나라가 금지한 물건은 따로 알린다", () => {
  const packed = [category("간식", ["육포"])];
  expect(names(packed, "JP")).toEqual({ "가져갈 수 없어요": ["육포"] });
  expect(names(packed, "TH")).not.toHaveProperty("가져갈 수 없어요");
});
