import { useState } from "react";
import { Box, Flex, Text, HStack, IconButton } from "@chakra-ui/react";
import { MoreHorizontal, MoreVertical, Link2 } from "lucide-react";
import CategoryThumb from "@/shared/components/CategoryThumb";
import ConfirmDialog from "@/shared/components/ConfirmDialog";
import { useAuth } from "@/shared/hooks/useAuth";
import { useDeleteExpense, useUpdateExpense } from "../services";
import EditExpenseSheet from "./EditExpenseSheet";
import ExpenseActionSheet from "./ExpenseActionSheet";
import type { ExpenseItemData } from "../types";
import type { ExpenseSaveOptions } from "./AddExpenseSheet";
import { findCategoryByLabel } from "../constants/categories";
import { formatAmount } from "../utils/helper";

interface ExchangeInfo {
  showLocalCurrency: boolean;
  exchangeRate: number;
  currencySymbol: string;
  isForeignCurrency: boolean;
}

interface ExpenseItemProps {
  expense: ExpenseItemData;
  tripId: string;
  showBorder?: boolean;
  exchangeInfo?: ExchangeInfo;
  selectedDate?: string;
  readOnly?: boolean;
}

export default function ExpenseItem({
  expense,
  tripId,
  showBorder = false,
  exchangeInfo,
  selectedDate,
  readOnly = false,
}: ExpenseItemProps) {
  const { user } = useAuth();
  const [isActionSheetOpen, setIsActionSheetOpen] = useState(false);
  const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const updateExpenseMutation = useUpdateExpense({
    tripId,
    onSuccess: () => {
      setIsEditSheetOpen(false);
      setIsActionSheetOpen(false);
    },
  });

  const deleteExpenseMutation = useDeleteExpense({
    tripId,
    onSuccess: () => {
      setIsDeleteModalOpen(false);
      setIsActionSheetOpen(false);
    },
  });

  const handleEditClick = () => {
    setIsEditSheetOpen(true);
  };

  const handleEditSave = (
    name: string,
    amount: number,
    scheduleId?: string | null,
    options?: ExpenseSaveOptions,
  ) =>
    updateExpenseMutation.mutateAsync({
      expenseId: expense.id,
      category: name,
      amount,
      memo: options?.memo,
      scheduleId,
      isPersonal: options?.isPersonal,
      expenseDate: options?.date,
      dayNumber: options?.dayNumber,
    });

  const handleDeleteClick = () => {
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = () => {
    deleteExpenseMutation.mutate(expense.id);
  };

  const { value: amountValue, unit: amountUnit } = exchangeInfo
    ? formatAmount(expense.amount, {
        showLocalCurrency: exchangeInfo.showLocalCurrency,
        isForeignCurrency: exchangeInfo.isForeignCurrency,
        exchangeRate: exchangeInfo.exchangeRate,
        targetCurrency: "",
        currencySymbol: exchangeInfo.currencySymbol,
      })
    : {
        value: expense.amount.toLocaleString(),
        unit: "원",
      };

  const category = findCategoryByLabel(expense.name);
  // 일행의 개인 지출까지 MY 로 보이면 내 지출로 오해한다
  const personalBadge = !expense.isPersonal
    ? null
    : user && expense.createdByUserId === user.id
      ? "MY"
      : "개인";

  const trimmedMemo = expense.memo?.trim();
  const displayName = trimmedMemo || expense.name;
  // 액션시트/삭제 다이얼로그에서는 카테고리 컨텍스트도 함께 표시
  const contextualName = trimmedMemo
    ? `${expense.name} · ${trimmedMemo}`
    : expense.name;

  return (
    <>
      <Box
        position="relative"
        py={2}
        borderBottom={showBorder ? "1px solid" : undefined}
        borderColor="gray.100"
      >
        <Flex justify="space-between" align="center" gap={3} pr={readOnly ? 0 : "40px"}>
          <CategoryThumb
            icon={category?.icon ?? MoreHorizontal}
            art={category?.art}
            size={44}
          />
          <Box flex={1} minW={0}>
            <HStack gap={1} align="center">
              <Text fontSize="md" fontWeight="medium" color="gray.900" lineClamp={2}>
                {displayName}
              </Text>
              {personalBadge && (
                <Text
                  fontSize="xs"
                  color="purple.700"
                  fontWeight="bold"
                  lineHeight={1}
                  px={1}
                  py={0.5}
                  bg="purple.50"
                  borderRadius="sm"
                >
                  {personalBadge}
                </Text>
              )}
            </HStack>
            {expense.scheduleName && (
              <HStack gap={1} mt={0.5}>
                <Link2 size={11} color="var(--chakra-colors-gray-400)" />
                <Text fontSize="sm" color="gray.600" lineClamp={1}>
                  {expense.scheduleName}
                </Text>
              </HStack>
            )}
          </Box>
          <HStack gap={0.5} align="baseline" flexShrink={0}>
            <Text fontSize="md" fontWeight="semibold" color="gray.900">
              {amountUnit !== "원" && amountUnit}
              {amountValue}
            </Text>
            <Text fontSize="sm" fontWeight="semibold" color="gray.900">
              {amountUnit === "원" ? "원" : ""}
            </Text>
          </HStack>
        </Flex>

        {!readOnly && (
          <IconButton
            aria-label="경비 관리"
            variant="ghost"
            boxSize="44px"
            minW="36px"
            w="36px"
            color="gray.500"
            position="absolute"
            right={0}
            top="50%"
            transform="translateY(-50%)"
            onClick={() => setIsActionSheetOpen(true)}
          >
            <MoreVertical size={16} />
          </IconButton>
        )}
      </Box>

      {!readOnly && (
        <>
          <ExpenseActionSheet
            isOpen={isActionSheetOpen}
            onClose={() => setIsActionSheetOpen(false)}
            onEdit={handleEditClick}
            onDelete={handleDeleteClick}
            expenseName={contextualName}
          />

          <EditExpenseSheet
            isOpen={isEditSheetOpen}
            onClose={() => setIsEditSheetOpen(false)}
            onSaveExpense={handleEditSave}
            initialName={expense.name}
            initialAmount={expense.amount}
            initialMemo={expense.memo}
            initialScheduleId={expense.scheduleId}
            initialIsPersonal={expense.isPersonal}
            tripId={tripId}
            selectedDate={selectedDate}
          />

          <ConfirmDialog
            isOpen={isDeleteModalOpen}
            onClose={() => setIsDeleteModalOpen(false)}
            title="경비 삭제"
            children={
              <Text>
                <Text as="span" fontWeight="bold">
                  "{contextualName}"
                </Text>{" "}
                경비를 삭제하시겠습니까?
                <br />
                <Text as="span" color="red.600" fontWeight="medium">
                  삭제된 경비는 복구할 수 없습니다.
                </Text>
              </Text>
            }
            confirmLabel="삭제하기"
            cancelLabel="취소"
            onConfirm={handleDeleteConfirm}
            isLoading={deleteExpenseMutation.isPending}
            isDangerous
          />
        </>
      )}
    </>
  );
}
