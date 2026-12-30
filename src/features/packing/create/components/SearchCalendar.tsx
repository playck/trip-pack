import { Text } from "@chakra-ui/react";
import { useAtom } from "jotai";
import LazyCalendar from "@/shared/components/LazyCalendar";
import type { TravelDates } from "@/shared/components/Calendar";
import { packingCreateAtom } from "../store/packingCreateAtom";

export default function SearchCalendar() {
  const [packingState, setPackingState] = useAtom(packingCreateAtom);

  const handleDateChange = (dates: TravelDates) => {
    setPackingState((prev) => ({
      ...prev,
      dates,
    }));
  };

  return (
    <>
      <LazyCalendar
        startDate={packingState.dates.startDate}
        endDate={packingState.dates.endDate}
        onChange={handleDateChange}
      />
      <Text mt={2} fontSize="sm" color="gray.600" textAlign="center">
        당일치기는 같은 날을 두 번 눌러주세요
      </Text>
    </>
  );
}
