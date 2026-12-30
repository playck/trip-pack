import { Button, StackSeparator, Text, VStack } from "@chakra-ui/react";

import { BottomSheet } from "@/shared/components";
import { toaster } from "@/shared/components/ui/toaster";
import { borderColors } from "@/shared/constants/colors";

import { useMoveItem } from "../../list/hooks/useMoveItem";
import { useTripChecklist } from "../../list/hooks/useTripChecklist";
import type { ChecklistItem } from "../../type";

interface MoveItemSheetProps {
  isOpen: boolean;
  item: ChecklistItem;
  tripId: string;
  onClose: () => void;
}

/** 아이템을 옮길 분류를 고르는 시트. */
export default function MoveItemSheet({
  isOpen,
  item,
  tripId,
  onClose,
}: MoveItemSheetProps) {
  const { categories } = useTripChecklist(tripId);
  const moveItem = useMoveItem(tripId);
  const targets = categories.filter((c) => c.id !== item.category_id);

  const handleSelect = (categoryId: string, categoryName: string) => {
    moveItem.mutate(
      { itemId: item.id, categoryId },
      {
        onSuccess: () => {
          toaster.create({
            title: `"${item.name}" 아이템을 ${categoryName}(으)로 옮겼습니다`,
            type: "success",
            duration: 3000,
          });
          onClose();
        },
      },
    );
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="어느 분류로 옮길까요?">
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
            disabled={moveItem.isPending}
            onClick={() => handleSelect(category.id, category.name)}
          >
            {category.name}
          </Button>
        ))}
        {targets.length === 0 && (
          <Text py={6} fontSize="sm" color="gray.600">
            옮길 수 있는 다른 분류가 없습니다.
          </Text>
        )}
      </VStack>
    </BottomSheet>
  );
}
