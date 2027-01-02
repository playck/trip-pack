import { useMemo, useRef, useState } from "react";

import { BottomSheet } from "@/shared/components";
import { toaster } from "@/shared/components/ui/toaster";

import { useCreateItems } from "../../list/hooks/useCreateItem";
import { isSameName } from "../../list/utils/mergeChecklist";
import {
  useCreateSharedItems,
  useSharedItems,
} from "../../shared/hooks/useSharedItems";
import type { CategoryWithItems, NewItem } from "../../type";
import ItemForm from "./ItemForm";

interface AddItemsSheetProps {
  isOpen: boolean;
  tripId: string;
  /** 없으면 공용 짐에 넣는다 */
  category?: CategoryWithItems;
  onClose: () => void;
}

/** 짐을 하나 또는 여러 개 담아 한 번에 추가하는 시트. */
export default function AddItemsSheet({
  isOpen,
  tripId,
  category,
  onClose,
}: AddItemsSheetProps) {
  const nameInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [pending, setPending] = useState<NewItem[]>([]);

  const { items: sharedItems } = useSharedItems(tripId);
  const items = category?.items ?? sharedItems;
  const existingNames = useMemo(
    () => [...items, ...pending].map((item) => item.name),
    [items, pending],
  );

  const handleClose = () => {
    onClose();
    setName("");
    setNotes("");
    setPending([]);
  };
  const createItems = useCreateItems(tripId, { onSuccess: handleClose });
  const createShared = useCreateSharedItems(tripId);
  const isSaving = createItems.isPending || createShared.isPending;

  const showInputError = (description: string) =>
    toaster.create({
      title: "입력 오류",
      description,
      type: "error",
      duration: 3000,
    });

  /** 담아 둔 짐에 입력 중인 짐을 더한다. 더할 수 없으면 이유를 알리고 null */
  const withTyped = (): NewItem[] | null => {
    const typed = name.trim();
    if (!typed) {
      if (pending.length > 0 && !notes.trim()) return pending;
      showInputError("아이템 이름을 입력해주세요.");
      return null;
    }
    if (existingNames.some((existing) => isSameName(existing, typed))) {
      showInputError(`"${typed}"은(는) 이미 있어요.`);
      return null;
    }
    return [...pending, { name: typed, notes: notes.trim() || undefined }];
  };

  const handleStack = () => {
    if (isSaving || !name.trim()) return;
    const next = withTyped();
    if (!next) return;
    setPending(next);
    setName("");
    setNotes("");
    nameInputRef.current?.focus();
  };

  const handleSave = () => {
    if (isSaving) return;
    const next = withTyped();
    if (!next) return;
    if (category) createItems.mutate({ categoryId: category.id, items: next });
    else createShared.mutate(next, { onSuccess: handleClose });
  };

  const count = pending.length + (name.trim() ? 1 : 0);

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={handleClose}
      title={`${category?.name ?? "공용 짐"}에 추가`}
      size="max"
      // 담아 둔 짐이 있으면 바깥을 잘못 눌러 날리지 않게 한다
      closeOnInteractOutside={pending.length === 0}
      primaryButton={{
        text: count > 1 ? `${count}개 추가` : "추가",
        onClick: handleSave,
        isLoading: isSaving,
      }}
      secondaryButton={{ text: "취소", onClick: handleClose }}
    >
      <ItemForm
        name={name}
        notes={notes}
        existingNames={existingNames}
        pending={pending}
        nameInputRef={nameInputRef}
        onNameChange={setName}
        onNotesChange={setNotes}
        onStack={handleStack}
        onUnstack={(target) =>
          setPending((prev) => prev.filter((item) => item.name !== target))
        }
      />
    </BottomSheet>
  );
}
