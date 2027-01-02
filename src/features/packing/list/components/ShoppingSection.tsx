import { useImperativeHandle } from "react";
import type { Ref } from "react";
import { useDisclosure } from "@chakra-ui/react";
import { useNavigate } from "@tanstack/react-router";

import { AddCategorySheet } from "@/shared/components";
import CategoryGrid from "@/shared/components/checklist/CategoryGrid";
import ShoppingListView from "@/features/shopping/list/components/ShoppingListView";
import {
  useShoppingChecklist,
  useUpdateShoppingItemChecked,
} from "@/features/shopping/list/hooks/useShoppingChecklist";
import { useCreateShoppingCategory } from "@/features/shopping/list/hooks/useShoppingMutations";
import { useShoppingListViewControls } from "@/features/shopping/list/hooks/useShoppingListViewControls";

import type { SectionHandle } from "./PackingSection";
import { filterVisible } from "../utils/checklistTabs";
import ImportTextSheet from "./ImportTextSheet";

interface ShoppingSectionProps {
  ref?: Ref<SectionHandle>;
  tripId: string;
  /** 이 분류만 보여준다. `null` 이면 쇼핑을 숨기고, "all" 이면 전부 */
  visibleCategoryId: string | null;
  /** 카테고리 그리드로 본다. 아니면 리스트 */
  isGrid: boolean;
  showUncheckedOnly: boolean;
  categorySheet: { isOpen: boolean; onOpen: () => void; onClose: () => void };
}

export default function ShoppingSection({
  ref,
  tripId,
  visibleCategoryId,
  isGrid,
  showUncheckedOnly,
  categorySheet,
}: ShoppingSectionProps) {
  const navigate = useNavigate();
  const { categories } = useShoppingChecklist(tripId);
  const listControls = useShoppingListViewControls(categories);
  const updateItemStatus = useUpdateShoppingItemChecked(tripId);
  const textImport = useDisclosure();
  const createCategoryMutation = useCreateShoppingCategory(tripId, {
    onSuccess: () => categorySheet.onClose(),
  });

  const visibleCategories = filterVisible(categories, visibleCategoryId);

  useImperativeHandle(ref, () => ({
    toggleAllCategories: listControls.toggleAllCategories,
  }));

  return (
    <>
      {isGrid && (
        <CategoryGrid
          title="쇼핑"
          categories={visibleCategories}
          onAdd={categorySheet.onOpen}
          onOpen={({ id }) =>
            navigate({
              to: "/shopping/category/$tripId",
              params: { tripId },
              search: { categoryId: id },
            })
          }
        />
      )}
      {visibleCategories.length > 0 && !isGrid && (
        <ShoppingListView
          categories={visibleCategories}
          tripId={tripId}
          onToggleItem={(itemId, isChecked) =>
            updateItemStatus.mutate({ itemId, isChecked })
          }
          showUncheckedOnly={showUncheckedOnly}
          expandedCategories={listControls.expandedCategories}
          toggleCategory={listControls.toggleCategory}
        />
      )}

      <AddCategorySheet
        isOpen={categorySheet.isOpen}
        isLoading={createCategoryMutation.isPending}
        title="쇼핑 카테고리 추가"
        showSharedToggle
        onSave={(categoryName, iconKey, isShared) =>
          createCategoryMutation.mutate({ categoryName, iconKey, isShared })
        }
        onClose={categorySheet.onClose}
        onTextImport={() => {
          categorySheet.onClose();
          setTimeout(() => textImport.onOpen(), 250);
        }}
      />

      <ImportTextSheet
        isOpen={textImport.open}
        onClose={textImport.onClose}
        tripId={tripId}
        defaultType="shopping"
      />
    </>
  );
}
