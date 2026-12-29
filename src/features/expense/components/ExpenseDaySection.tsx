import { useAtomValue } from "jotai";
import { Flex, Text, VStack } from "@chakra-ui/react";
import { colors } from "@/shared/constants/colors";
import type { ExpenseItemData } from "../types";
import { useTripCurrency } from "../hooks/useTripCurrency";
import { showLocalCurrencyAtom } from "../store/currencyStore";
import { formatAmount } from "../utils/helper";
import ExpenseList from "./ExpenseList";

interface ExpenseDaySectionProps {
  dayNumber: number;
  date: string;
  expenses: ExpenseItemData[];
  tripId: string;
  readOnly?: boolean;
}

export default function ExpenseDaySection({
  dayNumber,
  date,
  expenses,
  tripId,
  readOnly = false,
}: ExpenseDaySectionProps) {
  const totalAmount = expenses
    .filter((e) => !e.isPersonal)
    .reduce((sum, item) => sum + item.amount, 0);
  const showLocalCurrency = useAtomValue(showLocalCurrencyAtom);
  const { targetCurrency, currencySymbol, isForeignCurrency, exchangeRate } =
    useTripCurrency(tripId);

  const { full: totalText } = formatAmount(totalAmount, {
    showLocalCurrency,
    isForeignCurrency,
    exchangeRate,
    targetCurrency,
    currencySymbol,
  });

  return (
    <VStack align="stretch" gap={2}>
      {/* 날짜 헤더 */}
      <Flex justify="space-between" align="baseline" px={1} pt={2}>
        <Flex align="baseline" gap={2}>
          <Text as="h2" fontSize="lg" fontWeight="bold" color="gray.900">
            {dayNumber}일차
          </Text>
          <Text fontSize="sm" color="gray.600">
            {date}
          </Text>
        </Flex>
        <Text fontSize="md" fontWeight="bold" color={colors.primary.fg}>
          {totalText}
        </Text>
      </Flex>

      {expenses.length > 0 && (
        <ExpenseList
          expenses={expenses}
          tripId={tripId}
          selectedDate={date}
          readOnly={readOnly}
        />
      )}
    </VStack>
  );
}
