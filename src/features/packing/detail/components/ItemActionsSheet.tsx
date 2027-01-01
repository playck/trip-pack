import {
  Box,
  VStack,
  Button,
  Text,
  HStack,
  useDisclosure,
  StackSeparator,
} from "@chakra-ui/react";
import { Edit3, FolderInput, Trash2, Users } from "lucide-react";

import { BottomSheet, ConfirmDialog } from "@/shared/components";
import { useDeleteItem } from "../../list/hooks/useDeleteItem";
import { borderColors } from "@/shared/constants/colors";

interface ItemActionsSheetProps {
  isOpen: boolean;
  itemId: string;
  itemName: string;
  tripId?: string;
  onEdit: () => void;
  onMove: () => void;
  /** 없으면 공용 짐으로 옮기는 줄을 숨긴다 */
  onShare?: () => void;
  isSharing?: boolean;
  onClose: () => void;
}

export default function ItemActionsSheet({
  isOpen,
  itemId,
  itemName,
  tripId,
  onEdit,
  onMove,
  onShare,
  isSharing = false,
  onClose,
}: ItemActionsSheetProps) {
  const {
    open: isDeleteModalOpen,
    onOpen: onDeleteModalOpen,
    onClose: onDeleteModalClose,
  } = useDisclosure();

  const deleteItemMutation = useDeleteItem(tripId, {
    onSuccess: () => {
      onDeleteModalClose();
      onClose();
    },
  });

  const handleEdit = () => {
    onEdit();
  };

  const handleDeleteBtnClick = () => {
    onDeleteModalOpen();
  };

  const handleDeleteConfirm = () => {
    if (itemId) {
      deleteItemMutation.mutate(itemId);
    }
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title={itemName}>
      <VStack
        gap={0}
        px={3}
        w="full"
        separator={<StackSeparator borderColor={borderColors.default} />}
      >
        <Button
          variant="ghost"
          size="lg"
          w="full"
          h="14"
          justifyContent="flex-start"
          px={2}
          color="gray.800"
          fontWeight="medium"
          onClick={handleEdit}
        >
          <HStack gap={3} w="full" p={0}>
            <Edit3 size={18} />
            <Text>수정하기</Text>
          </HStack>
        </Button>

        {onShare && (
          <Button
            variant="ghost"
            size="lg"
            w="full"
            h="auto"
            py={3}
            justifyContent="flex-start"
            px={2}
            color="gray.800"
            fontWeight="medium"
            loading={isSharing}
            onClick={onShare}
          >
            <HStack gap={3} w="full">
              <Users size={18} />
              <Box textAlign="left">
                <Text>공용 짐으로 옮기기</Text>
                <Text fontSize="sm" fontWeight="normal" color="gray.600">
                  일행에게 보이고, 내가 챙기는 걸로 시작해요
                </Text>
              </Box>
            </HStack>
          </Button>
        )}

        <Button
          variant="ghost"
          size="lg"
          w="full"
          h="14"
          justifyContent="flex-start"
          px={2}
          color="gray.800"
          fontWeight="medium"
          onClick={onMove}
        >
          <HStack gap={3} w="full">
            <FolderInput size={18} />
            <Text>다른 카테고리로 옮기기</Text>
          </HStack>
        </Button>

        <Button
          variant="ghost"
          size="lg"
          w="full"
          h="14"
          justifyContent="flex-start"
          px={2}
          color="red.500"
          fontWeight="medium"
          onClick={handleDeleteBtnClick}
        >
          <HStack gap={3} w="full">
            <Trash2 size={18} />
            <Text>삭제하기</Text>
          </HStack>
        </Button>
      </VStack>

      {/* 삭제 확인 모달 */}
      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={onDeleteModalClose}
        title="아이템 삭제"
        confirmLabel="삭제"
        onConfirm={handleDeleteConfirm}
        isDangerous={true}
        isLoading={deleteItemMutation.isPending}
        confirmDisabled={deleteItemMutation.isPending}
      >
        <Text>
          <Text as="span" fontWeight="bold">
            "{itemName}"
          </Text>{" "}
          아이템을 삭제하시겠습니까?
          <br />
          <Text as="span" color="red.500" fontWeight="medium">
            삭제된 아이템은 복구할 수 없습니다.
          </Text>
        </Text>
      </ConfirmDialog>
    </BottomSheet>
  );
}
