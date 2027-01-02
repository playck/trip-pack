import { useState, useCallback, useRef } from "react";
import { Box, Text, VStack, HStack, useDisclosure } from "@chakra-ui/react";
import { useParams } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useAtom } from "jotai";
import {
  Download,
  Maximize2,
  Minimize2,
  Save,
  Settings,
  Share2,
} from "lucide-react";

import PageLayout from "@/shared/components/layout/PageLayout";
import PullToRefresh from "@/shared/components/PullToRefresh";
import HeaderIconButton from "@/shared/components/layout/HeaderIconButton";
import AddCategoryButton from "@/shared/components/checklist/AddCategoryButton";
import CategoryChips from "@/shared/components/checklist/CategoryChips";
import TripInfoHeader from "@/shared/components/layout/TripInfoHeader";
import { Checkbox, ScrollToTopButton } from "@/shared/components";
import StaleDataNotice from "@/shared/components/StaleDataNotice";
import { cardSurface } from "@/shared/constants/surface";
import { useTripInfo } from "@/shared/service/trip/useTripQuery";
import { useTripGoneRedirect } from "@/shared/hooks/useTripGoneRedirect";
import { formatTripDateRange } from "@/shared/utiles/date";
import { useScrollToTop } from "@/shared/hooks";
import { TripSettingsPanel } from "@/features/trip-settings";
import { useTodoChecklist } from "@/features/todo/list/hooks/useTodoChecklist";
import { useShoppingChecklist } from "@/features/shopping/list/hooks/useShoppingChecklist";

import SharedPackingSection from "../shared/components/SharedPackingSection";
import { useSharedItems } from "../shared/hooks/useSharedItems";
import { useTripChecklist } from "./hooks/useTripChecklist";
import { usePackingSheets } from "./hooks/usePackingSheets";
import { checklistTabAtom } from "./store/checklistTabAtom";
import { getSavedViewMode } from "./store/viewMode";
import {
  ALL_TAB,
  buildChips,
  resolveTab,
  SHARED_TAB,
  visibleIdFor,
} from "./utils/checklistTabs";
import { calculateChecklistProgress } from "./utils/progressCalculator";
import {
  CheckListCopySheet,
  ChecklistSaveSheet,
  TemplateListSheet,
} from "./components";
import ActionRow from "./components/ActionRow";
import CategoryKindSheet from "./components/CategoryKindSheet";
import ChecklistAddButton from "./components/ChecklistAddButton";
import PackingExtras from "./components/PackingExtras";
import PackingHero from "./components/PackingHero";
import PackingSection from "./components/PackingSection";
import ShoppingSection from "./components/ShoppingSection";
import TodoSection from "./components/TodoSection";
import TravelRequirementCards from "./components/TravelRequirementCards";
import ViewModeToggle from "./components/ViewModeToggle";
import type { SectionHandle } from "./components/PackingSection";

