import type { ChecklistProgress } from "./progressCalculator";

/** 홈 카드와 짐 화면 맨 위에 같이 쓰는 문구 */
export function getPackingTitle({
  totalItems,
  checkedItems,
}: Pick<ChecklistProgress, "totalItems" | "checkedItems">): string {
  if (totalItems === 0) return "짐 목록이 비어 있어요";
  const left = totalItems - checkedItems;
  return left === 0 ? "짐을 다 챙겼어요" : `짐 ${left}개 남았어요`;
}
