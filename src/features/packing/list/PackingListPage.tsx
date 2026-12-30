import { useState, useCallback, useRef } from "react";
import { Text, VStack, HStack } from "@chakra-ui/react";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useAtom } from "jotai";
import { Settings, Share2, Minimize2, Maximize2 } from "lucide-react";

import PageLayout from "@/shared/components/layout/PageLayout";
import PullToRefresh from "@/shared/components/PullToRefresh";
import HeaderIconButton from "@/shared/components/layout/HeaderIconButton";
import CategoryChips from "@/shared/components/checklist/CategoryChips";
import TripInfoHeader from "@/shared/components/layout/TripInfoHeader";
import {
  Checkbox,
  FloatingAddButton,
  ScrollToTopButton,
} from "@/shared/components";
import StaleDataNotice from "@/shared/components/StaleDataNotice";
import type { FloatingMenuItem } from "@/shared/components/FloatingAddButton";
import { useTripInfo } from "@/shared/service/trip/useTripQuery";
import { useTripGoneRedirect } from "@/shared/hooks/useTripGoneRedirect";
import { formatTripDateRange } from "@/shared/utiles/date";
import { useScrollToTop } from "@/shared/hooks";
import { TripSettingsPanel } from "@/features/trip-settings";
import { useTodoChecklist } from "@/features/todo/list/hooks/useTodoChecklist";
import { useShoppingChecklist } from "@/features/shopping/list/hooks/useShoppingChecklist";

import { FLOATING_MENU_CONFIG } from "./constants/floatingMenu";
import { useTripChecklist } from "./hooks/useTripChecklist";
import { usePackingSheets } from "./hooks/usePackingSheets";
import { checklistTabAtom } from "./store/checklistTabAtom";
import {
  ALL_TAB,
  buildChips,
  parseTab,
  resolveTab,
  visibleIdFor,
} from "./utils/checklistTabs";
import {
  CheckListCopySheet,
  ChecklistSaveSheet,
  TemplateListSheet,
} from "./components";
import PackingExtras from "./components/PackingExtras";
import PackingHero from "./components/PackingHero";
import PackingSection from "./components/PackingSection";
import ShoppingSection from "./components/ShoppingSection";
import TodoSection from "./components/TodoSection";
import type { SectionHandle } from "./components/PackingSection";

