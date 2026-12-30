import { Fragment, useMemo, useState } from "react";
import {
  Text,
  Box,
  Flex,
  IconButton,
  Timeline,
  Button,
  Badge,
  VStack,
} from "@chakra-ui/react";
import { Plus, StickyNote, Edit, Plane, PlaneLanding } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import {
  borderColors,
  textColors,
  hexColors,
} from "@/shared/constants/colors";
import {
  useTripFlights,
  useDeleteFlight,
} from "@/features/flight/services/useFlightQueries";
import { AddFlightSheet } from "@/features/flight/components";
import type { TripFlight } from "@/features/flight/types";
import { useSchedulesByDay } from "../../hooks/useSchedulesByDay";
import { getLegs } from "../../utils/route";
import LegRow from "../schedule-items/LegRow";
import ScheduleItem from "../schedule-items/ScheduleItem";
import FlightScheduleItem from "../schedule-items/FlightScheduleItem";
import ParkingScheduleItem from "../schedule-items/ParkingScheduleItem";
import RouteSuggestion from "./RouteSuggestion";
import FlightActionSheet from "../modals/FlightActionSheet";
import { getParkingAirport } from "@/features/airport-parking/utils";

interface DayScheduleCardProps {
  tripId: string;
  dayNumber: number;
  date: string;
  formattedDate: string;
  isToday?: boolean;
  /** 하루만 보는 중. 여러 날이 이어지면 추가 버튼을 옅게 해 날짜와 장소가 먼저 보이게 한다 */
  isOnlyDay?: boolean;
  onAddSchedule?: () => void;
  onAddMemo?: () => void;
  startDate?: string;
  endDate?: string;
  tripTotalDays?: number;
  isLastDay?: boolean;
  regionName?: string;
}

