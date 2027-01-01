import { VStack, Text } from "@chakra-ui/react";
import { useNavigate } from "@tanstack/react-router";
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

  return (
    <VStack gap={4} align="stretch" w="full">
      {categories.map((category) => {
        const unchecked = category.items.filter((i) => !i.is_checked);
        const visibleItems = showUncheckedOnly ? unchecked : category.items;

        return (
          <ChecklistGroup
            key={category.id}
            name={category.name}
            icon={CATEGORY_ICONS[category.icon_key ?? ""] ?? Package}
            completed={category.items.length - unchecked.length}
            total={category.items.length}
            isExpanded={expandedCategories[category.id] ?? true}
            onToggleExpand={() => toggleCategory(category.id)}
            onEdit={() => handleCategoryClick(category.id)}
            isEmpty={visibleItems.length === 0}
            emptyText={
              showUncheckedOnly && category.items.length > 0
                ? "모든 항목을 체크했습니다"
                : "아이템이 없습니다"
            }
          >
            {visibleItems.map((item) => {
              const checked = item.is_checked ?? false;
              const info = formatShoppingInfo(item.price, item.quantity);

              return (
                <ChecklistRow
                  key={item.id}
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
