import { useState } from "react";
import { VStack, useDisclosure } from "@chakra-ui/react";
import { useNavigate, useParams } from "@tanstack/react-router";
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
}

export default function ListView({
  categories,
  onToggleItem,
  countryCode,
  startDate,
  showUncheckedOnly,
  expandedCategories,
  toggleCategory,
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

  const handleItemClick = (categoryName: string) => {
    navigate({
      to: "/packing/category/$tripId",
      params: { tripId },
      search: { category: categoryName },
    });
  };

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
          const isEssentialCategory = category.name === ESSENTIAL_CATEGORY_NAME;
          const items = category.items ?? [];
          const unchecked = items.filter((item) => !item.is_checked);
          const visibleItems = showUncheckedOnly ? unchecked : items;

          return (
            <ChecklistGroup
              key={category.id}
              name={category.name}
              icon={CATEGORY_ICONS[category.icon_key || category.name] ?? Package}
              completed={items.length - unchecked.length}
              total={items.length}
              isExpanded={expandedCategories[category.id] ?? true}
              onToggleExpand={() => toggleCategory(category.id)}
              onEdit={() => handleItemClick(category.name)}
              isEmpty={visibleItems.length === 0}
              emptyText={
                showUncheckedOnly && items.length > 0
                  ? "모든 항목을 체크했습니다"
                  : "아이템이 없습니다"
              }
            >
              {visibleItems.map((item) => {
                const checked = item.is_checked || false;
                // 상세 화면과 같은 판정 — DB 값만 보면 보조배터리(위탁 금지) 경고가 빠진다
                const { cabinPolicy } = resolveBaggagePolicy(item, countryCode);

                return (
                  <ChecklistRow
                    key={item.id}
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
