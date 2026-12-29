import { useMemo } from "react";
import { VStack, Text } from "@chakra-ui/react";
import { useNavigate } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { Package } from "lucide-react";

import ChecklistGroup from "@/shared/components/checklist/ChecklistGroup";
import ChecklistRow from "@/shared/components/checklist/ChecklistRow";
import { CATEGORY_ICONS } from "@/features/packing/list/constants/category";
import type { ShoppingCategoryWithItems } from "../../type";
import { formatShoppingInfo } from "../utils/formatPrice";

interface ShoppingListViewProps {
  categories: ShoppingCategoryWithItems[];
  tripId: string;
  onToggleItem?: (itemId: string, isChecked: boolean) => void;
  showUncheckedOnly: boolean;
  expandedCategories: Record<string, boolean>;
  toggleCategory: (categoryId: string) => void;
}

export default function ShoppingListView({
  categories,
  tripId,
  onToggleItem,
  showUncheckedOnly,
  expandedCategories,
  toggleCategory,
}: ShoppingListViewProps) {
  const navigate = useNavigate();

  const handleCategoryClick = (categoryId: string) => {
    navigate({
      to: "/shopping/category/$tripId",
      params: { tripId },
      search: { categoryId },
    });
  };

  const sortedItemsByCategory = useMemo(() => {
    const result: Record<
      string,
      { item: ShoppingCategoryWithItems["items"][0]; index: number }[]
    > = {};

    categories.forEach((category) => {
      if (!category.items || category.items.length === 0) {
        result[category.id] = [];
        return;
      }

      const items = showUncheckedOnly
        ? category.items.filter((item) => !item.is_checked)
        : category.items;

      result[category.id] = items.map((item, index) => ({ item, index }));
    });

    return result;
  }, [categories, showUncheckedOnly]);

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
              showUncheckedOnly && total > 0
                ? "모든 항목을 체크했습니다"
                : "아이템이 없습니다"
            }
          >
            {sortedItems.map(({ item, index }) => {
                const checked = item.is_checked ?? false;
                const info = formatShoppingInfo(item.price, item.quantity);

                return (
                  <ChecklistRow
                    key={item.id || index}
                    name={item.name}
                    checked={checked}
                    onToggle={() => {
                      if (item.id) onToggleItem?.(item.id, !checked);
                    }}
                  >
                    {info ? (
                      <Text fontSize="sm" color="gray.600" flexShrink={0}>
                        {info}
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
