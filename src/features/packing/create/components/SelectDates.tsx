import { useAtom } from "jotai";

import { packingCreateAtom } from "../store/packingCreateAtom";
import { pickDate } from "../utils/tripDates";
import RangeCalendar from "./RangeCalendar";

export default function SelectDates() {
  const [{ dates }, setPackingState] = useAtom(packingCreateAtom);

  return (
    <RangeCalendar
      dates={dates}
      onPick={(day) =>
        setPackingState((prev) => ({
          ...prev,
          dates: pickDate(prev.dates, day),
        }))
      }
    />
  );
}