export default function PackingListPage() {
  const sheets = usePackingSheets();
  const { tripId } = useParams({ from: "/packing/list/$tripId" });
  const queryClient = useQueryClient();

  const { showScrollTop, scrollToTop } = useScrollToTop();
  const [showUncheckedOnly, setShowUncheckedOnly] = useState(false);
  const [isBagView, setIsBagView] = useState(false);

  // 준비물 (progress 표시용)
  const { categories, error, progress } = useTripChecklist(tripId);
  const { categories: todoCategories } = useTodoChecklist(tripId);
  const { categories: shoppingCategories } = useShoppingChecklist(tripId);
  const { data: tripInfo } = useTripInfo(tripId);

  const [pickedTabs, setPickedTabs] = useAtom(checklistTabAtom);
  const chips = buildChips({
    packing: categories,
    shopping: shoppingCategories,
    todo: todoCategories,
  });
  // 처음 연 분류를 고정해, 마지막 짐을 체크하는 순간 다음 분류로 튀지 않게 한다
  const [initialTab] = useState(() => resolveTab(chips));
  const tab = resolveTab(chips, pickedTabs[tripId] ?? initialTab);
  const selectTab = (key: string) => {
    setIsBagView(false);
    setPickedTabs((prev) => ({ ...prev, [tripId]: key }));
  };
  /** 가방별 보기는 모든 짐을 다시 묶는 것이라 "전체"에서만 켜진다 */
  const toggleBagView = () => {
    selectTab(ALL_TAB);
    setIsBagView(!isBagView);
  };

  const packingRef = useRef<SectionHandle>(null);
  const shoppingRef = useRef<SectionHandle>(null);
  const todoRef = useRef<SectionHandle>(null);

  const [isAllExpanded, setIsAllExpanded] = useState(true);

  const handleToggleAll = () => {
    packingRef.current?.toggleAllCategories();
    shoppingRef.current?.toggleAllCategories();
    todoRef.current?.toggleAllCategories();
    setIsAllExpanded((prev) => !prev);
  };

  const navigate = useNavigate();
  const picked = parseTab(tab);
  /** 지금 보는 분류의 추가·편집 화면으로 간다 */
  const goToAdd = () => {
    if (!picked) return;
    if (picked.kind === "packing") {
      const category = categories.find((c) => c.id === picked.id)?.name;
      if (!category) return;
      navigate({
        to: "/packing/category/$tripId",
        params: { tripId },
        search: { category, add: true },
      });
      return;
    }
    navigate({
      to:
        picked.kind === "shopping"
          ? "/shopping/category/$tripId"
          : "/todo/category/$tripId",
      params: { tripId },
      search: { categoryId: picked.id },
    });
  };

  const menuItems: FloatingMenuItem[] = FLOATING_MENU_CONFIG.map(
    ({ label, icon: Icon, sheetKey, group, groupLabel }) => ({
      label,
      icon: <Icon size={18} />,
      onClick: () => sheets[sheetKey].onOpen(),
      group,
      groupLabel,
    }),
  );

  const handleRefresh = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["tripChecklist", tripId] }),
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
          <PackingHero progress={progress} />
          <CategoryChips chips={chips} selectedKey={tab} onSelect={selectTab} />

          <VStack gap={5} align="stretch" pb="120px">
            {/* 재조회 실패: 캐시된 목록은 그대로 두고 안내만 */}
            {error && (
              <StaleDataNotice message="최신 정보를 불러오지 못했어요. 당겨서 새로고침해 주세요." />
            )}

            <HStack justify="flex-end" gap={3} minH="32px" mb={-3}>
              {categories.length > 0 && (
                <Checkbox
                  isChecked={isBagView}
                  onChange={toggleBagView}
                  label="가방별로 보기"
                  minH="44px"
                  size="md"
                />
              )}
              {tab === ALL_TAB && !isBagView && (
                <HStack
                  as="button"
                  gap={1}
                  minH="32px"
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

            <PackingSection
              ref={packingRef}
              tripId={tripId}
              visibleCategoryId={visibleIdFor("packing", tab)}
              showUncheckedOnly={showUncheckedOnly}
              isBagView={isBagView}
              countryCode={tripInfo.countryCode}
              startDate={tripInfo.startDate}
              categorySheet={sheets.category}
            />
            <ShoppingSection
              ref={shoppingRef}
              tripId={tripId}
              visibleCategoryId={isBagView ? null : visibleIdFor("shopping", tab)}
              showUncheckedOnly={showUncheckedOnly}
              categorySheet={sheets.shoppingCategory}
            />
            <TodoSection
              ref={todoRef}
              tripId={tripId}
              visibleCategoryId={isBagView ? null : visibleIdFor("todo", tab)}
              showUncheckedOnly={showUncheckedOnly}
              categorySheet={sheets.todoCategory}
            />

            <PackingExtras
              tripId={tripId}
              countryCode={tripInfo.countryCode}
              regionId={tripInfo.regionId}
              regionName={tripInfo.regionName}
              startDate={tripInfo.startDate}
              endDate={tripInfo.endDate}
              baggageSheet={sheets.baggage}
            />
          </VStack>
        </PullToRefresh>

        <FloatingAddButton
          menuItems={menuItems}
          ariaLabel="액션 메뉴"
          mainAction={
            picked
              ? {
                  label:
                    picked.kind === "todo"
                      ? "할 일 추가"
                      : picked.kind === "shopping"
                        ? "살 것 추가"
                        : "짐 추가",
                  onClick: goToAdd,
                }
              : undefined
          }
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
