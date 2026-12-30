import { Grid, Text } from "@chakra-ui/react";
import { useAtom } from "jotai";
import {
  Baby,
  Ellipsis,
  Gem,
  Heart,
  HeartHandshake,
  House,
  PawPrint,
  ToyBrick,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";

import { COMPANION_TYPE_OPTIONS, type CompanionTypeOption } from "../data/data";
import { packingCreateAtom } from "../store/packingCreateAtom";
import ChoiceTile from "./ChoiceTile";

const LOOK: Record<CompanionTypeOption, [LucideIcon, [string, string]]> = {
  친구: [Users, ["#E8F3FF", "#2272EB"]],
  연인: [Heart, ["#FDECF4", "#D6336C"]],
  배우자: [Gem, ["#EFEDFF", "#6741D9"]],
  부모님: [HeartHandshake, ["#FFF0E5", "#E8590C"]],
  아기: [Baby, ["#FFF4E0", "#C77700"]],
  아이: [ToyBrick, ["#E8F7EC", "#2B8A3E"]],
  가족: [House, ["#E6F6F3", "#08806F"]],
  반려동물: [PawPrint, ["#F8EFE6", "#9A5B2C"]],
  기타: [Ellipsis, ["#F2F4F6", "#5F6B7A"]],
};

export default function SelectCompanion() {
  const [{ companion, companionTypes }, setPackingState] =
    useAtom(packingCreateAtom);

  const handleAlone = () =>
    setPackingState((prev) => ({
      ...prev,
      companion: prev.companion === "alone" ? null : "alone",
      companionTypes: [],
    }));

  const handleToggle = (type: CompanionTypeOption) =>
    setPackingState((prev) => {
      const next = prev.companionTypes.includes(type)
        ? prev.companionTypes.filter((value) => value !== type)
        : [...prev.companionTypes, type];
      return {
        ...prev,
        companion: next.length > 0 ? "withCompanion" : null,
        companionTypes: next,
      };
    });

  return (
    <>
      <ChoiceTile
        wide
        icon={User}
        label="혼자 가요"
        isSelected={companion === "alone"}
        onSelect={handleAlone}
      />
      <Text
        as="h2"
        mt={5}
        mb={2.5}
        fontSize="sm"
        fontWeight="semibold"
        color="gray.600"
      >
        같이 가는 사람 (여러 명 골라도 돼요)
      </Text>
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap={2}>
        {COMPANION_TYPE_OPTIONS.map((type) => {
          const [icon, tint] = LOOK[type];
          return (
            <ChoiceTile
              key={type}
              icon={icon}
              tint={tint}
              label={type}
              isSelected={companionTypes.includes(type)}
              onSelect={() => handleToggle(type)}
            />
          );
        })}
      </Grid>
    </>
  );
}
