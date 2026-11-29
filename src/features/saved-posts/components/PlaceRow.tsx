import { Box, HStack, IconButton, Text, VStack } from "@chakra-ui/react";
import { RefreshCw, Search, Trash2 } from "lucide-react";
import Checkbox from "@/shared/components/Checkbox";
import { textColors } from "@/shared/constants/colors";
import type { SavedPlace } from "../types";

interface PlaceRowProps {
  place: SavedPlace;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
  onFind: (place: SavedPlace) => void;
  onRemove: (id: string) => void;
}

export default function PlaceRow({
  place,
  isSelected,
  onToggleSelect,
  onFind,
  onRemove,
}: PlaceRowProps) {
  const isConfirmed = place.place !== null;

  return (
    <HStack
      gap={3}
      py={3}
      borderBottomWidth="1px"
      borderColor="gray.100"
      _last={{ borderBottomWidth: 0 }}
    >
      {isConfirmed && (
        <Checkbox
          isChecked={isSelected}
          onChange={() => onToggleSelect(place.id)}
        />
      )}

      <Box
        as="button"
        flex={1}
        minW={0}
        textAlign="left"
        onClick={() =>
          isConfirmed ? onToggleSelect(place.id) : onFind(place)
        }
      >
        <VStack align="stretch" gap={0.5}>
          <Text fontSize="md" fontWeight="medium" color={textColors.secondary} lineClamp={1}>
            {place.place?.name ?? place.name}
          </Text>
          <Text fontSize="xs" color={textColors.muted} lineClamp={1}>
            {isConfirmed
              ? (place.place?.address ?? "주소 없음")
              : (place.hint ?? "위치 찾기")}
          </Text>
        </VStack>
      </Box>

      <IconButton
        aria-label={isConfirmed ? "다시 찾기" : "위치 찾기"}
        variant="ghost"
        size="sm"
        onClick={() => onFind(place)}
      >
        {isConfirmed ? <RefreshCw size={16} /> : <Search size={16} />}
      </IconButton>
      <IconButton
        aria-label="장소 삭제"
        variant="ghost"
        size="sm"
        onClick={() => onRemove(place.id)}
      >
        <Trash2 size={16} />
      </IconButton>
    </HStack>
  );
}
