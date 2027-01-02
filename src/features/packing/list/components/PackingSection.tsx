import { useImperativeHandle } from "react";
import type { Ref } from "react";
import { Text, Box, useDisclosure } from "@chakra-ui/react";
import { useNavigate } from "@tanstack/react-router";

import { AddCategorySheet } from "@/shared/components";
import CategoryGrid from "@/shared/components/checklist/CategoryGrid";

import {
  useTripChecklist,
  useUpdateItemCheckedStatus,
} from "../hooks/useTripChecklist";
import { useCreateCategory } from "../hooks/useCreateCategory";
import { useListViewControls } from "../hooks/useListViewControls";
import { filterVisible } from "../utils/checklistTabs";
import ListView from "./ListView";
import ImportTextSheet from "./ImportTextSheet";
import EmptyPackingCTA from "./EmptyPackingCTA";

export interface SectionHandle {
  toggleAllCategories: () => void;
}

interface PackingSectionProps {
  ref?: Ref<SectionHandle>;
  tripId: string;
  /** 이 분류만 보여준다. `null` 이면 준비물을 숨기고, "all" 이면 전부 */
  visibleCategoryId: string | null;
  /** 카테고리 그리드로 본다. 아니면 리스트 */
  isGrid: boolean;
  showUncheckedOnly: boolean;
  countryCode?: string | null;
  startDate: string;
  categorySheet: { isOpen: boolean; onOpen: () => void; onClose: () => void };
}

export default function PackingSection({
  ref,
  tripId,
  visibleCategoryId,
  isGrid,
  showUncheckedOnly,
  countryCode,
  startDate,
  categorySheet,
}: PackingSectionProps) {
  const navigate = useNavigate();
  const { categories } = useTripChecklist(tripId);
  const listControls = useListViewControls(categories);
  const updateItemStatus = useUpdateItemCheckedStatus(tripId);
  const textImport = useDisclosure();
  const createCategoryMutation = useCreateCategory(tripId, {
    onSuccess: () => categorySheet.onClose(),
  });

  const visibleCategories = filterVisible(categories, visibleCategoryId);

  useImperativeHandle(ref, () => ({
    toggleAllCategories: listControls.toggleAllCategories,
  }));

  const isCanAddMoreCategories = categories.length < 20;

  return (
    <>
      {isGrid && (
        <CategoryGrid
          title="준비물"
          categories={visibleCategories}
          onAdd={categorySheet.onOpen}
          onOpen={({ name }) =>
            navigate({
              to: "/packing/category/$tripId",
              params: { tripId },
              search: { category: name },
            })
          }
        />
      )}
      {/* 본인 카테고리 0개면 빈 상태 CTA */}
      {categories.length === 0 && visibleCategoryId !== null && (
        <EmptyPackingCTA tripId={tripId} />
      )}
      {visibleCategories.length > 0 && !isGrid && (
        <ListView
          categories={visibleCategories}
          onToggleItem={(itemId, isChecked) =>
            updateItemStatus.mutate({ itemId, isChecked })
          }
          countryCode={countryCode}
          startDate={startDate}
          showUncheckedOnly={showUncheckedOnly}
          expandedCategories={listControls.expandedCategories}
          toggleCategory={listControls.toggleCategory}
        />
      )}

      {!isCanAddMoreCategories && (
        <Box
          p={3}
          bg="orange.50"
          borderRadius="lg"
          borderWidth="1px"
          borderColor="orange.200"
          mt={4}
        >
          <Text fontSize="sm" color="orange.700" textAlign="center">
            카테고리는 최대 20개까지 생성할 수 있습니다. ({categories.length}
            /20)
          </Text>
        </Box>
      )}

      {/* 준비물 시트 */}
      <AddCategorySheet
        isOpen={categorySheet.isOpen}
        isLoading={createCategoryMutation.isPending}
        title="준비물 카테고리 추가"
        onSave={(categoryName, iconKey) =>
          createCategoryMutation.mutate({ categoryName, iconKey })
        }
        onClose={categorySheet.onClose}
        onTextImport={() => {
          categorySheet.onClose();
          // Drawer 닫힘 애니메이션이 끝난 뒤 다음 시트를 열어야
          // backdrop/포커스 트랩 충돌로 autoFocus가 꺼지는 것을 방지
          setTimeout(() => textImport.onOpen(), 250);
        }}
      />

      <ImportTextSheet
        isOpen={textImport.open}
        onClose={textImport.onClose}
        tripId={tripId}
        defaultType="packing"
      />

    </>
  );
}