export default function DayScheduleCard({
  tripId,
  dayNumber,
  formattedDate,
  isToday = false,
  isOnlyDay = false,
  onAddSchedule,
  onAddMemo,
  startDate,
  endDate,
  tripTotalDays,
  isLastDay = false,
  regionName,
}: DayScheduleCardProps) {
  const navigate = useNavigate();
  const { schedules, isLoading } = useSchedulesByDay(tripId, dayNumber);
  const legs = useMemo(() => getLegs(schedules), [schedules]);
  const [isAddFlightOpen, setIsAddFlightOpen] = useState(false);
  const [addFlightType, setAddFlightType] = useState<"departure" | "return">(
    "departure",
  );
  const [editFlight, setEditFlight] = useState<TripFlight | undefined>();
  const [actionFlight, setActionFlight] = useState<TripFlight | undefined>();
  const [isFlightActionOpen, setIsFlightActionOpen] = useState(false);

  const isFirstDay = dayNumber === 1;
  const showFlightSection = isFirstDay || isLastDay;

  const { data: flights } = useTripFlights(showFlightSection ? tripId : "");
  const deleteFlight = useDeleteFlight(tripId);

  const departureFlight = flights?.find(
    (f: TripFlight) => f.flight_type === "departure",
  );
  const returnFlight = flights?.find(
    (f: TripFlight) => f.flight_type === "return",
  );

  // 노출 조건(지원 공항 출발편 + D-0)은 airport-parking 정책 함수가 판단
  const parkingAirport = isFirstDay
    ? getParkingAirport(departureFlight)
    : null;

  const goToEditDayPage = () => {
    navigate({
      to: "/schedule/edit/$tripId/$dayNumber",
      params: { tripId, dayNumber: dayNumber.toString() },
    });
  };

  const renderTimelineContent = () => {
    if (isLoading) return <TimelineLoading />;
    if (schedules.length === 0 && !hasFlight())
      return <TimelineEmpty />;

    return (
      <VStack as="ul" listStyleType="none" align="stretch" gap={2}>
        {/* 첫째날: 출발편 + 출발 당일 공항 주차장 현황 */}
        {isFirstDay && departureFlight && (
          <Timeline.Root as="li" size="sm" variant="subtle">
            <FlightScheduleItem
              flight={departureFlight}
              destinationName={regionName}
              onOpenActionSheet={() => {
                setActionFlight(departureFlight);
                setIsFlightActionOpen(true);
              }}
            />
            {parkingAirport && (
              <ParkingScheduleItem
                airport={parkingAirport}
                tripStartDate={startDate}
                tripDays={tripTotalDays}
              />
            )}
          </Timeline.Root>
        )}

        {schedules.map((schedule) => {
          const leg = legs.get(schedule.id);
          return (
            <Fragment key={schedule.id}>
              {leg && <LegRow leg={leg} to={schedule} />}
              <ScheduleItem schedule={schedule} />
            </Fragment>
          );
        })}

        {/* 마지막날: 리턴편 */}
        {isLastDay && returnFlight && (
          <Timeline.Root as="li" size="sm" variant="subtle">
            <FlightScheduleItem
              flight={returnFlight}
              destinationName={regionName}
              onOpenActionSheet={() => {
                setActionFlight(returnFlight);
                setIsFlightActionOpen(true);
              }}
            />
          </Timeline.Root>
        )}
      </VStack>
    );
  };

  const hasFlight = () => {
    if (isFirstDay && departureFlight) return true;
    if (isLastDay && returnFlight) return true;
    return false;
  };

  const canAddDeparture = isFirstDay && !departureFlight;
  const canAddReturn = isLastDay && !returnFlight;

  const handleOpenAddFlight = (type: "departure" | "return") => {
    setEditFlight(undefined);
    setAddFlightType(type);
    setIsAddFlightOpen(true);
  };

  const flightStartDate = startDate || "";
  const flightEndDate = endDate || "";

  return (
    <>
      <Box as="section">
        <Flex align="center" justify="space-between" minH="48px">
          <Flex align="baseline" gap={2} minW={0}>
            <Text as="h2" fontSize="lg" fontWeight="bold" color="gray.900">
              {dayNumber}일차
            </Text>
            <Text fontSize="sm" color="gray.600">
              {formattedDate}
            </Text>
            {isToday && (
              <Badge
                size="sm"
                alignSelf="center"
                bg="var(--tp-now-bg)"
                color="var(--tp-now-fg)"
              >
                오늘
              </Badge>
            )}
          </Flex>
          <Flex flexShrink={0}>
            <IconButton
              variant="ghost"
              boxSize="44px"
              color="gray.700"
              aria-label="메모 추가"
              onClick={onAddMemo}
            >
              <StickyNote size={18} />
            </IconButton>
            <IconButton
              variant="ghost"
              boxSize="44px"
              color="gray.700"
              aria-label="순서 바꾸기·여러 개 편집"
              onClick={goToEditDayPage}
            >
              <Edit size={18} />
            </IconButton>
          </Flex>
        </Flex>

        <Box>
          {/* 항공편 등록 버튼 */}
          {(canAddDeparture || canAddReturn) && (
            <Box mb={2.5} display="flex" flexDirection="column" gap={2}>
              {canAddDeparture && (
                <Button
                  w="full"
                  h="44px"
                  variant="outline"
                  borderColor={borderColors.emphasized}
                  borderWidth="1px"
                  borderRadius="xl"
                  bg="white"
                  borderStyle="dashed"
                  onClick={() => handleOpenAddFlight("departure")}
                >
                  <Plane size={14} color={hexColors.teal[500]} />
                  <Text ml={1} fontSize="sm">
                    출발 항공편 등록하기
                  </Text>
                </Button>
              )}
              {canAddReturn && (
                <Button
                  w="full"
                  h="44px"
                  variant="outline"
                  borderColor={borderColors.emphasized}
                  borderWidth="1px"
                  borderRadius="xl"
                  bg="white"
                  borderStyle="dashed"
                  onClick={() => handleOpenAddFlight("return")}
                >
                  <PlaneLanding size={14} color={hexColors.teal[500]} />
                  <Text ml={1} fontSize="sm">
                    리턴 항공편 등록하기
                  </Text>
                </Button>
              )}
            </Box>
          )}

          {renderTimelineContent()}

          <RouteSuggestion tripId={tripId} schedules={schedules} />

          <Button
            mt={2}
            w="full"
            h="48px"
            fontSize="md"
            fontWeight="bold"
            borderRadius="xl"
            bg={isOnlyDay ? "var(--tp-add-bg)" : "var(--tp-link-bg)"}
            color={isOnlyDay ? "var(--tp-add-fg)" : "var(--tp-link-fg)"}
            onClick={onAddSchedule}
          >
            <Plus size={18} />
            장소 추가
          </Button>
        </Box>
      </Box>

      {/* 항공편 액션시트 */}
      {actionFlight && (
        <FlightActionSheet
          isOpen={isFlightActionOpen}
          // 삭제 확인창이 이 시트 안에 있어 actionFlight 를 비우면 확인창도 사라진다
          onClose={() => setIsFlightActionOpen(false)}
          flightName={`${actionFlight.flight_type === "departure" ? "출발편" : "리턴편"} ${actionFlight.flight_id}`}
          onEdit={() => {
            setEditFlight(actionFlight);
            setAddFlightType(actionFlight.flight_type);
            setIsAddFlightOpen(true);
          }}
          onDelete={() => {
            deleteFlight.mutate(actionFlight.id);
            setActionFlight(undefined);
          }}
        />
      )}

      {/* 항공편 등록/수정 바텀시트 */}
      {showFlightSection && (flightStartDate || flightEndDate) && (
        <AddFlightSheet
          isOpen={isAddFlightOpen}
          onClose={() => {
            setIsAddFlightOpen(false);
            setEditFlight(undefined);
          }}
          tripId={tripId}
          startDate={flightStartDate}
          endDate={flightEndDate}
          defaultFlightType={addFlightType}
          initialFlight={editFlight}
        />
      )}
    </>
  );
}

const TimelineLoading = () => (
  <Box p={6} textAlign="center">
    <Text fontSize="sm" color={textColors.muted}>
      일정을 불러오고 있어요...
    </Text>
  </Box>
);

const TimelineEmpty = () => (
  <Text py={4} fontSize="sm" color="gray.600" textAlign="center">
    아직 일정이 없어요
  </Text>
);
