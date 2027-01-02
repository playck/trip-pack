import {
  Box,
  Button,
  StackSeparator,
  Text,
  useDisclosure,
  VStack,
} from "@chakra-ui/react";
import { Check, Trash2 } from "lucide-react";

import { BottomSheet, ConfirmDialog } from "@/shared/components";
import { borderColors } from "@/shared/constants/colors";
import { useAuth } from "@/shared/hooks/useAuth";
import MemberAvatar from "@/features/trip-members/components/MemberAvatar";
import { useTripMembers } from "@/features/trip-members/hooks/useTripMembers";

import {
  useAssignSharedItem,
  useDeleteSharedItem,
} from "../hooks/useSharedItems";
import type { SharedItem } from "../services/api";

interface SharedItemSheetProps {
  isOpen: boolean;
  tripId: string;
  item: SharedItem;
  nameOf: (userId: string) => string;
  onClose: () => void;
}

/** 공용 짐 하나의 챙길 사람을 고르거나 지우는 시트. */
export default function SharedItemSheet({
  isOpen,
  tripId,
  item,
  nameOf,
  onClose,
}: SharedItemSheetProps) {
  const { user } = useAuth();
  const { data: members = [] } = useTripMembers(tripId);
  const confirm = useDisclosure();
  const assign = useAssignSharedItem(tripId);
  const remove = useDeleteSharedItem(tripId);

  const handleAssign = (assigneeId: string | null) => {
    if (assigneeId === item.assignee_id) {
      onClose();
      return;
    }
    assign.mutate({ itemId: item.id, assigneeId }, { onSuccess: onClose });
  };

  const handleDelete = () =>
    remove.mutate(item.id, {
      onSuccess: () => {
        confirm.onClose();
        onClose();
      },
    });

  const options = [
    ...members
      .map(({ user_id: id }) => ({
        id,
        label: id === user?.id ? "나" : `${nameOf(id)}님`,
        mark: <MemberAvatar username={nameOf(id)} size={32} />,
      }))
      // 나를 맨 앞에 둔다
      .sort((a, b) => Number(b.id === user?.id) - Number(a.id === user?.id)),
    {
      id: null,
      label: "아직 안 정했어요",
      mark: (
        <Box
          boxSize="32px"
          borderRadius="full"
          borderWidth="2px"
          borderStyle="dashed"
          borderColor="gray.400"
        />
      ),
    },
  ];

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title={`${item.name}, 누가 챙길까요?`}
    >
      <VStack
        gap={0}
        px={3}
        pb={4}
        w="full"
        separator={<StackSeparator borderColor={borderColors.default} />}
      >
        {options.map(({ id, label, mark }) => (
          <Button
            key={id ?? "none"}
            variant="ghost"
            size="lg"
            w="full"
            h="14"
            justifyContent="flex-start"
            px={2}
            color="gray.800"
            fontWeight="medium"
            aria-pressed={id === item.assignee_id}
            disabled={assign.isPending}
            onClick={() => handleAssign(id)}
          >
            {mark}
            <Text flex={1} textAlign="left" truncate>
              {label}
            </Text>
            {id === item.assignee_id && <Check size={20} />}
          </Button>
        ))}
        <Button
          variant="ghost"
          size="lg"
          w="full"
          h="14"
          justifyContent="flex-start"
          gap={3}
          px={2}
          color="red.500"
          fontWeight="medium"
          onClick={confirm.onOpen}
        >
          <Trash2 size={18} />
          공용 짐에서 삭제하기
        </Button>
      </VStack>

      <ConfirmDialog
        isOpen={confirm.open}
        onClose={confirm.onClose}
        title="공용 짐 삭제"
        message={`"${item.name}"을(를) 지우면 일행의 목록에서도 사라져요.`}
        confirmLabel="삭제"
        isDangerous
        isLoading={remove.isPending}
        onConfirm={handleDelete}
      />
    </BottomSheet>
  );
}
