import { useCallback, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { VStack, Box, Text, Skeleton, useDisclosure } from "@chakra-ui/react";
import { useParams } from "@tanstack/react-router";
import { APIProvider } from "@vis.gl/react-google-maps";
import {
  Share2,
  Settings,
  Edit2,
  Wallet,
  Trash2,
  Heart,
  Navigation,
} from "lucide-react";

import PageLayout from "@/shared/components/layout/PageLayout";
import PullToRefresh from "@/shared/components/PullToRefresh";
import DayTabs from "@/shared/components/DayTabs";
import HeaderIconButton from "@/shared/components/layout/HeaderIconButton";
import TripInfoHeader from "@/shared/components/layout/TripInfoHeader";
import { useTripInfo } from "@/shared/service/trip/useTripQuery";
import { useTripGoneRedirect } from "@/shared/hooks/useTripGoneRedirect";
import {
  formatTripDateRange,
  getDayDate,
  getTripDays,
} from "@/shared/utiles/date";
import { buildDayTabs } from "@/shared/utiles/dayTabs";
import { ConfirmDialog, ScrollToTopButton } from "@/shared/components";
import { useScrollToTop } from "@/shared/hooks";
import { TripSettingsPanel } from "@/features/trip-settings";
import AddExpenseSheet from "@/features/expense/components/AddExpenseSheet";
import { useTripExpenses } from "@/features/expense/services/useTripExpenses";
import {
  GoogleMapView,
  DayScheduleList,
  PlaceSearchSheet,
  AddMemoSheet,
  ApiKeyMissingState,
  MapWrapper,
  MapCollapseButton,
  WishlistBottomSheet,
} from "./components";
import PlaceActionSheet from "./components/modals/PlaceActionSheet";
import OpenInMapSheet from "./components/modals/OpenInMapSheet";
import PlaceDetailEditSheet from "./components/modals/PlaceDetailEditSheet";
import {
  useGeocoding,
  parseRegionId,
  useScheduleAdd,
  useScheduleMemo,
  useTripSchedules,
  useShareSchedule,
} from "./hooks";
import { useScheduleDetailActions } from "./hooks/useScheduleDetailActions";
import { useFindWay } from "./hooks/useFindWay";
import { useScheduleMap } from "./hooks/useScheduleMap";
import { useHidePastSchedule } from "./hooks/useHidePastSchedule";
import { useConvertScheduleToWishlist } from "./services/useConvertScheduleToWishlist";
import { isMemo } from "./utils/scheduleHelpers";
import { ScheduleProvider } from "./context";

const ALL_DAYS = "all";

function SchedulePageContent() {
  const { tripId } = useParams({ from: "/schedule/$tripId" });
  const { data: tripInfo } = useTripInfo(tripId);
  useTripGoneRedirect(tripId, tripInfo);
  const settingsDrawer = useDisclosure();
  const moveToWishlistConfirm = useDisclosure();
  const { data: expenses } = useTripExpenses(tripId);
  const { data: allSchedules } = useTripSchedules(tripId);
  const queryClient = useQueryClient();
  // 동행이 방금 바꾼 일정·경비·멤버까지 이 여행의 쿼리를 모두 새로 받는다
  const handleRefresh = useCallback(
    () =>
      queryClient.invalidateQueries({
        predicate: (q) => q.queryKey[1] === tripId,
      }),
    [queryClient, tripId],
  );

  const scheduleExpenseMap = useMemo(() => {
    if (!expenses) return {};
    return expenses.reduce(
      (acc, expense) => {
        if (expense.schedule_id) {
          acc[expense.schedule_id] =
            (acc[expense.schedule_id] || 0) + expense.amount;
        }
        return acc;
      },
      {} as Record<string, number>
    );
  }, [expenses]);

  const countryCode = useMemo(() => {
    return parseRegionId(tripInfo?.regionId)?.countryCode;
  }, [tripInfo?.regionId]);
  const isDomestic = countryCode === "KR";
  const { findWay, mapPlace, closeMapSheet } = useFindWay(isDomestic);

  // 일정 추가
  const {
    isSheetOpen,
    selectedDay,
    handleAddSchedule,
    handleCloseSheet,
    handleSelectPlace,
  } = useScheduleAdd(tripId || "");

  // 일정 → 가고 싶은 곳 되돌리기
  const convertToWishlistMutation = useConvertScheduleToWishlist(tripId || "", {
    onDone: moveToWishlistConfirm.onClose,
  });

  // 가고 싶은 곳 목록 시트
  const wishlistSheet = useDisclosure();

  // 메모
  const {
    isMemoSheetOpen,
    selectedDay: memoSelectedDay,
    editingMemo,
    handleAddMemo,
    handleEditMemo,
    handleCloseMemoSheet,
    handleSaveMemo,
  } = useScheduleMemo(tripId || "");

  // 액션 시트 + 수정 + 삭제 + 경비
  const {
    isActionSheetOpen,
    selectedSchedule,
    handleOpenActionSheet,
    handleCloseActionSheet,
    isEditSheetOpen,
    handleEditSchedule,
    handleCloseEditSheet,
    handleSaveEditSchedule,
    isDeleteConfirmOpen,
    closeDeleteConfirm,
    handleDeleteSchedule,
    handleConfirmDelete,
    isDeleting,
    isExpenseSheetOpen,
    selectedScheduleForExpense,
    handleOpenExpenseSheet,
    handleCloseExpenseSheet,
    handleSaveExpense,
  } = useScheduleDetailActions(tripId || "", handleEditMemo);

  // 가고 싶은 곳으로 옮기기 — 연동 경비가 있으면 확인 후 진행
  const handleMoveToWishlist = () => {
    if (!selectedSchedule) return;

    if (scheduleExpenseMap[selectedSchedule.id]) {
      moveToWishlistConfirm.onOpen();
    } else {
      convertToWishlistMutation.mutate(selectedSchedule.id);
    }
  };

  const handleConfirmMoveToWishlist = () => {
    if (!selectedSchedule) return;
    convertToWishlistMutation.mutate(selectedSchedule.id);
  };

  // 지도
  const {
    coordinates: regionCoordinates,
    error: geocodingError,
  } = useGeocoding(tripInfo?.regionName, tripInfo?.regionId);

  const isMapReady =
    !tripInfo?.regionId ||
    regionCoordinates !== null ||
    geocodingError !== null;

  // 지난 일정 숨기기
  const {
    hidePast,
    toggleHidePast,
    todayDayNumber,
    isTraveling,
    showToggle: showHidePastToggle,
  } = useHidePastSchedule(tripId, tripInfo?.startDate, tripInfo?.endDate);

  const {
    isMapFullScreen,
    isMapCollapsed,
    mapCenter,
    mapZoom,
    scheduleMarkers,
    routesByDay,
    availableDays,
    selectedDay: selectedMapDay,
    setSelectedDay: setSelectedMapDay,
    dayColorMap,
    setIsMapFullScreen,
    handleScheduleClick,
    handleToggleCollapse,
  } = useScheduleMap(allSchedules, regionCoordinates, isTraveling ? todayDayNumber : undefined);

  const { showScrollTop, scrollToTop } = useScrollToTop();

  // 공유
  const { handleScheduleShare } = useShareSchedule();

  const handleShareSchedule = () => {
    handleScheduleShare(allSchedules || [], tripInfo?.title);
  };

  if (!tripInfo) return null;

  const headerRightAction = (
    <>
      <HeaderIconButton
        icon={Heart}
        label="가고 싶은 곳"
        onClick={wishlistSheet.onOpen}
      />
      <HeaderIconButton
        icon={Share2}
        label="일정 공유하기"
        onClick={handleShareSchedule}
      />
      <HeaderIconButton
        icon={Settings}
        label="여행 설정"
        onClick={settingsDrawer.onOpen}
      />
    </>
  );

  const dayTabs = buildDayTabs(
    Array.from(
      { length: getTripDays(tripInfo.startDate, tripInfo.endDate) },
      (_, index) => ({
        value: String(index + 1),
        date: getDayDate(tripInfo.startDate, index + 1),
      }),
    ),
    getDayDate(tripInfo.startDate, todayDayNumber),
    ALL_DAYS,
  );
  const canHidePast = showHidePastToggle && selectedMapDay === null;

  return (
    <PageLayout>
      <ScheduleProvider
        value={{
          onEditMemo: handleEditMemo,
          onFindWay: findWay,
          onScheduleClick: (schedule) => {
            handleScheduleClick(schedule);
            // 지도는 위에 있으므로 옮겨 간 모습이 보이게 올라간다
            if (!isMapCollapsed) window.scrollTo({ top: 0, behavior: "smooth" });
          },
          onOpenActionSheet: handleOpenActionSheet,
          scheduleExpenses: scheduleExpenseMap,
        }}
      >
        <VStack gap={0} align="stretch">
          {!isMapFullScreen && (
            <TripInfoHeader
              title={
                tripInfo.title || `${tripInfo.regionName || "여행"} 여행지`
              }
              subTitle={formatTripDateRange(
                tripInfo.startDate,
                tripInfo.endDate
              )}
              rightAction={headerRightAction}
            />
          )}

          <MapWrapper isFullScreen={isMapFullScreen}>
            <Box
              transition="height 0.3s ease-in-out"
              height={isMapCollapsed ? "0px" : "200px"}
              overflow="hidden"
              position="relative"
              zIndex={1}
            >
              {isMapReady ? (
                <GoogleMapView
                  center={mapCenter}
                  zoom={mapZoom}
                  height="200px"
                  markers={scheduleMarkers}
                  routes={routesByDay}
                  // 평소에는 아래 날짜 줄로 고르고, 전체화면에서만 지도 위에 띄운다
                  dayFilter={
                    isMapFullScreen
                      ? {
                          availableDays,
                          selectedDay: selectedMapDay,
                          dayColorMap,
                          onSelectDay: setSelectedMapDay,
                        }
                      : undefined
                  }
                  onFullScreenChange={setIsMapFullScreen}
                />
              ) : (
                <Skeleton w="full" h="200px" borderRadius="lg" />
              )}
            </Box>
            {!isMapFullScreen && (
              <MapCollapseButton
                isCollapsed={isMapCollapsed}
                onToggle={handleToggleCollapse}
                hidePast={hidePast}
                onToggleHidePast={
                  canHidePast ? toggleHidePast : undefined
                }
              />
            )}
          </MapWrapper>

          {/* 일정표 — 지도 드래그와 겹치지 않게 목록 영역에서만 당겨서 새로고침 */}
          {!isMapFullScreen && (
            <DayTabs
              tabs={dayTabs}
              selected={
                selectedMapDay === null ? ALL_DAYS : String(selectedMapDay)
              }
              onSelect={(value) =>
                setSelectedMapDay(value === ALL_DAYS ? null : Number(value))
              }
            />
          )}
          <Box mt={2} pb="120px" display={isMapFullScreen ? "none" : "block"}>
            <PullToRefresh onRefresh={handleRefresh}>
              <DayScheduleList
                tripId={tripId}
                startDate={tripInfo.startDate}
                endDate={tripInfo.endDate}
                selectedDayNumber={selectedMapDay}
                regionName={tripInfo.regionName ?? undefined}
                hidePastDayNumber={
                  showHidePastToggle && hidePast ? todayDayNumber : undefined
                }
                todayDayNumber={todayDayNumber}
                onAddSchedule={handleAddSchedule}
                onAddMemo={handleAddMemo}
              />
            </PullToRefresh>
          </Box>
        </VStack>
      </ScheduleProvider>

      {/* 맨 위로 스크롤 버튼 */}
      {showScrollTop && (
        <ScrollToTopButton onClick={scrollToTop} floating />
      )}

      {/* 일정 추가 바텀시트 */}
      {selectedDay && (
        <PlaceSearchSheet
          isOpen={isSheetOpen}
          onClose={handleCloseSheet}
          tripId={tripId}
          onSelectPlace={handleSelectPlace}
          targetDay={selectedDay}
          countryCode={countryCode}
        />
      )}

      {/* 가고 싶은 곳 목록 바텀시트 */}
      <WishlistBottomSheet
        isOpen={wishlistSheet.open}
        onClose={wishlistSheet.onClose}
        tripId={tripId}
        tripStartDate={tripInfo.startDate}
        tripEndDate={tripInfo.endDate}
        countryCode={countryCode}
        regionId={tripInfo.regionId}
      />

      {/* 메모 바텀시트 */}
      {memoSelectedDay && (
        <AddMemoSheet
          isOpen={isMemoSheetOpen}
          onClose={handleCloseMemoSheet}
          onSaveMemo={handleSaveMemo}
          dayNumber={memoSelectedDay.dayNumber}
          date={memoSelectedDay.date}
          initialMemoText={editingMemo?.memoText}
          initialIconKey={editingMemo?.iconKey}
          isEditMode={!!editingMemo}
        />
      )}

      {/* 일정 액션 시트 */}
      {selectedSchedule && (
        <>
          <PlaceActionSheet
            isOpen={isActionSheetOpen}
            onClose={handleCloseActionSheet}
            placeName={selectedSchedule.place_name}
            placeAddress={selectedSchedule.place_address ?? undefined}
            actions={[
              { icon: Edit2, label: "수정하기", onClick: handleEditSchedule },
              {
                icon: Wallet,
                label: "경비 추가하기",
                onClick: handleOpenExpenseSheet,
              },
              // 메모는 장소가 아니므로 지도로 열 수 없다
              ...(isMemo(selectedSchedule)
                ? []
                : [
                    {
                      icon: Navigation,
                      label: isDomestic ? "지도 앱에서 열기" : "구글 지도로 길찾기",
                      onClick: () => findWay(selectedSchedule),
                    },
                  ]),
              // 메모는 장소가 아니므로 보관함으로 옮길 수 없다
              ...(isMemo(selectedSchedule)
                ? []
                : [
                    {
                      icon: Heart,
                      label: "가고 싶은 곳으로 옮기기",
                      onClick: handleMoveToWishlist,
                    },
                  ]),
              {
                icon: Trash2,
                label: "삭제하기",
                onClick: handleDeleteSchedule,
                isDangerous: true,
              },
            ]}
          />

          <PlaceDetailEditSheet
            isOpen={isEditSheetOpen}
            onClose={handleCloseEditSheet}
            title="일정 수정"
            initialPlaceName={selectedSchedule.place_name}
            initialNotes={selectedSchedule.notes}
            initialCategory={selectedSchedule.category}
            onSave={(values) =>
              handleSaveEditSchedule(selectedSchedule.id, values)
            }
          />
        </>
      )}

      {mapPlace && (
        <OpenInMapSheet isOpen onClose={closeMapSheet} place={mapPlace} />
      )}

      {/* 일정 삭제 확인 다이얼로그 */}
      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={closeDeleteConfirm}
        title="일정 삭제"
        confirmLabel="삭제"
        isDangerous
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
      >
        <Text>
          <Text as="span" fontWeight="bold">
            "{selectedSchedule?.place_name}"
          </Text>
          <br />
          일정을 정말로 삭제하시겠습니까?
        </Text>
      </ConfirmDialog>

      {/* 가고 싶은 곳으로 옮기기 확인 다이얼로그 (경비 연동 시) */}
      <ConfirmDialog
        isOpen={moveToWishlistConfirm.open}
        onClose={moveToWishlistConfirm.onClose}
        title="가고 싶은 곳으로 옮기기"
        confirmLabel="옮기기"
        onConfirm={handleConfirmMoveToWishlist}
        isLoading={convertToWishlistMutation.isPending}
      >
        <Text>
          <Text as="span" fontWeight="bold">
            "{selectedSchedule?.place_name}"
          </Text>
          <br />
          연결된 경비는 경비 목록에 그대로 남고
          <br />
          일정 연결만 해제됩니다. 옮기시겠습니까?
        </Text>
      </ConfirmDialog>

      {/* 경비 추가 바텀시트 */}
      {selectedScheduleForExpense && (
        <AddExpenseSheet
          isOpen={isExpenseSheetOpen}
          onClose={handleCloseExpenseSheet}
          onSaveExpense={handleSaveExpense}
          scheduleName={selectedScheduleForExpense.place_name}
          scheduleId={selectedScheduleForExpense.id}
          date={selectedScheduleForExpense.schedule_date}
          tripId={tripId || ""}
        />
      )}

      <TripSettingsPanel
        isOpen={settingsDrawer.open}
        onClose={settingsDrawer.onClose}
        tripId={tripId}
      />
    </PageLayout>
  );
}

export default function SchedulePage() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  if (!apiKey) return <ApiKeyMissingState />;

  return (
    <APIProvider apiKey={apiKey}>
      <SchedulePageContent />
    </APIProvider>
  );
}
