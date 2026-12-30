import { useMemo } from "react";
import { VStack } from "@chakra-ui/react";
import { useAtom } from "jotai";
import { Backpack, Luggage } from "lucide-react";

import type { PackingStyle } from "@/shared/data/checkList";

import { packingCreateAtom } from "../store/packingCreateAtom";
import { countItems } from "../utils/countItems";
import { generateCheckList } from "../utils/generateCheckList";
import ChoiceTile from "./ChoiceTile";

const STYLE_OPTIONS = [
  { value: "minimal", label: "꼭 필요한 것만 가볍게", icon: Backpack },
  { value: "full", label: "빠짐없이 넉넉하게", icon: Luggage },
] as const;

export default function SelectPackingStyle() {
  const [packingState, setPackingState] = useAtom(packingCreateAtom);
  const selected = packingState.packingStyle ?? "full";

  const counts = useMemo(() => {
    const count = (style: PackingStyle) =>
      countItems(generateCheckList(packingState, style));
    return { minimal: count("minimal"), full: count("full") };
  }, [packingState]);

  return (
    <VStack gap={2.5} align="stretch">
      {STYLE_OPTIONS.map(({ value, label, icon }) => (
        <ChoiceTile
          key={value}
          wide
          icon={icon}
          label={label}
          note={`준비물 ${counts[value]}개`}
          isSelected={selected === value}
          onSelect={() =>
            setPackingState((prev) => ({ ...prev, packingStyle: value }))
          }
        />
      ))}
    </VStack>
  );
}
