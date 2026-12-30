import { Suspense, useCallback, useState } from "react";
import { Box, Button, Text, VStack } from "@chakra-ui/react";
import { useNavigate } from "@tanstack/react-router";
import BottomSheet from "@/shared/components/BottomSheet";
import LoadingSpinner from "@/shared/components/LoadingSpinner";
import { toaster } from "@/shared/components/ui/toaster";
import { textColors } from "@/shared/constants/colors";
import { formatTripDateRange } from "@/shared/utiles/date";
import { useTripList } from "@/features/main/hooks/useTripList";
import type { Trip } from "@/features/main/types";
import { useAddPlacesToTrip } from "../hooks/useAddPlacesToTrip";
import type { PlaceToAdd } from "../types";

interface AddToTripSheetProps {
  isOpen: boolean;
  onClose: () => void;
  places: PlaceToAdd[];
}

function TripPicker({
  places,
  onClose,
}: Omit<AddToTripSheetProps, "isOpen">) {
  const navigate = useNavigate();
  const addPlaces = useAddPlacesToTrip();
  const { currentTrips, futureTrips } = useTripList();
  const [savingTripId, setSavingTripId] = useState<string | null>(null);

  const trips = [...(currentTrips ?? []), ...futureTrips];

  const handlePick = useCallback(
    async (trip: Trip) => {
      setSavingTripId(trip.id);
      const failed = await addPlaces(trip.id, places);
      setSavingTripId(null);

      if (failed > 0) {
        toaster.create({
          title: `${places.length}곳 중 ${failed}곳을 담지 못했어요. 다시 시도해 주세요`,
          type: "error",
          duration: 2500,
        });
        return;
      }

      toaster.create({
        title: `${trip.title}의 가고 싶은 곳에 ${places.length}곳을 담았어요`,
        type: "success",
        duration: 2000,
      });
      onClose();
    },
    [addPlaces, onClose, places],
  );

  if (trips.length === 0) {
    return (
      <VStack gap={3} px={4} py={6}>
        <Text color={textColors.muted}>담을 여행이 없어요</Text>
        <Button
          colorPalette="teal"
          borderRadius="xl"
          onClick={() => navigate({ to: "/packing/create" })}
        >
          여행 만들기
        </Button>
      </VStack>
    );
  }

  return (
    <VStack align="stretch" gap={2} px={4} pb={4}>
      {trips.map((trip) => (
        <Box
          key={trip.id}
          as="button"
          w="full"
          textAlign="left"
          p={3}
          borderRadius="lg"
          borderWidth="1px"
          borderColor="gray.200"
          opacity={savingTripId && savingTripId !== trip.id ? 0.5 : 1}
          pointerEvents={savingTripId ? "none" : "auto"}
          _active={{ opacity: 0.7 }}
          onClick={() => void handlePick(trip)}
        >
          <Text fontWeight="medium" color={textColors.secondary}>
            {trip.title}
          </Text>
          <Text fontSize="xs" color={textColors.muted}>
            {savingTripId === trip.id
              ? "담는 중이에요"
              : formatTripDateRange(trip.start_date, trip.end_date)}
          </Text>
        </Box>
      ))}
    </VStack>
  );
}

export default function AddToTripSheet({
  isOpen,
  onClose,
  places,
}: AddToTripSheetProps) {
  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="여행에 담기">
      <Suspense fallback={<LoadingSpinner />}>
        <TripPicker places={places} onClose={onClose} />
      </Suspense>
    </BottomSheet>
  );
}
