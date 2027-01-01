import { useState } from "react";

import { BottomSheet } from "@/shared/components";
import { toaster } from "@/shared/components/ui/toaster";

import { useCreateShoppingItem } from "../../list/hooks/useShoppingMutations";
import type { ShoppingCategoryWithItems } from "../../type";
import ShoppingItemForm from "./ShoppingItemForm";

interface AddShoppingItemSheetProps {
  isOpen: boolean;
  tripId: string;
  category: ShoppingCategoryWithItems;
  onClose: () => void;
}

/** 살 것 하나를 추가하는 시트. */
export default function AddShoppingItemSheet({
  isOpen,
  tripId,
  category,
  onClose,
}: AddShoppingItemSheetProps) {
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [price, setPrice] = useState<number | undefined>();
  const [quantity, setQuantity] = useState<number | undefined>();

  const handleClose = () => {
    onClose();
    setName("");
    setNotes("");
    setPrice(undefined);
    setQuantity(undefined);
  };
  const createItem = useCreateShoppingItem(tripId, { onSuccess: handleClose });

  const handleSave = () => {
    if (!name.trim()) {
      toaster.create({
        title: "입력 오류",
        description: "아이템 이름을 입력해주세요.",
        type: "error",
        duration: 3000,
      });
      return;
    }
    createItem.mutate({
      categoryId: category.id,
      name: name.trim(),
      notes: notes.trim() || undefined,
      price,
      quantity,
    });
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={handleClose}
      title={`${category.name}에 추가`}
      primaryButton={{
        text: "저장",
        onClick: handleSave,
        isLoading: createItem.isPending,
      }}
      secondaryButton={{ text: "취소", onClick: handleClose }}
    >
      <ShoppingItemForm
        name={name}
        notes={notes}
        price={price}
        quantity={quantity}
        onNameChange={setName}
        onNotesChange={setNotes}
        onPriceChange={setPrice}
        onQuantityChange={setQuantity}
      />
    </BottomSheet>
  );
}
