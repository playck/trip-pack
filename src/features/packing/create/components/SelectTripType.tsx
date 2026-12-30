import { useMemo } from "react";
import { Grid } from "@chakra-ui/react";
import { useAtom } from "jotai";
import {
  Bike,
  BriefcaseBusiness,
  Camera,
  Dumbbell,
  ShoppingBag,
  Soup,
  TreePalm,
  Trees,
  Waves,
  type LucideIcon,
} from "lucide-react";

import {
  TRIP_TYPE_OPTIONS,
  tripTypeLabel,
  type TripTypeOption,
} from "../data/data";
import { packingCreateAtom } from "../store/packingCreateAtom";
import { countItems } from "../utils/countItems";
import { generateCheckList } from "../utils/generateCheckList";
import ChoiceTile from "./ChoiceTile";

const LOOK: Record<TripTypeOption, [LucideIcon, [string, string]]> = {
  미식: [Soup, ["#FFF0E5", "#E8590C"]],
  자연: [Trees, ["#E8F7EC", "#2B8A3E"]],
  관광: [Camera, ["#E8F3FF", "#2272EB"]],
  출장: [BriefcaseBusiness, ["#F2F4F6", "#4E5968"]],
  액티비티: [Bike, ["#FFECEC", "#E03131"]],
  휴양: [TreePalm, ["#FFF4E0", "#C77700"]],
  쇼핑: [ShoppingBag, ["#FDECF4", "#D6336C"]],
  운동: [Dumbbell, ["#EFEDFF", "#6741D9"]],
  수영: [Waves, ["#E3F6FB", "#0B7F9E"]],
};

export default function SelectTripType() {
  const [packingState, setPackingState] = useAtom(packingCreateAtom);
  const { tripTypes } = packingState;

  // 고르면 준비물이 몇 개 느는지. 실제 목록을 만드는 함수로 센다
  const added = useMemo(() => {
    const count = (types: TripTypeOption[]) =>
      countItems(
        generateCheckList(
          { ...packingState, tripTypes: types },
          packingState.packingStyle ?? "full",
        ),
      );
    return Object.fromEntries(
      TRIP_TYPE_OPTIONS.map((type) => {
        const others = packingState.tripTypes.filter((t) => t !== type);
        return [type, count([...others, type]) - count(others)];
      }),
    );
  }, [packingState]);

  const handleToggle = (type: TripTypeOption) =>
    setPackingState((prev) => ({
      ...prev,
      tripTypes: prev.tripTypes.includes(type)
        ? prev.tripTypes.filter((t) => t !== type)
        : [...prev.tripTypes, type],
    }));

  return (
    <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap={2}>
      {TRIP_TYPE_OPTIONS.map((type) => {
        const [icon, tint] = LOOK[type];
        return (
          <ChoiceTile
            key={type}
            icon={icon}
            tint={tint}
            label={tripTypeLabel(type)}
            note={added[type] > 0 ? `+${added[type]}개` : undefined}
            isSelected={tripTypes.includes(type)}
            onSelect={() => handleToggle(type)}
          />
        );
      })}
    </Grid>
  );
}
