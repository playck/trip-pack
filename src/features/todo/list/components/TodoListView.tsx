import { useMemo } from "react";
import { VStack, Text } from "@chakra-ui/react";
import { useNavigate } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { Package } from "lucide-react";

import ChecklistGroup from "@/shared/components/checklist/ChecklistGroup";
import ChecklistRow from "@/shared/components/checklist/ChecklistRow";
import { CATEGORY_ICONS } from "@/features/packing/list/constants/category";
import type { TodoCategoryWithItems } from "../../type";
import { formatDueDateLabel, getDueDateColor } from "../utils/formatTodoInfo";

interface TodoListViewProps {
  categories: TodoCategoryWithItems[];
  tripId: string;
  onToggleItem?: (itemId: string, isChecked: boolean) => void;
  showUncheckedOnly: boolean;
  showOnlyMine: boolean;
  currentMemberId?: string;
  expandedCategories: Record<string, boolean>;
  toggleCategory: (categoryId: string) => void;
}

export default function TodoListView({
  categories,
  tripId,
  onToggleItem,
  showUncheckedOnly,
  showOnlyMine,
  currentMemberId,
  expandedCategories,
  toggleCategory,
}: TodoListViewProps) {
  const navigate = useNavigate();

  const handleCategoryClick = (categoryId: string) => {
    navigate({
      to: "/todo/category/$tripId",
      params: { tripId },
      search: { categoryId },
    });
  };

  const sortedItemsByCategory = useMemo(() => {
    const result: Record<
      string,
      { item: TodoCategoryWithItems["items"][0]; index: number }[]
    > = {};

    categories.forEach((category) => {
      if (!category.items || category.items.length === 0) {
        result[category.id] = [];
        return;
      }

      let items = [...category.items];

      if (showOnlyMine && currentMemberId) {
        items = items.filter(
          (item) =>
            item.assignees.length === 0 ||
            item.assignees.some((a) => a.member_id === currentMemberId)
        );
      }

      if (showUncheckedOnly) {
        items = items.filter((item) => !item.is_checked);
      }

      result[category.id] = items.map((item, index) => ({ item, index }));
    });

    return result;
  }, [categories, showUncheckedOnly, showOnlyMine, currentMemberId]);

  return (
    <VStack gap={4} align="stretch" w="full">
      {categories.map((category) => {
        const IconComponent = (
          category.icon_key
            ? CATEGORY_ICONS[category.icon_key] || Package
            : Package
        ) as LucideIcon;
        const isExpanded = expandedCategories[category.id] ?? true;
        const completed = category.items.filter((i) => i.is_checked).length;
        const total = category.items.length;
        const sortedItems = sortedItemsByCategory[category.id] ?? [];

        return (
          <ChecklistGroup
            key={category.id}
            name={category.name}
            icon={IconComponent}
            completed={completed}
            total={total}
            isExpanded={isExpanded}
            onToggleExpand={() => toggleCategory(category.id)}
            onEdit={() => handleCategoryClick(category.id)}
            isEmpty={sortedItems.length === 0}
            emptyText={
              showOnlyMine
                ? "나에게 할당된 할일이 없습니다"
                : showUncheckedOnly && total > 0
                  ? "모든 항목을 체크했습니다"
                  : "아이템이 없습니다"
            }
          >
            {sortedItems.map(({ item, index }) => {
                const checked = item.is_checked ?? false;
                const assigneeNames = item.assignees
                  .map((a) => a.username)
                  .filter(Boolean) as string[];
                const dueDateLabel = formatDueDateLabel(item.due_date);
                const dueDateColor = getDueDateColor(item.due_date, checked);

                return (
                  <ChecklistRow
                    key={item.id || index}
                    name={item.name}
                    checked={checked}
                    onToggle={() => {
                      if (item.id) onToggleItem?.(item.id, !checked);
                    }}
                    below={
                      assigneeNames.length > 0 ? (
                        <Text fontSize="sm" color="gray.600">
                          담당 {assigneeNames.join(", ")}
                        </Text>
                      ) : undefined
                    }
                  >
                    {dueDateLabel ? (
                      <Text
                        fontSize="sm"
                        color={dueDateColor}
                        flexShrink={0}
                        fontWeight="medium"
                      >
                        {dueDateLabel}
                      </Text>
                    ) : null}
                  </ChecklistRow>
                );
              })}
          </ChecklistGroup>
        );
      })}
    </VStack>
  );
}
