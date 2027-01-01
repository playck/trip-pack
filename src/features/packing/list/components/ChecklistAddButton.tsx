import { useState } from "react";
import type { ReactNode } from "react";
import {
  Box,
  Button,
  Flex,
  Text,
  useDisclosure,
  VStack,
} from "@chakra-ui/react";
import { Package, Users } from "lucide-react";

import { BottomSheet, FloatingAddButton } from "@/shared/components";
import AddItemsSheet from "@/features/packing/detail/components/AddItemsSheet";
import AddShoppingItemSheet from "@/features/shopping/detail/components/AddShoppingItemSheet";
import type { ShoppingCategoryWithItems } from "@/features/shopping/type";
import AddTodoItemSheet from "@/features/todo/detail/components/AddTodoItemSheet";
import type { TodoCategoryWithItems } from "@/features/todo/type";

import {
  useCreateSharedItems,
  useSharedItems,
} from "../../shared/hooks/useSharedItems";
import type { CategoryWithItems } from "../../type";
import { CATEGORY_ICONS } from "../constants/category";
import { useCreateItems } from "../hooks/useCreateItem";
import {
  parseTab,
  SHARED_TAB,
  type ChecklistKind,
} from "../utils/checklistTabs";

const KINDS = [
  { kind: "packing", title: "준비물", addLabel: "짐 추가" },
  { kind: "shopping", title: "쇼핑", addLabel: "살 것 추가" },
  { kind: "todo", title: "할일", addLabel: "할일 추가" },
] as const;

interface Target {
  kind: ChecklistKind;
  id: string;
}

interface ChecklistAddButtonProps {
  tripId: string;
  /** 지금 보는 카테고리. 전체나 그리드면 먼저 고르게 한다 */
  tab: string;
  packing: CategoryWithItems[];
  shopping: ShoppingCategoryWithItems[];
  todo: TodoCategoryWithItems[];
  /** 카테고리가 하나도 없을 때 */
  onEmpty: () => void;
  topSlot?: ReactNode;
}

/** 누르면 바로 추가 시트를 여는 + 버튼. 목록을 떠나지 않는다. */
export default function ChecklistAddButton({
  tripId,
  tab,
  packing,
  shopping,
  todo,
  onEmpty,
  topSlot,
}: ChecklistAddButtonProps) {
  const picker = useDisclosure();
  const form = useDisclosure();
  const sharedForm = useDisclosure();
  const [target, setTarget] = useState<Target | null>(null);

  const shared = useSharedItems(tripId);
  const createItems = useCreateItems(tripId);
  const createSharedItems = useCreateSharedItems(tripId);

  const current = parseTab(tab);
  const groups = { packing, shopping, todo };
  const filled = KINDS.filter(({ kind }) => groups[kind].length > 0);
  const targetIn = (kind: ChecklistKind) =>
    target?.kind === kind ? target.id : null;

  const packingTarget = packing.find((c) => c.id === targetIn("packing"));
  const shoppingTarget = shopping.find((c) => c.id === targetIn("shopping"));
  const todoTarget = todo.find((c) => c.id === targetIn("todo"));
  const sheet = { isOpen: form.open, tripId, onClose: form.onClose };

  const openForm = (next: Target) => {
    setTarget(next);
    form.onOpen();
  };

  const handleAdd = () => {
    if (tab === SHARED_TAB) sharedForm.onOpen();
    else if (current) openForm(current);
    else if (filled.length > 0 || shared.isVisible) picker.onOpen();
    else onEmpty();
  };

  const handlePick = (open: () => void) => {
    picker.onClose();
    // 앞 시트가 다 닫힌 뒤에 열어야 배경과 초점이 서로 꼬이지 않는다
    setTimeout(open, 250);
  };

  return (
    <>
      <FloatingAddButton
        ariaLabel={
          tab === SHARED_TAB
            ? "공용 짐 추가"
            : (KINDS.find(({ kind }) => kind === current?.kind)?.addLabel ??
              "추가")
        }
        onClick={handleAdd}
        topSlot={topSlot}
      />

      <BottomSheet
        isOpen={picker.open}
        onClose={picker.onClose}
        title="어디에 추가할까요?"
      >
        <VStack align="stretch" gap={5} px={4} pb={6}>
          {shared.isVisible && (
            <Button
              h="44px"
              alignSelf="flex-start"
              px={4}
              borderRadius="xl"
              bg="gray.100"
              color="gray.900"
              fontWeight="semibold"
              onClick={() => handlePick(sharedForm.onOpen)}
            >
              <Users size={18} />
              공용 짐
            </Button>
          )}
          {filled.map(({ kind, title }) => (
            <Box key={kind} as="section">
              <Text as="h3" mb={2} fontSize="sm" color="gray.600">
                {title}
              </Text>
              <Flex wrap="wrap" gap={2}>
                {groups[kind].map(({ id, name, icon_key }) => {
                  const Icon = CATEGORY_ICONS[icon_key || name] ?? Package;
                  return (
                    <Button
                      key={id}
                      h="44px"
                      maxW="full"
                      px={4}
                      borderRadius="xl"
                      bg="gray.100"
                      color="gray.900"
                      fontWeight="semibold"
                      onClick={() => handlePick(() => openForm({ kind, id }))}
                    >
                      <Icon size={18} />
                      <Text truncate>{name}</Text>
                    </Button>
                  );
                })}
              </Flex>
            </Box>
          ))}
        </VStack>
      </BottomSheet>

      {packingTarget && (
        <AddItemsSheet
          isOpen={form.open}
          title={`${packingTarget.name}에 추가`}
          items={packingTarget.items}
          isSaving={createItems.isPending}
          onSave={(items, onDone) =>
            createItems.mutate(
              { categoryId: packingTarget.id, items },
              { onSuccess: onDone },
            )
          }
          onClose={form.onClose}
        />
      )}
      <AddItemsSheet
        isOpen={sharedForm.open}
        title="공용 짐에 추가"
        items={shared.items}
        isSaving={createSharedItems.isPending}
        onSave={(items, onDone) =>
          createSharedItems.mutate(items, { onSuccess: onDone })
        }
        onClose={sharedForm.onClose}
      />
      {shoppingTarget && (
        <AddShoppingItemSheet {...sheet} category={shoppingTarget} />
      )}
      {todoTarget && <AddTodoItemSheet {...sheet} category={todoTarget} />}
    </>
  );
}
