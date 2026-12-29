import { Box, Container } from "@chakra-ui/react";
import type { DayExpense } from "../types";
import ExpenseAllContent from "./ExpenseAllContent";
import ExpenseList from "./ExpenseList";

interface ExpenseContentProps {
  selectedDate: string;
  dayExpenses: DayExpense[];
  isAllTab: boolean;
  tripId: string;
}

export default function ExpenseContent({
  selectedDate,
  dayExpenses,
  isAllTab,
  tripId,
}: ExpenseContentProps) {
  return (
    <Container maxW="6xl" pt={2} pb={4} px={0}>
      {isAllTab ? (
        <ExpenseAllContent dayExpenses={dayExpenses} tripId={tripId} />
      ) : (
        dayExpenses
          .filter((day) => day.date === selectedDate)
          .map((day) => (
            <Box key={day.date}>
              <ExpenseList
                expenses={day.expenses}
                tripId={tripId}
                selectedDate={selectedDate}
              />
            </Box>
          ))
      )}
    </Container>
  );
}
