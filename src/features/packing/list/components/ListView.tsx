import { useState, useMemo } from "react";
import { VStack, useDisclosure } from "@chakra-ui/react";
import { useNavigate, useParams } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { Package } from "lucide-react";

import { CabinPolicyIcon } from "@/shared/components";
import ChecklistGroup from "@/shared/components/checklist/ChecklistGroup";
import ChecklistRow from "@/shared/components/checklist/ChecklistRow";
import {
  ESSENTIAL_CATEGORY_NAME,
  findEssentialGuide,
} from "@/shared/data/essentialItemGuides";

import type { CategoryWithItems } from "../../type";
import { CATEGORY_ICONS } from "../constants/category";
import PackingItemPolicyContainer from "./PackingItemPolicyContainer";
import { resolveBaggagePolicy } from "../hooks/useBaggagePolicy";
import EssentialGuideButton from "./EssentialGuideButton";
import { PassportExpiryPill } from "@/features/passport";
import EssentialItemGuideSheet from "./EssentialItemGuideSheet";

type ChecklistItem = CategoryWithItems["items"][0];
interface ListViewProps {
  categories: CategoryWithItems[];
  onToggleItem?: (itemId: string, isChecked: boolean) => void;
  countryCode?: string | null;
  /** 여행 출발일. 여권 만료일 경고 판정 기준 */
  startDate?: string | null;
  showUncheckedOnly: boolean;
  expandedCategories: Record<string, boolean>;
  toggleCategory: (categoryId: string) => void;
  /** 가방별 묶음처럼 편집 화면이 없는 목록이면 false */
  canEdit?: boolean;
}

export default function ListView({
  categories,
  onToggleItem,
  countryCode,
  startDate,
  showUncheckedOnly,
  expandedCategories,
  toggleCategory,
  canEdit = true,
}: ListViewProps) {
  const navigate = useNavigate();
  const { tripId } = useParams({ from: "/packing/list/$tripId" });
  const [selectedItem, setSelectedItem] = useState<ChecklistItem | null>(null);
  const [guideItem, setGuideItem] = useState<ChecklistItem | null>(null);
  const {
    open: isPolicyOpen,
    onOpen: onPolicyOpen,
    onClose: onPolicyClose,
  } = useDisclosure();
  const {
    open: isGuideOpen,
    onOpen: onGuideOpen,
    onClose: onGuideClose,
  } = useDisclosure();

  const getCompletionCount = (category: CategoryWithItems) => {
    if (!category.items || category.items.length === 0)
      return { completed: 0, total: 0 };

    const completed = category.items.filter((item) => item.is_checked).length;

    return { completed, total: category.items.length };
  };

  const handleItemClick = (categoryName: string) => {
    navigate({
      to: "/packing/category/$tripId",
      params: { tripId },
      search: { category: categoryName },
    });
  };

  const sortedItemsByCategory = useMemo(() => {
    const result: Record<string, { item: ChecklistItem; index: number }[]> = {};

    categories.forEach((category) => {
      if (!category.items || category.items.length === 0) {
        result[category.id] = [];
        return;
      }

      const items = showUncheckedOnly
        ? category.items.filter((item) => !item.is_checked)
        : category.items;

      result[category.id] = items.map((item, index: number) => ({
        item,
        index,
      }));
    });

    return result;
  }, [categories, showUncheckedOnly]);

  const handlePolicyClick = (e: React.MouseEvent, item: ChecklistItem) => {
    e.stopPropagation();
    setSelectedItem(item);
    onPolicyOpen();
  };

  const handleGuideClick = (e: React.MouseEvent, item: ChecklistItem) => {
    e.stopPropagation();
    setGuideItem(item);
    onGuideOpen();
  };

  return (
    <VStack gap={4} align="stretch" w="full">
      <VStack gap={4} align="stretch" w="full">
        {categories.map((category) => {
          const IconComponent = (
            category.icon_key
              ? CATEGORY_ICONS[category.icon_key] || Package
              : CATEGORY_ICONS[category.name] || Package
          ) as LucideIcon;
          const isExpanded = expandedCategories[category.id] ?? true;
          const isEssentialCategory = category.name === ESSENTIAL_CATEGORY_NAME;
          const { completed, total } = getCompletionCount(category);
          const sortedItems = sortedItemsByCategory[category.id] || [];

          return (
            <ChecklistGroup
              key={category.id}
              name={category.name}
              icon={IconComponent}
              completed={completed}
              total={total}
              isExpanded={isExpanded}
              onToggleExpand={() => toggleCategory(category.id)}
              onEdit={
                canEdit ? () => handleItemClick(category.name) : undefined
              }
              isEmpty={sortedItems.length === 0}
              emptyText={
                showUncheckedOnly && total > 0
                  ? "모든 항목을 체크했습니다"
                  : "아이템이 없습니다"
              }
            >
              {sortedItems.map(({ item, index }) => {
                const checked = item.is_checked || false;
                // 상세 화면과 같은 판정 — DB 값만 보면 보조배터리(위탁 금지) 경고가 빠진다
                const { cabinPolicy } = resolveBaggagePolicy(item, countryCode);

                return (
                  <ChecklistRow
                    key={item.id || index}
                    name={item.name}
                    checked={checked}
                    onToggle={() => {
                      if (item.id) onToggleItem?.(item.id, !checked);
                    }}
                  >
                    <PassportExpiryPill
                      itemName={item.name}
                      startDate={startDate}
                    />
                    {isEssentialCategory && findEssentialGuide(item.name) && (
                      <EssentialGuideButton
                        itemName={item.name}
                        onClick={(e) => handleGuideClick(e, item)}
                      />
                    )}
                    {cabinPolicy && cabinPolicy !== "allowed" && (
                      <CabinPolicyIcon
                        policy={cabinPolicy}
                        size={16}
                        onClick={(e) => handlePolicyClick(e, item)}
                      />
                    )}
                  </ChecklistRow>
                );
              })}
            </ChecklistGroup>
          );
        })}
      </VStack>

      <PackingItemPolicyContainer
        isOpen={isPolicyOpen}
        onClose={onPolicyClose}
        item={selectedItem}
        countryCode={countryCode}
      />

      <EssentialItemGuideSheet
        isOpen={isGuideOpen}
        onClose={onGuideClose}
        item={guideItem}
        countryCode={countryCode}
        onToggleCheck={onToggleItem}
      />
    </VStack>
  );
}
