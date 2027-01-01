import { expect, it } from "vitest";

import { mergeSameNameCategories, pickNewItems } from "./mergeChecklist";

const items = (...names: string[]) => names.map((name) => ({ name }));

it("이미 있는 아이템은 빼고 대소문자·앞뒤 공백은 같은 이름으로 본다", () => {
  expect(
    pickNewItems(
      items("양말", " esim ", "양말 5켤레", "선크림", "선크림", " "),
      items("양말", "eSIM"),
    ),
  ).toEqual(items("양말 5켤레", "선크림"));
});

it("이름이 같은 카테고리는 하나로 합친다", () => {
  expect(
    mergeSameNameCategories([
      { name: "의류", items: items("반팔") },
      { name: "세면용품", items: items("칫솔") },
      { name: "의류 ", items: items("반팔", "잠옷") },
    ]),
  ).toEqual([
    { name: "의류", items: items("반팔", "잠옷") },
    { name: "세면용품", items: items("칫솔") },
  ]);
});
