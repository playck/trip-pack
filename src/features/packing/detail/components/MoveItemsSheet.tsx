import { Button, StackSeparator, Text, VStack } from "@chakra-ui/react";

import { BottomSheet } from "@/shared/components";
import { toaster } from "@/shared/components/ui/toaster";
import { borderColors } from "@/shared/constants/colors";

import { useMoveItems } from "../../list/hooks/useMoveItems";
import { useTripChecklist } from "../../list/hooks/useTripChecklist";

interface MoveItemsSheetProps {
  isOpen: boolean;
  itemIds: string[];
  currentCategoryId: string;
  tripId: string;
  onMoved?: () => void;
  onClose: () => void;
}

/** 아이템을 옮길 카테고리를 고르는 시트. */
export default function MoveItemsSheet({
  isOpen,
  itemIds,
  currentCategoryId,
  tripId,
  onMoved,
  onClose,
}: MoveItemsSheetProps) {
  const { categories } = useTripChecklist(tripId);
  const moveItems = useMoveItems(tripId);
  const targets = categories.filter((c) => c.id !== currentCategoryId);

  const handleSelect = (categoryId: string, categoryName: string) => {
    moveItems.mutate(
      { itemIds, categoryId },
      {
        onSuccess: ({ moved, skipped }) => {
          toaster.create({
            title: `${moved.length}개를 "${categoryName}" 카테고리로 옮겼습니다`,
            description:
              skipped.length > 0
                ? `이미 있는 이름이라 그대로 두었어요: ${skipped.join(", ")}`
                : undefined,
            type: "success",
            duration: skipped.length > 0 ? 5000 : 3000,
          });
          onMoved?.();
          onClose();
        },
      },
    );
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="어느 카테고리로 옮길까요?"
    >
      <VStack
        gap={0}
        px={3}
        pb={4}
        w="full"
        separator={<StackSeparator borderColor={borderColors.default} />}
      >
        {targets.map((category) => (
          <Button
            key={category.id}
            variant="ghost"
            size="lg"
            w="full"
            h="14"
            justifyContent="flex-start"
            px={2}
            color="gray.800"
            fontWeight="medium"
            disabled={moveItems.isPending}
            onClick={() => handleSelect(category.id, category.name)}
          >
            {category.name}
          </Button>
        ))}
        {targets.length === 0 && (
          <Text py={6} fontSize="sm" color="gray.600">
            옮길 수 있는 다른 카테고리가 없습니다.
          </Text>
        )}
      </VStack>
    </BottomSheet>
  );
}