export default function PackingListPage() {
  const sheets = usePackingSheets();
  const { tripId } = useParams({ from: "/packing/list/$tripId" });
  const queryClient = useQueryClient();

  const { showScrollTop, scrollToTop } = useScrollToTop();
  const [viewMode, setViewMode] = useState(getSavedViewMode);
  const isGrid = viewMode === "그리드";
  const [showUncheckedOnly, setShowUncheckedOnly] = useState(false);

  // 준비물 (progress 표시용)
  const { categories, error } = useTripChecklist(tripId);
  const shared = useSharedItems(tripId);
  // 내가 맡은 공용 짐도 내가 챙길 짐이다
  const progress = calculateChecklistProgress([
    ...categories,
    { items: shared.myItems },
  ]);
  const { categories: todoCategories } = useTodoChecklist(tripId);
  const { categories: shoppingCategories } = useShoppingChecklist(tripId);
  const { data: tripInfo } = useTripInfo(tripId);

  const [pickedTabs, setPickedTabs] = useAtom(checklistTabAtom);
  const chips = buildChips(
    {
      packing: categories,
      shopping: shoppingCategories,
      todo: todoCategories,
    },
    shared.isVisible ? shared : undefined,
  );
  // 처음 연 분류를 고정해, 마지막 짐을 체크하는 순간 다음 분류로 튀지 않게 한다
  const [initialTab] = useState(() => resolveTab(chips));
  // 그리드는 모든 카테고리를 한눈에 보는 화면이라 고른 분류를 쓰지 않는다
  const tab = isGrid
    ? ALL_TAB
    : resolveTab(chips, pickedTabs[tripId] ?? initialTab);
  const selectTab = (key: string) =>
    setPickedTabs((prev) => ({ ...prev, [tripId]: key }));

  const sharedRef = useRef<SectionHandle>(null);
  const packingRef = useRef<SectionHandle>(null);
  const shoppingRef = useRef<SectionHandle>(null);
  const todoRef = useRef<SectionHandle>(null);

  const [isAllExpanded, setIsAllExpanded] = useState(true);

  const handleToggleAll = () => {
    sharedRef.current?.toggleAllCategories();
    packingRef.current?.toggleAllCategories();
    shoppingRef.current?.toggleAllCategories();
    todoRef.current?.toggleAllCategories();
    setIsAllExpanded((prev) => !prev);
  };

  const kindSheet = useDisclosure();
  const openCategorySheet = {
    packing: sheets.category.onOpen,
    shopping: sheets.shoppingCategory.onOpen,
    todo: sheets.todoCategory.onOpen,
  };
  const canSave =
    categories.length + shoppingCategories.length + todoCategories.length > 0;

  const handleRefresh = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["tripChecklist", tripId] }),
      queryClient.invalidateQueries({ queryKey: ["tripSharedItems", tripId] }),
      queryClient.invalidateQueries({
        queryKey: ["shoppingChecklist", tripId],
      }),
      queryClient.invalidateQueries({ queryKey: ["todoChecklist", tripId] }),
    ]);
  }, [queryClient, tripId]);

  useTripGoneRedirect(tripId, tripInfo);

  if (!tripId || !tripInfo) {
    return null;
  }

  return (
    <>
      <PageLayout>
        <PullToRefresh onRefresh={handleRefresh}>
          <TripInfoHeader
            title={tripInfo.title || "여행"}
            subTitle={formatTripDateRange(tripInfo.startDate, tripInfo.endDate)}
            rightAction={
              <>
                <HeaderIconButton
                  icon={Share2}
                  label="체크리스트 공유"
                  onClick={sheets.share.onOpen}
                />
                <HeaderIconButton
                  icon={Settings}
                  label="여행 설정"
                  onClick={sheets.settings.onOpen}
                />
              </>
            }
          />
          <Box position="relative">
            <PackingHero progress={progress} />
            <Box position="absolute" top={2.5} right={2.5}>
              <ViewModeToggle viewMode={viewMode} onViewModeChange={setViewMode} />
            </Box>
          </Box>
          {/* 놓치면 안 되는 정보라 두 보기 방식 모두 목록보다 위에 둔다 */}
          <Box mt={3}>
            <TravelRequirementCards
              tripId={tripId}
              countryCode={tripInfo.countryCode}
              regionId={tripInfo.regionId}
              regionName={tripInfo.regionName}
              startDate={tripInfo.startDate}
              endDate={tripInfo.endDate}
              baggageSheet={sheets.baggage}
            />
          </Box>
          {!isGrid && (
            <CategoryChips
              chips={chips}
              selectedKey={tab}
              onSelect={selectTab}
            />
          )}

          <VStack gap={5} align="stretch" pt={isGrid ? 3 : 0} pb="120px">
            {/* 재조회 실패: 캐시된 목록은 그대로 두고 안내만 */}
            {(error || shared.isError) && (
              <StaleDataNotice message="최신 정보를 불러오지 못했어요. 당겨서 새로고침해 주세요." />
            )}

            {!isGrid && (
              <HStack justify="flex-end" gap={2} minH="32px" mb={-3}>
                <AddCategoryButton
                  ml={-1}
                  mr="auto"
                  onClick={kindSheet.onOpen}
                />
                {tab === ALL_TAB && (
                  <HStack
                    as="button"
                    gap={1}
                    minH="32px"
                    flexShrink={0}
                    cursor="pointer"
                    onClick={handleToggleAll}
                    color="gray.600"
                  >
                    {isAllExpanded ? (
                      <Minimize2 size={14} />
                    ) : (
                      <Maximize2 size={14} />
                    )}
                    <Text fontSize="sm">
                      {isAllExpanded ? "모두 접기" : "모두 펼치기"}
                    </Text>
                  </HStack>
                )}
                <Checkbox
                  isChecked={showUncheckedOnly}
                  onChange={() => setShowUncheckedOnly((prev) => !prev)}
                  label="미체크만 보기"
                  minH="44px"
                  size="md"
                />
              </HStack>
            )}

            {shared.isVisible && (tab === ALL_TAB || tab === SHARED_TAB) && (
              <SharedPackingSection
                ref={sharedRef}
                tripId={tripId}
                isGrid={isGrid}
                showUncheckedOnly={showUncheckedOnly}
              />
            )}
            <PackingSection
              ref={packingRef}
              tripId={tripId}
              visibleCategoryId={visibleIdFor("packing", tab)}
              isGrid={isGrid}
              showUncheckedOnly={showUncheckedOnly}
              countryCode={tripInfo.countryCode}
              startDate={tripInfo.startDate}
              categorySheet={sheets.category}
            />
            <ShoppingSection
              ref={shoppingRef}
              tripId={tripId}
              visibleCategoryId={visibleIdFor("shopping", tab)}
              isGrid={isGrid}
              showUncheckedOnly={showUncheckedOnly}
              categorySheet={sheets.shoppingCategory}
            />
            <TodoSection
              ref={todoRef}
              tripId={tripId}
              visibleCategoryId={visibleIdFor("todo", tab)}
              isGrid={isGrid}
              showUncheckedOnly={showUncheckedOnly}
              categorySheet={sheets.todoCategory}
            />

            <Box {...cardSurface} px={4} py={1}>
              {canSave && (
                <ActionRow
                  icon={Save}
                  title="체크리스트 저장"
                  description="다음 여행에서 다시 쓸 수 있어요"
                  onClick={sheets.save.onOpen}
                />
              )}
              <ActionRow
                icon={Download}
                title="체크리스트 가져오기"
                description="저장해 둔 목록을 이 여행에 더해요"
                onClick={sheets.template.onOpen}
              />
            </Box>

            <PackingExtras
              tripId={tripId}
              startDate={tripInfo.startDate}
              endDate={tripInfo.endDate}
            />
          </VStack>
        </PullToRefresh>

        <CategoryKindSheet
          isOpen={kindSheet.open}
          onClose={kindSheet.onClose}
          onSelect={(kind) => openCategorySheet[kind]()}
        />

        <ChecklistAddButton
          tripId={tripId}
          tab={tab}
          packing={categories}
          shopping={shoppingCategories}
          todo={todoCategories}
          onEmpty={sheets.category.onOpen}
          topSlot={
            showScrollTop ? (
              <ScrollToTopButton onClick={scrollToTop} />
            ) : undefined
          }
        />

        <TemplateListSheet
          isOpen={sheets.template.isOpen}
          onClose={sheets.template.onClose}
          tripId={tripId}
        />

        <CheckListCopySheet
          isOpen={sheets.share.isOpen}
          categories={categories}
          onClose={sheets.share.onClose}
        />

        <ChecklistSaveSheet
          isOpen={sheets.save.isOpen}
          onClose={sheets.save.onClose}
          packingCategories={categories}
          shoppingCategories={shoppingCategories}
          todoCategories={todoCategories}
          tripInfo={tripInfo}
        />

        <TripSettingsPanel
          isOpen={sheets.settings.isOpen}
          onClose={sheets.settings.onClose}
          tripId={tripId}
        />
      </PageLayout>
    </>
  );
}
