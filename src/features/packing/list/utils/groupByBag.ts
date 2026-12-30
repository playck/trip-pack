import { ESSENTIAL_CATEGORY_NAME } from "@/shared/data/essentialItemGuides";

import type { CategoryWithItems, ChecklistItem } from "../../type";
import { resolveBaggagePolicy } from "../hooks/useBaggagePolicy";

const BAGS = [
  { id: "cabin", name: "꼭 들고 타기" },
  { id: "checked", name: "꼭 부치기" },
  { id: "check", name: "들고 타려면 조건 확인" },
  { id: "either", name: "어느 가방이든" },
  { id: "banned", name: "가져갈 수 없어요" },
] as const;

type BagId = (typeof BAGS)[number]["id"];

const getBag = (
  item: ChecklistItem,
  categoryName: string,
  countryCode?: string | null,
): BagId => {
  const { cabinPolicy, checkedPolicy } = resolveBaggagePolicy(
    item,
    countryCode,
  );
  if (cabinPolicy === "prohibited") {
    return checkedPolicy === "prohibited" ? "banned" : "checked";
  }
  if (checkedPolicy === "prohibited") return "cabin";
  // 여권·항공권·결제카드는 규정과 상관없이 부치면 안 된다
  if (categoryName === ESSENTIAL_CATEGORY_NAME) return "cabin";
  return cabinPolicy === "restricted" ? "check" : "either";
};

/** 짐을 분류 대신 어느 가방에 넣을지로 다시 묶는다. 빈 묶음은 뺀다. */
export function groupByBag(
  categories: CategoryWithItems[],
  countryCode?: string | null,
): CategoryWithItems[] {
  const items: Record<BagId, ChecklistItem[]> = {
    cabin: [],
    checked: [],
    check: [],
    either: [],
    banned: [],
  };
  for (const category of categories) {
    for (const item of category.items) {
      items[getBag(item, category.name, countryCode)].push(item);
    }
  }

  return BAGS.filter((bag) => items[bag.id].length > 0).map((bag, index) => ({
    id: `bag:${bag.id}`,
    name: bag.name,
    items: items[bag.id],
    icon_key: null,
    display_order: index,
    created_at: null,
    // 화면에만 있는 묶음이라 실제 행이 아니다
    trip_id: "",
    created_by: "",
  }));
}
