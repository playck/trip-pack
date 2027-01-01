import type { CategoryChip } from "@/shared/components/checklist/CategoryChips";

export const ALL_TAB = "all";
export const SHARED_TAB = "shared";

export type ChecklistKind = "packing" | "shopping" | "todo";

interface CategoryLike {
  id: string;
  name: string;
  items: { is_checked: boolean | null }[];
}

const toChip = (key: string, label: string, items: CategoryLike["items"]) => ({
  key,
  label,
  completed: items.filter((item) => item.is_checked).length,
  total: items.length,
});

/**
 * "전체"와 준비물·쇼핑·할일 분류를 한 줄로 늘어놓는다.
 * `shared` 를 주면 공용 짐을 "전체" 옆에 두고, 그중 내가 맡은 짐만 "전체"에 센다.
 */
export function buildChips(
  groups: Record<ChecklistKind, CategoryLike[]>,
  shared?: { items: CategoryLike["items"]; myItems: CategoryLike["items"] },
): CategoryChip[] {
  const kinds: ChecklistKind[] = ["packing", "shopping", "todo"];
  const all = kinds.flatMap((kind) => groups[kind].flatMap((c) => c.items));

  return [
    {
      ...toChip(ALL_TAB, "전체", [...(shared?.myItems ?? []), ...all]),
      hideCount: true,
    },
    ...(shared ? [toChip(SHARED_TAB, "공용 짐", shared.items)] : []),
    ...kinds.flatMap((kind) =>
      groups[kind].map((c) => toChip(`${kind}:${c.id}`, c.name, c.items)),
    ),
  ];
}

/** 고른 적이 없거나 그 분류가 지워졌으면, 아직 남은 짐이 있는 첫 분류. 다 챙겼으면 전체. */
export function resolveTab(chips: CategoryChip[], picked?: string): string {
  if (picked && chips.some((chip) => chip.key === picked)) return picked;
  return (
    chips.find(
      (chip) => chip.key.startsWith("packing:") && chip.completed < chip.total,
    )?.key ?? ALL_TAB
  );
}

/** 이 종류에서 보여줄 분류 id. 다른 종류를 골랐으면 `null`, 전체면 "all" */
export function visibleIdFor(kind: ChecklistKind, tab: string): string | null {
  if (tab === ALL_TAB) return ALL_TAB;
  return tab.startsWith(`${kind}:`) ? tab.slice(kind.length + 1) : null;
}

/** "packing:id" 를 종류와 분류 id 로 나눈다. 전체나 공용 짐이면 null */
export function parseTab(
  tab: string,
): { kind: ChecklistKind; id: string } | null {
  if (tab === ALL_TAB || tab === SHARED_TAB) return null;
  const at = tab.indexOf(":");
  return { kind: tab.slice(0, at) as ChecklistKind, id: tab.slice(at + 1) };
}

export function filterVisible<T extends { id: string }>(
  categories: T[],
  visibleId: string | null,
): T[] {
  if (visibleId === ALL_TAB) return categories;
  return categories.filter((category) => category.id === visibleId);
}
