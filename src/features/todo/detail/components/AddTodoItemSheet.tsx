import { useState } from "react";

import { BottomSheet } from "@/shared/components";
import { toaster } from "@/shared/components/ui/toaster";
import { useTripMembers } from "@/features/trip-members/hooks/useTripMembers";

import { useCreateTodoItem } from "../../list/hooks/useTodoMutations";
import type { TodoCategoryWithItems } from "../../type";
import TodoItemForm from "./TodoItemForm";

interface AddTodoItemSheetProps {
  isOpen: boolean;
  tripId: string;
  category: TodoCategoryWithItems;
  onClose: () => void;
}

/** 할일 하나를 추가하는 시트. */
export default function AddTodoItemSheet({
  isOpen,
  tripId,
  category,
  onClose,
}: AddTodoItemSheetProps) {
  const { data: members = [] } = useTripMembers(tripId);
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [assigneeIds, setAssigneeIds] = useState<string[]>([]);

  const handleClose = () => {
    onClose();
    setName("");
    setNotes("");
    setDueDate("");
    setAssigneeIds([]);
  };
  const createItem = useCreateTodoItem(tripId, { onSuccess: handleClose });

  const handleSave = () => {
    if (!name.trim()) {
      toaster.create({
        title: "입력 오류",
        description: "할일 이름을 입력해주세요.",
        type: "error",
        duration: 3000,
      });
      return;
    }
    createItem.mutate({
      categoryId: category.id,
      name: name.trim(),
      notes: notes.trim() || undefined,
      dueDate: dueDate || undefined,
      assigneeIds: assigneeIds.length > 0 ? assigneeIds : undefined,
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
      <TodoItemForm
        name={name}
        notes={notes}
        dueDate={dueDate}
        selectedAssigneeIds={assigneeIds}
        members={members}
        onNameChange={setName}
        onNotesChange={setNotes}
        onDueDateChange={setDueDate}
        onAssigneeToggle={(id) =>
          setAssigneeIds((prev) =>
            prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id],
          )
        }
      />
    </BottomSheet>
  );
}
