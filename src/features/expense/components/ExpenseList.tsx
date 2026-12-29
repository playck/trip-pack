import { useAtomValue } from "jotai";
import { Box, Text } from "@chakra-ui/react";
import ExpenseItem from "./ExpenseItem";
import type { ExpenseItemData } from "../types";
import { useTripCurrency } from "../hooks/useTripCurrency";
import { showLocalCurrencyAtom } from "../store/currencyStore";

interface ExpenseListProps {
  expenses: ExpenseItemData[];
  tripId: string;
  selectedDate?: string;
  readOnly?: boolean;
}

export default function ExpenseList({
  expenses,
  tripId,
  selectedDate,
  readOnly = false,
}: ExpenseListProps) {
  const showLocalCurrency = useAtomValue(showLocalCurrencyAtom);
  const { currencySymbol, isForeignCurrency, exchangeRate } =
    useTripCurrency(tripId);

  if (expenses.length === 0) {
    return (
      <Text py={6} textAlign="center" color="gray.600" fontSize="md">
        아직 적은 경비가 없어요
      </Text>
    );
  }

  return (
    <Box
      bg="white"
      borderRadius="2xl"
      borderWidth="1px"
      borderColor="gray.200"
      pl={3}
      pr={readOnly ? 3 : 1}
    >
      {expenses.map((expense, index) => (
        <ExpenseItem
          key={expense.id}
          expense={expense}
          tripId={tripId}
          showBorder={index < expenses.length - 1}
          exchangeInfo={{
            showLocalCurrency,
            exchangeRate,
            currencySymbol,
            isForeignCurrency,
          }}
          selectedDate={selectedDate}
          readOnly={readOnly}
        />
      ))}
    </Box>
  );
}
