import { VStack } from "@chakra-ui/react";
import { ClipboardList, Luggage, ShoppingCart } from "lucide-react";

import { BottomSheet } from "@/shared/components";

import type { ChecklistKind } from "../utils/checklistTabs";
import ActionRow from "./ActionRow";

const KINDS = [
  {
    kind: "packing",
    icon: Luggage,
    title: "준비물",
    description: "가방에 챙길 짐",
  },
  {
    kind: "shopping",
    icon: ShoppingCart,
    title: "쇼핑",
    description: "여행지에서 살 것",
  },
  {
    kind: "todo",
    icon: ClipboardList,
    title: "할일",
    description: "여행 전후에 할 일",
  },
] as const;

interface CategoryKindSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (kind: ChecklistKind) => void;
}

/** 리스트 보기에서 어떤 종류의 카테고리를 만들지 고르는 시트. */
export default function CategoryKindSheet({
  isOpen,
  onClose,
  onSelect,
}: CategoryKindSheetProps) {
  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="어떤 카테고리를 추가할까요?"
    >
      <VStack align="stretch" gap={0} px={4} pb={6}>
        {KINDS.map(({ kind, ...row }) => (
          <ActionRow
            key={kind}
            {...row}
            onClick={() => {
              onClose();
              // 앞 시트가 다 닫힌 뒤에 열어야 배경과 초점이 서로 꼬이지 않는다
              setTimeout(() => onSelect(kind), 250);
            }}
          />
        ))}
      </VStack>
    </BottomSheet>
  );
}
