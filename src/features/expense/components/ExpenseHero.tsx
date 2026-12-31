import { Box, Button, Text } from "@chakra-ui/react";
import { useAtom } from "jotai";
import { ArrowLeftRight } from "lucide-react";

import { colors } from "@/shared/constants/colors";
import { useAppTheme } from "@/shared/hooks/useAppTheme";

import { useTripCurrency } from "../hooks/useTripCurrency";
import { showLocalCurrencyAtom } from "../store/currencyStore";
import type { ExpenseItemData } from "../types";
import { formatAmount } from "../utils/helper";

interface ExpenseHeroProps {
  tripId: string;
  /** "오늘 쓴 돈"처럼 무엇의 합계인지 */
  label: string;
  expenses: ExpenseItemData[];
}

const amountFontSize = (text: string) => (text.length <= 8 ? "44px" : "34px");

/** 고른 날(또는 전체)에 함께 쓴 돈. 개인 지출은 정산에 안 들어가므로 뺀다. */
export default function ExpenseHero({
  tripId,
  label,
  expenses,
}: ExpenseHeroProps) {
  const { theme, plain } = useAppTheme();
  const isArt = theme === "art";
  const isWidget = plain === "widget";
  // 회색 바탕 위의 옅은 청록은 탁해 보여서, 흰 카드 테마는 다른 카드처럼 흰색으로 둔다
  const plainBg = theme === "card" ? "white" : "teal.50";
  const [showLocalCurrency, setShowLocalCurrency] = useAtom(
    showLocalCurrencyAtom,
  );
  const currency = useTripCurrency(tripId);
  const canConvert = currency.isForeignCurrency && currency.exchangeRate > 0;

  const total = expenses
    .filter((expense) => !expense.isPersonal)
    .reduce((sum, expense) => sum + expense.amount, 0);
  const amountText = formatAmount(total, {
    ...currency,
    showLocalCurrency,
  }).full;
  const otherText = formatAmount(total, {
    ...currency,
    showLocalCurrency: !showLocalCurrency,
  }).full;
  const hasPersonal = expenses.some((expense) => expense.isPersonal);

  return (
    <Box
      as="section"
      aria-label={label}
      // 위젯 테마는 홈·짐과 같은 진한 숫자판을 쓴다
      data-tp-surface={isWidget ? "dark" : undefined}
      mx={isArt ? -3 : 0}
      mt={isArt ? 0 : 2}
      mb={1}
      px={5}
      py={4}
      minH={isArt ? "184px" : undefined}
      borderRadius={isArt ? undefined : isWidget ? "28px" : "2xl"}
      bgColor={isArt ? "#FFC93C" : isWidget ? undefined : plainBg}
      bgImage={isArt ? "url(/trip-art/hero/money.svg)" : undefined}
      bgSize="cover"
      backgroundPosition="right bottom"
      color="gray.900"
    >
      <Text fontSize="md" fontWeight="bold">
        {label}
      </Text>
      <Text
        fontSize={amountFontSize(amountText)}
        lineHeight="1.2"
        fontFamily="var(--tp-title-font, inherit)"
        fontWeight="var(--tp-title-weight, 700)"
        color={isArt ? undefined : isWidget ? "teal.200" : colors.primary.fg}
      >
        {amountText}
      </Text>
      {canConvert && (
        <Button
          variant="plain"
          h="40px"
          px={0}
          fontSize="md"
          fontWeight="medium"
          color="gray.800"
          aria-label={`${showLocalCurrency ? "원화" : "현지 통화"}로 보기`}
          onClick={() => setShowLocalCurrency(!showLocalCurrency)}
        >
          약 {otherText}
          <ArrowLeftRight size={16} />
        </Button>
      )}
      {hasPersonal && (
        <Text fontSize="sm" color={isWidget ? "gray.600" : "gray.700"}>
          개인 지출은 뺐어요
        </Text>
      )}
    </Box>
  );
}
