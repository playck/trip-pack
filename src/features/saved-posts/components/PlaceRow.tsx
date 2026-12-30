import { Box, HStack, IconButton, Text, VStack } from "@chakra-ui/react";
import { ChevronRight, MapPin, RefreshCw, Trash2 } from "lucide-react";
import Checkbox from "@/shared/components/Checkbox";
import { colors, textColors } from "@/shared/constants/colors";
import type { SavedPlace } from "../types";

interface PlaceRowProps {
  place: SavedPlace;
  isSelected: boolean;
  /** 편집 중에만 다시 찾기·삭제 아이콘을 보인다. */
  isEditing: boolean;
  onToggleSelect: (id: string) => void;
  onFind: (place: SavedPlace) => void;
  onRemove: (id: string) => void;
}

export default function PlaceRow({
  place,
  isSelected,
  isEditing,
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
      {/* 체크박스(20px + 여백 4px×2) 폭에 맞춰 확인 전 핀도 같은 줄에 세운다. */}
      <Box w={7} flexShrink={0} display="flex" justifyContent="center">
        {isConfirmed ? (
          <Checkbox
            isChecked={isSelected}
            onChange={() => onToggleSelect(place.id)}
          />
        ) : (
          <Box color="gray.300">
            <MapPin size={18} />
          </Box>
        )}
      </Box>

      {/* 확인 전 행은 어디를 눌러도 위치 찾기가 열린다. */}
      <HStack
        as="button"
        flex={1}
        minW={0}
        gap={2}
        textAlign="left"
        onClick={() =>
          isConfirmed ? onToggleSelect(place.id) : onFind(place)
        }
      >
        <VStack align="stretch" gap={0.5} flex={1} minW={0}>
          <Text
            fontSize="md"
            fontWeight="medium"
            color={textColors.secondary}
            lineClamp={1}
          >
            {place.place?.name ?? place.name}
          </Text>
          <Text fontSize="xs" color={textColors.muted} lineClamp={1}>
            {isConfirmed ? (
              (place.place?.address ?? "주소 없음")
            ) : (
              <>
                <Text as="span" color={colors.primary.fg} fontWeight="medium">
                  위치 확인 필요
                </Text>
                {place.hint && ` · ${place.hint}`}
              </>
            )}
          </Text>
          {place.reason && (
            <Text fontSize="xs" color={textColors.tertiary} lineClamp={2}>
              {place.reason}
            </Text>
          )}
        </VStack>
        {!isConfirmed && !isEditing && (
          <Box color={textColors.subtle} flexShrink={0}>
            <ChevronRight size={16} />
          </Box>
        )}
      </HStack>

      {isEditing && isConfirmed && (
        <IconButton
          aria-label="다시 찾기"
          variant="ghost"
          size="sm"
          color={textColors.subtle}
          onClick={() => onFind(place)}
        >
          <RefreshCw size={16} />
        </IconButton>
      )}
      {isEditing && (
        <IconButton
          aria-label="장소 삭제"
          variant="ghost"
          size="sm"
          color={textColors.subtle}
          onClick={() => onRemove(place.id)}
        >
          <Trash2 size={16} />
        </IconButton>
      )}
    </HStack>
  );
}
