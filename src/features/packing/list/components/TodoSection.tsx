import { useImperativeHandle, useState } from "react";
import type { Ref } from "react";
import { HStack, VStack, useDisclosure } from "@chakra-ui/react";
import { useNavigate } from "@tanstack/react-router";

import { AddCategorySheet, Checkbox } from "@/shared/components";
import CategoryGrid from "@/shared/components/checklist/CategoryGrid";
import { filterVisible } from "../utils/checklistTabs";
import ImportTextSheet from "./ImportTextSheet";
import { useAuth } from "@/shared/hooks/useAuth";
import TodoListView from "@/features/todo/list/components/TodoListView";
import {
  useTodoChecklist,
  useUpdateTodoItemChecked,
} from "@/features/todo/list/hooks/useTodoChecklist";
import { useCreateTodoCategory } from "@/features/todo/list/hooks/useTodoMutations";
import { useTodoListViewControls } from "@/features/todo/list/hooks/useTodoListViewControls";
import { useTripMembers } from "@/features/trip-members/hooks/useTripMembers";

import type { SectionHandle } from "./PackingSection";

interface TodoSectionProps {
  ref?: Ref<SectionHandle>;
  tripId: string;
  /** 이 분류만 보여준다. `null` 이면 할일을 숨기고, "all" 이면 전부 */
  visibleCategoryId: string | null;
  /** 카테고리 그리드로 본다. 아니면 리스트 */
  isGrid: boolean;
  showUncheckedOnly: boolean;
  categorySheet: { isOpen: boolean; onOpen: () => void; onClose: () => void };
}

export default function TodoSection({
  ref,
  tripId,
  visibleCategoryId,
  isGrid,
  showUncheckedOnly,
  categorySheet,
}: TodoSectionProps) {
  const navigate = useNavigate();
  const { categories } = useTodoChecklist(tripId);
  const listControls = useTodoListViewControls(categories);
  const updateItemStatus = useUpdateTodoItemChecked(tripId);
  const textImport = useDisclosure();
  const createCategoryMutation = useCreateTodoCategory(tripId, {
    onSuccess: () => categorySheet.onClose(),
  });

  const { user } = useAuth();
  const { data: tripMembers = [] } = useTripMembers(tripId);
  const currentMemberId = tripMembers.find((m) => m.user_id === user?.id)?.id;
  const [showOnlyMine, setShowOnlyMine] = useState(false);

  const visibleCategories = filterVisible(categories, visibleCategoryId);

  useImperativeHandle(ref, () => ({
    toggleAllCategories: listControls.toggleAllCategories,
  }));

  return (
    <>
      {isGrid && (
        <CategoryGrid
          title="할 일"
          categories={visibleCategories}
          onAdd={categorySheet.onOpen}
          onOpen={({ id }) =>
            navigate({
              to: "/todo/category/$tripId",
              params: { tripId },
              search: { categoryId: id },
            })
          }
        />
      )}
      {visibleCategories.length > 0 && !isGrid && (
        <VStack align="stretch" gap={1}>
          {tripMembers.length > 1 && (
            <HStack justify="flex-end">
              <Checkbox
                isChecked={showOnlyMine}
                onChange={() => setShowOnlyMine((prev) => !prev)}
                label="내 할일만 보기"
                size="md"
              />
            </HStack>
          )}
          <TodoListView
            categories={visibleCategories}
            tripId={tripId}
            onToggleItem={(itemId, isChecked) =>
              updateItemStatus.mutate({ itemId, isChecked })
            }
            showUncheckedOnly={showUncheckedOnly}
            showOnlyMine={showOnlyMine}
            currentMemberId={currentMemberId}
            expandedCategories={listControls.expandedCategories}
            toggleCategory={listControls.toggleCategory}
          />
        </VStack>
      )}

      <AddCategorySheet
        isOpen={categorySheet.isOpen}
        isLoading={createCategoryMutation.isPending}
        title="할일 카테고리 추가"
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
        defaultType="todo"
      />
    </>
  );
}
