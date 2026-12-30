import { Suspense, useCallback, useState } from "react";
import { Box, Button, Text, VStack } from "@chakra-ui/react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import BottomSheet from "@/shared/components/BottomSheet";
import LoadingSpinner from "@/shared/components/LoadingSpinner";
import { toaster } from "@/shared/components/ui/toaster";
import { textColors } from "@/shared/constants/colors";
import { formatTripDateRange } from "@/shared/utiles/date";
import { useTripList } from "@/features/main/hooks/useTripList";
import type { Trip } from "@/features/main/types";
import { createWishlist } from "@/features/schedule/services/wishlistApi";
import type { ConfirmedPlace } from "../types";
import { toWishlistParams } from "../utils/savedPlaces";

interface AddToTripSheetProps {
  isOpen: boolean;
  onClose: () => void;
  places: ConfirmedPlace[];
  postUrl: string;
}

function TripPicker({
  places,
  postUrl,
  onClose,
}: Omit<AddToTripSheetProps, "isOpen">) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { currentTrips, futureTrips } = useTripList();
  const [savingTripId, setSavingTripId] = useState<string | null>(null);

  const trips = [...(currentTrips ?? []), ...futureTrips];

  const handlePick = useCallback(
    async (trip: Trip) => {
      setSavingTripId(trip.id);

      // 정렬 순서를 서버 기준으로 하나씩 계산하므로 차례로 넣는다.
      let failed = 0;
      for (const place of places) {
        try {
          await createWishlist(toWishlistParams(trip.id, place, postUrl));
        } catch {
          failed += 1;
        }
      }

      // 그 여행의 '가고 싶은 곳'이 열려 있지 않으면 다음에 열 때 새로 읽는다.
      await queryClient.invalidateQueries({
        queryKey: ["tripWishlists", trip.id],
      });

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
    [onClose, places, postUrl, queryClient],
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
  postUrl,
}: AddToTripSheetProps) {
  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="여행에 담기">
      <Suspense fallback={<LoadingSpinner />}>
        <TripPicker places={places} postUrl={postUrl} onClose={onClose} />
      </Suspense>
    </BottomSheet>
  );
}
